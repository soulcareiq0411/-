import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowRight,
  Camera,
  Check,
  Copy,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  MessageCircle,
  Package,
  Palette,
  Pencil,
  Phone,
  Plus,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Tag,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { SEASONAL_THEMES, getSeasonalTheme } from '../data/themes';
import { BOOTSTRAPPED_ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_CONFIG,
  ORDER_STATUS_META,
  PRESET_GALLERY_IMAGES,
  addAdminMember,
  checkIsAdmin,
  deleteOrder,
  deleteProduct,
  fetchAdminMembers,
  fetchAdminProducts,
  fetchStoreConfig,
  isSafeImageUrl,
  makeSafeCategoryId,
  removeAdminMember,
  resolveLoginEmail,
  saveProduct,
  saveStoreConfig,
  seedInitialCatalog,
  subscribeAdminOrders,
  toggleProductActive,
  updateOrderStatus,
  type ProductWriteInput,
} from '../services/storeService';
import type {
  AdminMemberRecord,
  BouquetProduct,
  CategoryItem,
  OrderRecord,
  OrderStatus,
  SeasonalThemeId,
  StoreConfig,
} from '../types/store';
import { formatIQD } from '../utils/cart';
import { compressPhoneImage } from '../utils/imageUpload';
import { SeasonalOverlay } from './SeasonalOverlay';
import { SeasonalButton } from './SeasonalButton';

interface AdminDashboardProps {
  onExit: () => void;
  onDataChanged: () => void;
}

type AdminTab = 'orders' | 'products' | 'themes' | 'offers' | 'settings';

const ANNOUNCEMENT_PRESETS = [
  'توصيل مجاني داخل بغداد للطلبات فوق 120,000 د.ع',
  'وصلت تشكيلة اليوم من الورد الجوري الهولندي الطبيعي — اطلب الآن',
  'خصم خاص 15% على صناديق الهدايا طوال نهاية الأسبوع',
  'نستقبل حجوزات المناسبات والتخرج والجملة داخل بغداد',
];

const EMPTY_PRODUCT_FORM: ProductWriteInput = {
  name: '',
  category: 'occasions',
  basePrice: 65000,
  image: PRESET_GALLERY_IMAGES[0].url,
  shortDescription: '',
  storyNote: '',
  flowers: [],
  editionNote: '',
  active: true,
  sortOrder: 10,
};

function formatOrderTime(ms: number): string {
  try {
    return new Date(ms).toLocaleString('ar-IQ', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function AdminDashboard({ onExit, onDataChanged }: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersFilter, setOrdersFilter] = useState<'all' | OrderStatus>('all');
  const [products, setProducts] = useState<BouquetProduct[]>([]);
  const [config, setConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [dataLoading, setDataLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Product editor modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<ProductWriteInput>(EMPTY_PRODUCT_FORM);
  const [flowersText, setFlowersText] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Category manager state
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [savingCategories, setSavingCategories] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryLabel, setEditingCategoryLabel] = useState('');
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState<string | null>(null);

  // Username/password login state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  // Direct mobile photo upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadedPhotoSizeKB, setUploadedPhotoSizeKB] = useState<number | null>(null);

  // Admin member access management state
  const [adminMembers, setAdminMembers] = useState<AdminMemberRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [savingAdminMember, setSavingAdminMember] = useState(false);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(t);
  }, [notice]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }
      const allowed = await checkIsAdmin(currentUser);
      setIsAdmin(allowed);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const loadProductsAndConfig = useCallback(async () => {
    setDataLoading(true);
    try {
      const [prods, cfg, members] = await Promise.all([
        fetchAdminProducts(),
        fetchStoreConfig(),
        fetchAdminMembers().catch(() => [] as AdminMemberRecord[]),
      ]);
      setProducts(prods);
      setAdminMembers(members);
      if (cfg) {
        setConfig(cfg);
      }
    } catch {
      showNotice('error', 'تعذر تحميل بيانات المتجر. تأكد من الاتصال بالإنترنت.');
    } finally {
      setDataLoading(false);
    }
  }, [showNotice]);

  // Load admin data & subscribe to live orders ONLY when verified admin
  useEffect(() => {
    if (!isAdmin) return;
    loadProductsAndConfig();
    const unsubOrders = subscribeAdminOrders(
      (list) => setOrders(list),
      () => showNotice('error', 'تعذر تحديث قائمة الطلبات مباشرة.')
    );
    return () => unsubOrders();
  }, [isAdmin, loadProductsAndConfig, showNotice]);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const email = resolveLoginEmail(loginUsername);
    if (!email) {
      setAuthError('يرجى إدخال اسم المستخدم أو البريد الإلكتروني.');
      return;
    }
    if (loginPassword.length < 6) {
      setAuthError('يرجى إدخال كلمة مرور صحيحة (6 أحرف على الأقل).');
      return;
    }
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email, loginPassword);
      setLoginPassword('');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'تسجيل الدخول باسم المستخدم وكلمة المرور غير مفعّل بعد في Firebase Console (Authentication → Sign-in method → Email/Password). يمكنك الدخول حالياً بحساب Google.'
        );
      } else if (code === 'auth/too-many-requests') {
        setAuthError('تم تجاوز عدد المحاولات المسموح بها. يرجى الانتظار قليلاً ثم المحاولة.');
      } else {
        setAuthError('اسم المستخدم أو كلمة المرور غير صحيحة. يرجى التأكد وإعادة المحاولة.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('لم يتم تسجيل الدخول. يرجى المحاولة مرة أخرى والسماح بفتح نافذة Google.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setOrders([]);
      setProducts([]);
      setIsAdmin(false);
    } catch {
      showNotice('error', 'حدث خطأ أثناء تسجيل الخروج.');
    }
  };

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      await seedInitialCatalog();
      await loadProductsAndConfig();
      onDataChanged();
      showNotice('success', 'تم استيراد باقات بابونج الأساسية وإعدادات المتجر بنجاح.');
    } catch {
      showNotice('error', 'تعذر استيراد البيانات الأساسية.');
    } finally {
      setSeeding(false);
    }
  };

  const currentCategories =
    config.categories && config.categories.length > 0 ? config.categories : DEFAULT_CATEGORIES;

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const persistCategories = async (nextCategories: CategoryItem[], successMessage: string) => {
    setSavingCategories(true);
    try {
      const nextConfig: StoreConfig = { ...config, categories: nextCategories };
      await saveStoreConfig(nextConfig);
      setConfig(nextConfig);
      onDataChanged();
      showNotice('success', successMessage);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'تعذر حفظ التصنيفات. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setSavingCategories(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const label = newCategoryLabel.trim();
    if (label.length < 2) {
      showNotice('error', 'يرجى كتابة اسم التصنيف (حرفان على الأقل).');
      return;
    }
    if (currentCategories.length >= 20) {
      showNotice('error', 'الحد الأقصى هو 20 تصنيفاً للحفاظ على وضوح المتجر.');
      return;
    }
    if (currentCategories.some((c) => c.label.trim() === label)) {
      showNotice('error', 'هذا التصنيف موجود مسبقاً.');
      return;
    }
    const next: CategoryItem[] = [
      ...currentCategories,
      { id: makeSafeCategoryId(), label: label.slice(0, 40) },
    ];
    await persistCategories(next, `تمت إضافة تصنيف «${label}» بنجاح.`);
    setNewCategoryLabel('');
  };

  const handleSaveRenameCategory = async (catId: string) => {
    const label = editingCategoryLabel.trim();
    if (label.length < 2) {
      showNotice('error', 'اسم التصنيف يجب أن يتكون من حرفين على الأقل.');
      return;
    }
    const next = currentCategories.map((c) =>
      c.id === catId ? { ...c, label: label.slice(0, 40) } : c
    );
    await persistCategories(next, 'تم تعديل اسم التصنيف بنجاح.');
    setEditingCategoryId(null);
    setEditingCategoryLabel('');
  };

  const handleDeleteCategory = async (catId: string) => {
    if (currentCategories.length <= 1) {
      showNotice('error', 'يجب إبقاء تصنيف واحد على الأقل في المتجر.');
      setConfirmDeleteCategoryId(null);
      return;
    }
    const next = currentCategories.filter((c) => c.id !== catId);
    await persistCategories(next, 'تم حذف التصنيف من شريط المتجر.');
    setConfirmDeleteCategoryId(null);
  };

  const openNewProductEditor = () => {
    setEditingId(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      category: currentCategories[0]?.id ?? 'occasions',
      sortOrder: products.length + 1,
    });
    setFlowersText('');
    setUploadedPhotoSizeKB(null);
    setProductError(null);
    setEditorOpen(true);
  };

  const openEditProductEditor = (product: BouquetProduct) => {
    setEditingId(product.id);
    setProductForm({
      id: product.id,
      name: product.name,
      category: product.category,
      categoryLabel: product.categoryLabel,
      basePrice: product.basePrice,
      image: product.image,
      shortDescription: product.shortDescription,
      storyNote: product.storyNote,
      flowers: product.flowers,
      editionNote: product.editionNote ?? '',
      active: product.active !== false,
      sortOrder: product.sortOrder ?? 10,
    });
    setFlowersText(product.flowers.join('، '));
    setUploadedPhotoSizeKB(null);
    setProductError(null);
    setEditorOpen(true);
  };

  const handlePhoneImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProductError(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressPhoneImage(file);
      setProductForm((p) => ({ ...p, image: compressed.dataUrl }));
      setUploadedPhotoSizeKB(compressed.sizeKB);
    } catch (err) {
      setProductError(
        err instanceof Error ? err.message : 'تعذر معالجة الصورة المختارة من الهاتف.'
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveTheme = async (themeId: SeasonalThemeId) => {
    const nextConfig: StoreConfig = { ...config, seasonalTheme: themeId };
    setConfig(nextConfig);
    setSavingConfig(true);
    try {
      await saveStoreConfig(nextConfig);
      onDataChanged();
      const label = getSeasonalTheme(themeId).label;
      showNotice('success', `تم تفعيل ثيم «${label}» في واجهة المتجر بنجاح.`);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'تعذر حفظ الثيم. تأكد من الاتصال وحاول مجدداً.'
      );
    } finally {
      setSavingConfig(false);
    }
  };

  const handleAddAdminMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdminMember(true);
    try {
      await addAdminMember(newAdminUid, newAdminEmail);
      const updated = await fetchAdminMembers();
      setAdminMembers(updated);
      setNewAdminUid('');
      setNewAdminEmail('');
      showNotice('success', 'تم منح صلاحية الدخول لحساب المشرف بنجاح.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'تعذر إضافة المشرف.');
    } finally {
      setSavingAdminMember(false);
    }
  };

  const handleRemoveAdminMember = async (uid: string) => {
    try {
      await removeAdminMember(uid);
      setAdminMembers((prev) => prev.filter((m) => m.uid !== uid));
      showNotice('success', 'تم إلغاء صلاحية المشرف.');
    } catch {
      showNotice('error', 'فقط الحساب الأساسي للمالك يمكنه إزالة المشرفين.');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductError(null);

    if (productForm.name.trim().length < 2) {
      setProductError('يرجى إدخال اسم الباقة (حرفان على الأقل).');
      return;
    }
    if (!Number.isFinite(productForm.basePrice) || productForm.basePrice < 1000) {
      setProductError('يرجى إدخال سعر صحيح لا يقل عن 1,000 د.ع.');
      return;
    }
    if (!isSafeImageUrl(productForm.image)) {
      setProductError('اختر صورة من المعرض أو أدخل رابطاً آمناً يبدأ بـ https://');
      return;
    }
    if (productForm.shortDescription.trim().length < 3) {
      setProductError('يرجى كتابة وصف قصير للباقة.');
      return;
    }

    const parsedFlowers = flowersText
      .split(/[،,]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 12);

    const matchedCategoryLabel = currentCategories.find(
      (c) => c.id === productForm.category
    )?.label;

    setSavingProduct(true);
    try {
      await saveProduct(
        {
          ...productForm,
          id: editingId ?? undefined,
          categoryLabel: matchedCategoryLabel ?? productForm.categoryLabel,
          flowers: parsedFlowers,
        },
        Boolean(editingId),
        currentCategories
      );
      setEditorOpen(false);
      await loadProductsAndConfig();
      onDataChanged();
      showNotice('success', editingId ? 'تم تحديث الباقة بنجاح.' : 'تمت إضافة الباقة الجديدة بنجاح.');
    } catch (err) {
      setProductError(
        err instanceof Error ? err.message : 'تعذر حفظ الباقة. تأكد من الحقول وحاول مجدداً.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProduct = async (product: BouquetProduct) => {
    const nextActive = product.active === false;
    try {
      await toggleProductActive(product.id, nextActive);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, active: nextActive } : p))
      );
      onDataChanged();
      showNotice('success', nextActive ? 'تم إظهار الباقة في المتجر.' : 'تم إخفاء الباقة عن الزبائن.');
    } catch {
      showNotice('error', 'تعذر تحديث حالة الباقة.');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setConfirmDeleteProductId(null);
      onDataChanged();
      showNotice('success', 'تم حذف الباقة نهائياً.');
    } catch {
      showNotice('error', 'تعذر حذف الباقة.');
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status);
      showNotice('success', 'تم تحديث حالة الطلب.');
    } catch {
      showNotice('error', 'تعذر تحديث حالة الطلب.');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await deleteOrder(orderId);
      setConfirmDeleteOrderId(null);
      showNotice('success', 'تم حذف الطلب من السجل.');
    } catch {
      showNotice('error', 'تعذر حذف الطلب.');
    }
  };

  const handleSaveConfig = async (successText: string) => {
    setSavingConfig(true);
    try {
      await saveStoreConfig(config);
      onDataChanged();
      showNotice('success', successText);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'تعذر حفظ الإعدادات. يرجى التأكد من البيانات.'
      );
    } finally {
      setSavingConfig(false);
    }
  };

  const filteredOrders = useMemo(() => {
    if (ordersFilter === 'all') return orders;
    return orders.filter((o) => o.status === ordersFilter);
  }, [orders, ordersFilter]);

  const orderStats = useMemo(() => {
    const newCount = orders.filter((o) => o.status === 'new').length;
    const totalSales = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    return { total: orders.length, newCount, totalSales };
  }, [orders]);

  // 1. Auth Loading Screen
  if (authLoading) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#F9F8F4] flex flex-col items-center justify-center gap-3 text-[#22367B]"
      >
        <Loader2 className="w-7 h-7 animate-spin" />
        <p className="text-sm font-medium">جاري التحقق من الحساب...</p>
      </div>
    );
  }

  // 2. Signed-Out Login Gate (Username/Email + Password AND Google Sign-In)
  if (!user) {
    return (
      <div
        dir="rtl"
        className="min-h-screen babylon-surface flex items-center justify-center p-5"
      >
        <div className="w-full max-w-md bg-[#FDFCF9] rounded-2xl p-7 sm:p-9 shadow-[0_32px_70px_rgba(8,14,34,0.45)] border border-[#DDD798]/30 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-24 h-20 mx-auto rounded-2xl bg-[#22367B] flex items-center justify-center px-3 py-2.5 shadow-inner">
              <img
                src="/assets/bouquets/logo-baboonj-exact.png"
                alt="شعار بابونج"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#111936]">
                لوحة صاحب المتجر
              </h1>
              <p className="text-sm text-[#4B5368] leading-relaxed">
                سجّل الدخول لإدارة الطلبات، رفع صور الباقات من هاتفك، وتغيير ثيمات المناسبات.
              </p>
            </div>
          </div>

          {authError && (
            <p className="text-xs text-[#991B29] bg-[#FEE2E2] rounded-xl px-4 py-2.5 leading-relaxed text-right">
              {authError}
            </p>
          )}

          {/* Username / Email + Password Form */}
          <form onSubmit={handlePasswordSignIn} className="space-y-3.5 text-right">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-[#111936] mb-1.5"
              >
                اسم المستخدم أو البريد الإلكتروني
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                dir="ltr"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="baboonj"
                className="w-full text-right rounded-xl border border-[#DCD8CB] bg-white px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#111936] mb-1.5"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  dir="ltr"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-right rounded-xl border border-[#DCD8CB] bg-white pl-10 pr-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5E6577] hover:text-[#22367B]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#22367B] text-[#DDD798] text-[15px] font-semibold hover:bg-[#1A2A63] disabled:opacity-70 transition-colors"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              <span>دخول بلوحة التحكم</span>
            </button>
          </form>

          <div className="flex items-center gap-3 text-xs text-[#7B8191]">
            <span className="h-px flex-1 bg-[#E4E1D6]" />
            <span>أو</span>
            <span className="h-px flex-1 bg-[#E4E1D6]" />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-6 rounded-full border border-[#22367B]/25 bg-white text-[#111936] text-sm font-semibold hover:bg-[#F1EFE8] disabled:opacity-70 transition-colors"
            >
              <span>تسجيل الدخول بحساب Google</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-[#4B5368] hover:text-[#111936] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة إلى واجهة المتجر</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Signed-In Unauthorized Gate (includes one-tap UID copy for quick owner approval)
  if (!isAdmin) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#F9F8F4] flex items-center justify-center p-5"
      >
        <div className="w-full max-w-md bg-white rounded-2xl p-8 border border-[#E4E1D6] shadow-sm text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#FEE2E2] text-[#991B29] flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-body text-xl font-bold text-[#111936]">
              هذا الحساب غير مصرح له بالإدارة
            </h1>
            <p className="text-sm text-[#4B5368] leading-relaxed">
              قمت بتسجيل الدخول بالحساب:
              <span className="block mt-1 font-mono text-xs text-[#22367B]" dir="ltr">
                {user.email}
              </span>
              يرجى الدخول بحساب صاحب المتجر المعتمد فقط لحماية بيانات الطلبات والزبائن.
            </p>
            <div className="mt-3 rounded-xl bg-[#F9F8F4] border border-[#E4E1D6] p-3 text-xs space-y-1.5">
              <span className="block text-[#5E6577]">معرّف الحساب (UID) لإضافته من المالك:</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(user.uid).catch(() => {});
                  setCopiedUid(true);
                  setTimeout(() => setCopiedUid(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#22367B] hover:underline break-all"
                dir="ltr"
              >
                <span>{user.uid}</span>
                <Copy className="w-3.5 h-3.5 shrink-0" />
              </button>
              {copiedUid && <span className="block text-[#166534] font-semibold">تم النسخ</span>}
            </div>
          </div>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#22367B] text-[#DDD798] text-sm font-semibold hover:bg-[#1A2A63] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج وتبديل الحساب</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full py-2.5 text-sm font-medium text-[#4B5368] hover:text-[#111936]"
            >
              العودة إلى المتجر
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Full Admin Dashboard
  const tabs: Array<{ id: AdminTab; label: string; icon: typeof ShoppingBag; badge?: number }> = [
    { id: 'orders', label: 'الطلبات', icon: ShoppingBag, badge: orderStats.newCount },
    { id: 'products', label: 'المنتجات', icon: Package },
    { id: 'themes', label: 'ثيم الموسم', icon: Palette },
    { id: 'offers', label: 'العروض والأخبار', icon: Megaphone },
    { id: 'settings', label: 'معلومات المتجر', icon: Settings },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-[#F9F8F4] text-[#111936] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 bg-[#22367B] text-[#F9F8F4] border-b border-[#DDD798]/20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/bouquets/rosette-baboonj-exact.png"
              alt=""
              aria-hidden="true"
              className="w-8 h-8 object-contain shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <h1 className="font-body text-sm sm:text-base font-bold text-[#DDD798] truncate">
                لوحة إدارة بابونج
              </h1>
              <p className="text-[11px] text-[#E8ECF6]/75 truncate hidden sm:block" dir="ltr">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#DDD798] text-[#111936] text-xs sm:text-sm font-semibold hover:bg-[#E9E4A9] transition-colors whitespace-nowrap"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة للمتجر</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="تسجيل الخروج"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#DDD798]/30 text-[#F9F8F4] hover:bg-white/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 border-t border-white/10">
          <nav
            aria-label="أقسام لوحة التحكم"
            className="flex items-center gap-1 overflow-x-auto hide-scrollbar py-2"
          >
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#DDD798] text-[#111936] font-semibold'
                      : 'text-[#E8ECF6]/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#162354] text-[#DDD798] text-[11px] font-bold tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Inline Feedback Notice */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium border ${
              notice.type === 'success'
                ? 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]'
                : 'bg-[#FEE2E2] text-[#991B29] border-[#FECACA]'
            }`}
          >
            <span className="flex items-center gap-2">
              {notice.type === 'success' ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0" />
              )}
              {notice.text}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="إغلاق التنبيه"
              className="p-1 opacity-70 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: ORDERS */}
        {tab === 'orders' && (
          <section className="space-y-6">
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-[#E4E1D6]">
                <p className="text-xs text-[#5E6577]">إجمالي الطلبات</p>
                <p className="mt-1.5 font-display text-3xl font-semibold text-[#111936] tabular-nums">
                  {orderStats.total}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-[#E4E1D6]">
                <p className="text-xs text-[#5E6577]">طلبات جديدة بانتظار التجهيز</p>
                <p className="mt-1.5 font-display text-3xl font-semibold text-[#22367B] tabular-nums">
                  {orderStats.newCount}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-[#E4E1D6]">
                <p className="text-xs text-[#5E6577]">إجمالي المبيعات المسجلة</p>
                <p className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#766E2B] tabular-nums">
                  {formatIQD(orderStats.totalSales)}
                </p>
              </div>
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-body text-lg font-bold text-[#111936]">
                الطلبات الواردة مباشرة
              </h2>
              <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
                {(
                  [
                    ['all', 'الكل'],
                    ['new', 'جديد'],
                    ['preparing', 'قيد التجهيز'],
                    ['delivered', 'تم التوصيل'],
                    ['cancelled', 'ملغي'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setOrdersFilter(value)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      ordersFilter === value
                        ? 'bg-[#22367B] text-[#DDD798]'
                        : 'bg-white text-[#4B5368] border border-[#E4E1D6] hover:border-[#22367B]/30'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-[#E4E1D6] text-center space-y-2">
                <ShoppingBag className="w-8 h-8 mx-auto text-[#22367B]/40" />
                <p className="text-base font-semibold text-[#111936]">
                  لا توجد طلبات في هذا القسم حالياً
                </p>
                <p className="text-xs text-[#5E6577]">
                  بمجرد إرسال أي زبون لطلب من المتجر، سيظهر هنا فوراً مع رقم هاتفه وتفاصيل الباقات.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  const waPhone = order.customerPhone.startsWith('964')
                    ? order.customerPhone
                    : `964${order.customerPhone.replace(/^0/, '')}`;
                  const waReply = `https://wa.me/${waPhone}?text=${encodeURIComponent(
                    `مرحباً ${order.customerName}، معك متجر زهور بابونج بخصوص طلبك رقم ${order.orderRef}`
                  )}`;

                  return (
                    <article
                      key={order.id}
                      className="bg-white rounded-2xl p-5 border border-[#E4E1D6] space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#F1EFE8]">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-sm font-bold text-[#22367B] tabular-nums">
                              {order.orderRef}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${statusMeta.className}`}
                            >
                              {statusMeta.label}
                            </span>
                            <span className="text-xs text-[#5E6577]">
                              {formatOrderTime(order.createdAtMs)}
                            </span>
                          </div>
                          <h3 className="font-body text-base font-bold text-[#111936]">
                            {order.customerName}
                          </h3>
                          <p className="text-xs text-[#4B5368]">
                            {order.zoneLabel} — {order.address}
                          </p>
                        </div>

                        <div className="text-left space-y-1">
                          <p className="text-lg font-bold text-[#22367B] tabular-nums">
                            {formatIQD(order.total)}
                          </p>
                          <p className="text-xs text-[#5E6577]">{order.paymentLabel}</p>
                        </div>
                      </div>

                      {/* Ordered Items */}
                      <ul className="space-y-1.5 text-sm text-[#2E3548] bg-[#F9F8F4] rounded-xl p-3.5">
                        {order.itemSummaries.map((line, idx) => (
                          <li key={`${order.id}-${idx}`} className="leading-relaxed">
                            {line}
                          </li>
                        ))}
                        {order.deliveryNotes && (
                          <li className="text-xs text-[#766E2B] pt-1 border-t border-[#E4E1D6]">
                            ملاحظة الزبون: {order.deliveryNotes}
                          </li>
                        )}
                      </ul>

                      {/* Actions Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={waReply}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#22367B] text-[#DDD798] text-xs font-semibold hover:bg-[#1A2A63] transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>رد عبر واتساب</span>
                          </a>
                          <a
                            href={`tel:${order.customerPhone}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DCD8CB] text-[#111936] text-xs font-medium hover:bg-[#F1EFE8] transition-colors tabular-nums"
                            dir="ltr"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>{order.customerPhone}</span>
                          </a>
                          {order.mapsUrl && (
                            <a
                              href={order.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#DDD798]/35 text-[#22367B] border border-[#DDD798] text-xs font-semibold hover:bg-[#DDD798]/55 transition-colors"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>الموقع على الخريطة</span>
                            </a>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="sr-only" htmlFor={`status-${order.id}`}>
                            حالة الطلب
                          </label>
                          <select
                            id={`status-${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value as OrderStatus)
                            }
                            className="rounded-lg border border-[#DCD8CB] bg-white px-3 py-1.5 text-xs font-medium text-[#111936] focus:border-[#22367B] focus:outline-none"
                          >
                            <option value="new">طلب جديد</option>
                            <option value="preparing">قيد التجهيز</option>
                            <option value="delivered">تم التوصيل</option>
                            <option value="cancelled">ملغي</option>
                          </select>

                          {confirmDeleteOrderId === order.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(order.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#991B29] text-white text-xs font-semibold"
                              >
                                تأكيد الحذف
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrderId(null)}
                                className="px-2 py-1.5 rounded-lg border border-[#DCD8CB] text-xs text-[#4B5368]"
                              >
                                إلغاء
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteOrderId(order.id)}
                              aria-label="حذف الطلب"
                              className="p-2 rounded-lg text-[#7B8191] hover:text-[#991B29] hover:bg-[#FEE2E2]/50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PRODUCTS */}
        {tab === 'products' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-body text-lg font-bold text-[#111936]">
                  إدارة الباقات والمنتجات ({products.length})
                </h2>
                <p className="text-xs text-[#5E6577] mt-0.5">
                  أي تعديل أو إضافة تنعكس فوراً على واجهة المتجر أمام الزبائن.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {products.length === 0 && (
                  <button
                    type="button"
                    onClick={handleSeedCatalog}
                    disabled={seeding}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#22367B] text-[#22367B] text-xs sm:text-sm font-semibold hover:bg-[#22367B]/5 disabled:opacity-60 transition-colors"
                  >
                    {seeding ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Database className="w-4 h-4" />
                    )}
                    <span>استيراد باقات بابونج الجاهزة (6)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={openNewProductEditor}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#22367B] text-[#DDD798] text-xs sm:text-sm font-semibold hover:bg-[#1A2A63] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة منتج جديد</span>
                </button>
              </div>
            </div>

            {/* Category Manager Panel */}
            <div className="bg-white rounded-2xl p-5 border border-[#E4E1D6] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#22367B]" />
                  <h3 className="font-body text-sm sm:text-base font-bold text-[#111936]">
                    التصنيفات والأقسام ({currentCategories.length})
                  </h3>
                </div>
                <span className="text-xs text-[#5E6577]">
                  تظهر مباشرة كأزرار تصفية في أعلى المتجر
                </span>
              </div>

              <form onSubmit={handleAddCategory} className="flex flex-col sm:flex-row gap-2.5">
                <label htmlFor="new-category-input" className="sr-only">
                  اسم التصنيف الجديد
                </label>
                <input
                  id="new-category-input"
                  type="text"
                  maxLength={40}
                  value={newCategoryLabel}
                  onChange={(e) => setNewCategoryLabel(e.target.value)}
                  placeholder="أضف تصنيفاً جديداً (مثال: باقات التخرج، ورد مجفف، شوكولاتة وزهور)"
                  className="flex-1 rounded-xl border border-[#DCD8CB] bg-[#F9F8F4] px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingCategories}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#22367B] text-[#DDD798] text-xs sm:text-sm font-semibold hover:bg-[#1A2A63] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {savingCategories ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span>إضافة تصنيف</span>
                </button>
              </form>

              <div className="flex flex-wrap gap-2">
                {currentCategories.map((cat) => {
                  const count = categoryCounts.get(cat.id) ?? 0;
                  const isEditing = editingCategoryId === cat.id;
                  const isConfirmingDelete = confirmDeleteCategoryId === cat.id;

                  if (isEditing) {
                    return (
                      <div
                        key={cat.id}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#22367B] bg-[#F9F8F4] px-2.5 py-1.5"
                      >
                        <input
                          type="text"
                          maxLength={40}
                          value={editingCategoryLabel}
                          onChange={(e) => setEditingCategoryLabel(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveRenameCategory(cat.id);
                            } else if (e.key === 'Escape') {
                              setEditingCategoryId(null);
                            }
                          }}
                          className="w-36 bg-white rounded-lg border border-[#DCD8CB] px-2 py-1 text-xs focus:border-[#22367B] focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          disabled={savingCategories}
                          onClick={() => handleSaveRenameCategory(cat.id)}
                          aria-label="حفظ اسم التصنيف"
                          className="p-1 rounded-md bg-[#22367B] text-[#DDD798] hover:bg-[#1A2A63]"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategoryId(null)}
                          aria-label="إلغاء التعديل"
                          className="p-1 rounded-md text-[#5E6577] hover:bg-[#E4E1D6]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={cat.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#E4E1D6] bg-[#F9F8F4] px-3 py-1.5 text-xs sm:text-sm"
                    >
                      <span className="font-semibold text-[#111936]">{cat.label}</span>
                      <span className="text-[11px] text-[#5E6577] tabular-nums">({count})</span>

                      {isConfirmingDelete ? (
                        <div className="inline-flex items-center gap-1 pr-1 border-r border-[#DCD8CB]">
                          <button
                            type="button"
                            disabled={savingCategories}
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="px-2 py-0.5 rounded bg-[#991B29] text-white text-[11px] font-semibold"
                          >
                            {count > 0 ? 'حذف رغم وجود باقات' : 'تأكيد'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCategoryId(null)}
                            className="px-1.5 py-0.5 rounded text-[11px] text-[#4B5368] hover:bg-[#E4E1D6]"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-0.5 pr-1 border-r border-[#DCD8CB]">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategoryId(cat.id);
                              setEditingCategoryLabel(cat.label);
                              setConfirmDeleteCategoryId(null);
                            }}
                            aria-label={`تعديل تصنيف ${cat.label}`}
                            className="p-1 rounded text-[#5E6577] hover:text-[#22367B] hover:bg-[#22367B]/10 transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={currentCategories.length <= 1}
                            onClick={() => setConfirmDeleteCategoryId(cat.id)}
                            aria-label={`حذف تصنيف ${cat.label}`}
                            className="p-1 rounded text-[#5E6577] hover:text-[#991B29] hover:bg-[#FEE2E2] disabled:opacity-30 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {dataLoading ? (
              <div className="py-12 flex items-center justify-center text-[#22367B]">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 border border-[#E4E1D6] text-center space-y-4">
                <Package className="w-10 h-10 mx-auto text-[#22367B]/40" />
                <div className="space-y-1">
                  <p className="text-base font-semibold text-[#111936]">
                    قاعدة المنتجات فارغة حالياً
                  </p>
                  <p className="text-sm text-[#5E6577] max-w-md mx-auto leading-relaxed">
                    يمكنك الضغط على «استيراد باقات بابونج الجاهزة» لنقل الباقات الست فوراً إلى
                    لوحة التحكم والبدء بتعديلها، أو إضافة باقتك الأولى يدوياً.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((product) => {
                  const isActive = product.active !== false;
                  return (
                    <article
                      key={product.id}
                      className={`bg-white rounded-2xl p-4 border transition-opacity flex gap-4 ${
                        isActive ? 'border-[#E4E1D6]' : 'border-[#E4E1D6] opacity-65'
                      }`}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-24 h-28 rounded-xl object-cover bg-[#EAE7DD] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-body text-[15px] font-bold text-[#111936] truncate">
                              {product.name}
                            </h3>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                                isActive
                                  ? 'bg-[#DCFCE7] text-[#166534]'
                                  : 'bg-[#F1EFE8] text-[#5E6577]'
                              }`}
                            >
                              {isActive ? 'ظاهر' : 'مخفي'}
                            </span>
                          </div>
                          <p className="text-xs text-[#5E6577] mt-0.5">{product.categoryLabel}</p>
                          <p className="text-sm font-bold text-[#22367B] tabular-nums mt-1.5">
                            {formatIQD(product.basePrice)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-3">
                          <button
                            type="button"
                            onClick={() => openEditProductEditor(product)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#22367B]/8 text-[#22367B] text-xs font-semibold hover:bg-[#22367B]/15 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>تعديل</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleProduct(product)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCD8CB] text-[#4B5368] text-xs font-medium hover:bg-[#F1EFE8] transition-colors"
                          >
                            {isActive ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                <span>إخفاء</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>إظهار</span>
                              </>
                            )}
                          </button>

                          {confirmDeleteProductId === product.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#991B29] text-white text-xs font-semibold"
                              >
                                حذف
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProductId(null)}
                                className="px-2 py-1.5 rounded-lg border border-[#DCD8CB] text-xs text-[#4B5368]"
                              >
                                لا
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProductId(product.id)}
                              aria-label={`حذف ${product.name}`}
                              className="p-1.5 rounded-lg text-[#7B8191] hover:text-[#991B29] hover:bg-[#FEE2E2]/60 transition-colors mr-auto"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB: SEASONAL THEMES */}
        {tab === 'themes' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-body text-lg font-bold text-[#111936]">
                  ثيمات المناسبات والأعياد العراقية
                </h2>
                <p className="text-xs text-[#5E6577] mt-0.5">
                  غيّر أجواء المتجر وزينته المتحركة بضغطة زر — يظهر التحديث فوراً لجميع الزبائن.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#22367B]/8 text-[#22367B] text-xs font-semibold">
                <span>الثيم الفعّال:</span>
                <span>{getSeasonalTheme(config.seasonalTheme).label}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SEASONAL_THEMES.map((theme) => {
                const isActive = (config.seasonalTheme ?? 'default') === theme.id;
                return (
                  <article
                    key={theme.id}
                    className={`group rounded-2xl overflow-hidden bg-white border-2 transition-all duration-200 ${
                      isActive
                        ? 'border-[#22367B] shadow-[0_14px_34px_rgba(34,54,123,0.16)]'
                        : 'border-[#E4E1D6] hover:border-[#22367B]/40'
                    }`}
                  >
                    {/* Live Mini Animated Swatch */}
                    <div
                      className="relative h-32 w-full overflow-hidden flex items-end p-3.5"
                      style={{ background: theme.swatchGradient }}
                    >
                      <SeasonalOverlay theme={theme.id} preview />
                      <div className="relative z-10 w-full flex items-end justify-between gap-2">
                        <div className="text-right">
                          {theme.greeting && (
                            <span
                              className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold mb-1 border"
                              style={{
                                backgroundColor: theme.badgeBg,
                                color: theme.badgeText,
                                borderColor: theme.badgeBorder,
                              }}
                            >
                              معاينة حيّة
                            </span>
                          )}
                          <h3 className="font-display text-base font-semibold text-white drop-shadow">
                            {theme.label}
                          </h3>
                        </div>
                        {isActive && (
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#DDD798] text-[#111936] shadow">
                            <Check className="w-4 h-4" />
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-4 flex flex-col justify-between gap-3.5">
                      <div className="space-y-1.5">
                        <p className="text-xs text-[#4B5368] leading-relaxed">{theme.subtitle}</p>
                        <p className="text-[11px] font-semibold text-[#22367B]">
                          تأثير الزر: {theme.buttonEffectLabel}
                        </p>
                      </div>

                      {/* Live Interactive Button Preview (tap to watch snow/petals/stars burst!) */}
                      <div
                        className="rounded-xl px-4 py-4 flex items-center justify-center overflow-visible"
                        style={{ background: theme.heroBgCss, backgroundColor: theme.footerBg }}
                      >
                        <SeasonalButton
                          type="button"
                          compact
                          forceThemeId={theme.id}
                          className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap"
                        >
                          <span>جرّب ضغطة الزر</span>
                        </SeasonalButton>
                      </div>

                      <button
                        type="button"
                        disabled={savingConfig || isActive}
                        onClick={() => handleSaveTheme(theme.id)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#22367B]/10 text-[#22367B] cursor-default'
                            : 'bg-[#22367B] text-[#DDD798] hover:bg-[#1A2A63] disabled:opacity-60'
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>مُفعّل حالياً في المتجر</span>
                          </>
                        ) : (
                          <span>تفعيل هذا الثيم</span>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: OFFERS & ANNOUNCEMENTS */}
        {tab === 'offers' && (
          <section className="max-w-3xl space-y-6">
            <div>
              <h2 className="font-body text-lg font-bold text-[#111936]">
                شريط العروض والأخبار أعلى المتجر
              </h2>
              <p className="text-xs text-[#5E6577] mt-0.5">
                اعرض للزبائن آخر العروض أو الأخبار اليومية وتصلهم مباشرة عند فتح الرابط.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#E4E1D6] space-y-5">
              {/* Live Preview */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#5E6577]">معاينة مباشرة للشريط</span>
                <div className="rounded-xl overflow-hidden border border-[#E4E1D6]">
                  {config.announcementEnabled && config.announcementText.trim() ? (
                    <div className="bg-[#DDD798] text-[#111936] px-4 py-2.5 text-center text-xs sm:text-sm font-medium flex items-center justify-center gap-2">
                      <span>{config.announcementText}</span>
                      {config.announcementCta.trim() && (
                        <span className="font-bold text-[#22367B] underline">
                          {config.announcementCta}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="bg-[#F1EFE8] text-[#5E6577] px-4 py-2.5 text-center text-xs">
                      الشريط مخفي حالياً — فعّله أدناه ليظهر للزبائن أعلى المتجر
                    </div>
                  )}
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#F9F8F4] border border-[#E4E1D6] cursor-pointer">
                <div>
                  <span className="block text-sm font-semibold text-[#111936]">
                    إظهار شريط العروض في المتجر
                  </span>
                  <span className="block text-xs text-[#5E6577]">
                    يمكنك إخفاؤه في أي وقت دون مسح النص.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={config.announcementEnabled}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, announcementEnabled: e.target.checked }))
                  }
                  className="w-5 h-5 accent-[#22367B]"
                />
              </label>

              <div>
                <label
                  htmlFor="announcement-text"
                  className="block text-sm font-medium text-[#111936] mb-1.5"
                >
                  نص العرض أو الخبر
                </label>
                <input
                  id="announcement-text"
                  type="text"
                  maxLength={180}
                  value={config.announcementText}
                  onChange={(e) => setConfig((c) => ({ ...c, announcementText: e.target.value }))}
                  placeholder="مثال: توصيل مجاني داخل بغداد للطلبات فوق 120,000 د.ع"
                  className="w-full rounded-xl border border-[#DCD8CB] bg-white px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15"
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {ANNOUNCEMENT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setConfig((c) => ({
                          ...c,
                          announcementEnabled: true,
                          announcementText: preset,
                        }))
                      }
                      className="text-xs px-3 py-1.5 rounded-lg bg-[#F1EFE8] text-[#22367B] hover:bg-[#DDD798]/40 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="announcement-cta"
                  className="block text-sm font-medium text-[#111936] mb-1.5"
                >
                  نص الزر الصغير (اختياري)
                </label>
                <input
                  id="announcement-cta"
                  type="text"
                  maxLength={40}
                  value={config.announcementCta}
                  onChange={(e) => setConfig((c) => ({ ...c, announcementCta: e.target.value }))}
                  placeholder="مثال: تصفح العروض"
                  className="w-full rounded-xl border border-[#DCD8CB] bg-white px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={() => handleSaveConfig('تم نشر تحديث شريط العروض في المتجر بنجاح.')}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#22367B] text-[#DDD798] text-sm font-semibold hover:bg-[#1A2A63] disabled:opacity-60 transition-colors"
                >
                  {savingConfig && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>حفظ ونشر العرض</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: STORE SETTINGS */}
        {tab === 'settings' && (
          <section className="max-w-3xl space-y-6">
            <div>
              <h2 className="font-body text-lg font-bold text-[#111936]">
                معلومات المتجر والتواصل
              </h2>
              <p className="text-xs text-[#5E6577] mt-0.5">
                حدّث أرقام الهواتف أو العنوان أو حد التوصيل المجاني دون الحاجة لأي مبرمج.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveConfig('تم حفظ معلومات المتجر بنجاح.');
              }}
              className="bg-white rounded-2xl p-6 border border-[#E4E1D6] space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cfg-brand" className="block text-sm font-medium mb-1.5">
                    اسم المتجر
                  </label>
                  <input
                    id="cfg-brand"
                    type="text"
                    maxLength={40}
                    value={config.brandName}
                    onChange={(e) => setConfig((c) => ({ ...c, brandName: e.target.value }))}
                    className="w-full rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-threshold" className="block text-sm font-medium mb-1.5">
                    حد التوصيل المجاني (د.ع)
                  </label>
                  <input
                    id="cfg-threshold"
                    type="number"
                    min={0}
                    step={5000}
                    value={config.freeDeliveryThreshold}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        freeDeliveryThreshold: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm tabular-nums focus:border-[#22367B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cfg-tagline" className="block text-sm font-medium mb-1.5">
                  العبارة التعريفية
                </label>
                <input
                  id="cfg-tagline"
                  type="text"
                  maxLength={120}
                  value={config.tagline}
                  onChange={(e) => setConfig((c) => ({ ...c, tagline: e.target.value }))}
                  className="w-full rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cfg-poetic" className="block text-sm font-medium mb-1.5">
                  الشعار الأدبي في قسم الحكاية
                </label>
                <input
                  id="cfg-poetic"
                  type="text"
                  maxLength={120}
                  value={config.poeticLine}
                  onChange={(e) => setConfig((c) => ({ ...c, poeticLine: e.target.value }))}
                  className="w-full rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cfg-phone" className="block text-sm font-medium mb-1.5">
                    رقم الهاتف الظاهر للزبائن
                  </label>
                  <input
                    id="cfg-phone"
                    type="text"
                    dir="ltr"
                    maxLength={20}
                    value={config.phoneDisplay}
                    onChange={(e) => setConfig((c) => ({ ...c, phoneDisplay: e.target.value }))}
                    className="w-full text-right rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm tabular-nums focus:border-[#22367B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-wa" className="block text-sm font-medium mb-1.5">
                    رقم الواتساب (دولي بدون +)
                  </label>
                  <input
                    id="cfg-wa"
                    type="text"
                    dir="ltr"
                    maxLength={15}
                    value={config.whatsappNumber}
                    onChange={(e) => setConfig((c) => ({ ...c, whatsappNumber: e.target.value }))}
                    placeholder="9647755666896"
                    className="w-full text-right rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm tabular-nums focus:border-[#22367B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cfg-address" className="block text-sm font-medium mb-1.5">
                  العنوان الكامل
                </label>
                <input
                  id="cfg-address"
                  type="text"
                  maxLength={160}
                  value={config.address}
                  onChange={(e) => setConfig((c) => ({ ...c, address: e.target.value }))}
                  className="w-full rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cfg-hours" className="block text-sm font-medium mb-1.5">
                    ساعات العمل
                  </label>
                  <input
                    id="cfg-hours"
                    type="text"
                    maxLength={100}
                    value={config.hours}
                    onChange={(e) => setConfig((c) => ({ ...c, hours: e.target.value }))}
                    className="w-full rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cfg-insta" className="block text-sm font-medium mb-1.5">
                    رابط إنستجرام
                  </label>
                  <input
                    id="cfg-insta"
                    type="url"
                    dir="ltr"
                    maxLength={200}
                    value={config.instagramUrl}
                    onChange={(e) => setConfig((c) => ({ ...c, instagramUrl: e.target.value }))}
                    className="w-full text-right rounded-xl border border-[#DCD8CB] px-4 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-[#F9F8F4] border border-[#E4E1D6] p-4 text-xs text-[#4B5368]">
                حساب المالك المعتمد للدخول إلى هذه اللوحة:{' '}
                <span className="font-mono font-semibold text-[#22367B]" dir="ltr">
                  {BOOTSTRAPPED_ADMIN_EMAIL}
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingConfig}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#22367B] text-[#DDD798] text-sm font-semibold hover:bg-[#1A2A63] disabled:opacity-60 transition-colors"
                >
                  {savingConfig && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>حفظ معلومات المتجر</span>
                </button>
              </div>
            </form>

            {/* Authorized Admin Accounts Manager */}
            <div className="bg-white rounded-2xl p-6 border border-[#E4E1D6] space-y-4">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#22367B]" />
                <h3 className="font-body text-base font-bold text-[#111936]">
                  إدارة حسابات الدخول المصرح لها (المشرفون)
                </h3>
              </div>
              <p className="text-xs text-[#5E6577] leading-relaxed">
                لإعطاء صاحب المتجر دخولاً باسم مستخدم وكلمة مرور: أنشئ الحساب في{' '}
                <span className="font-mono" dir="ltr">
                  Firebase Console → Authentication → Users
                </span>{' '}
                ثم الصق معرّف المستخدم (UID) واسم المستخدم أدناه لمنحه الصلاحية.
              </p>

              <form onSubmit={handleAddAdminMember} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  dir="ltr"
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  placeholder="Firebase UID"
                  className="rounded-xl border border-[#DCD8CB] px-3.5 py-2 text-xs text-right focus:border-[#22367B] focus:outline-none"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="اسم المستخدم أو البريد (مثال: baboonj)"
                  className="rounded-xl border border-[#DCD8CB] px-3.5 py-2 text-xs text-right focus:border-[#22367B] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingAdminMember}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#22367B] text-[#DDD798] px-4 py-2 text-xs font-semibold hover:bg-[#1A2A63] disabled:opacity-60"
                >
                  {savingAdminMember ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  <span>إضافة مشرف</span>
                </button>
              </form>

              {adminMembers.length > 0 && (
                <ul className="divide-y divide-[#F1EFE8] text-xs">
                  {adminMembers.map((member) => (
                    <li key={member.uid} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono font-semibold text-[#111936] truncate" dir="ltr">
                          {member.email}
                        </p>
                        <p className="font-mono text-[11px] text-[#7B8191] truncate" dir="ltr">
                          {member.uid}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAdminMember(member.uid)}
                        aria-label={`إزالة صلاحية ${member.email}`}
                        className="p-1.5 rounded-lg text-[#7B8191] hover:text-[#991B29] hover:bg-[#FEE2E2]/60 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Product Add/Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-editor-title"
        >
          <div
            onClick={() => setEditorOpen(false)}
            className="absolute inset-0 bg-[#0E1736]/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-[#FDFCF9] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E1D6] shrink-0">
              <h2 id="product-editor-title" className="font-body text-lg font-bold text-[#111936]">
                {editingId ? 'تعديل تفاصيل الباقة' : 'إضافة باقة جديدة'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="إغلاق نافذة المنتج"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-[#F1EFE8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="admin-product-form"
              onSubmit={handleSaveProduct}
              className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
            >
              {productError && (
                <p className="text-xs text-[#991B29] bg-[#FEE2E2] rounded-xl px-4 py-2.5">
                  {productError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prod-name" className="block text-sm font-medium mb-1">
                    اسم الباقة *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    maxLength={80}
                    value={productForm.name}
                    onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="مثال: باقة دجلة البيضاء"
                    className="w-full rounded-xl border border-[#DCD8CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="prod-category" className="block text-sm font-medium mb-1">
                    القسم *
                  </label>
                  <select
                    id="prod-category"
                    value={productForm.category}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const matched = currentCategories.find((c) => c.id === nextId);
                      setProductForm((p) => ({
                        ...p,
                        category: nextId,
                        categoryLabel: matched?.label ?? p.categoryLabel,
                      }));
                    }}
                    className="w-full rounded-xl border border-[#DCD8CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                  >
                    {currentCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                    {!currentCategories.some((c) => c.id === productForm.category) &&
                      productForm.category && (
                        <option value={productForm.category}>
                          {productForm.categoryLabel || productForm.category}
                        </option>
                      )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="prod-price" className="block text-sm font-medium mb-1">
                    السعر الأساسي (د.ع) *
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min={1000}
                    step={1000}
                    value={productForm.basePrice}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, basePrice: Number(e.target.value) || 0 }))
                    }
                    className="w-full rounded-xl border border-[#DCD8CB] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#22367B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="prod-edition" className="block text-sm font-medium mb-1">
                    وسم صغير (اختياري)
                  </label>
                  <input
                    id="prod-edition"
                    type="text"
                    maxLength={40}
                    value={productForm.editionNote ?? ''}
                    onChange={(e) => setProductForm((p) => ({ ...p, editionNote: e.target.value }))}
                    placeholder="الأكثر طلباً"
                    className="w-full rounded-xl border border-[#DCD8CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="prod-sort" className="block text-sm font-medium mb-1">
                    الترتيب
                  </label>
                  <input
                    id="prod-sort"
                    type="number"
                    min={0}
                    max={999}
                    value={productForm.sortOrder}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))
                    }
                    className="w-full rounded-xl border border-[#DCD8CB] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#22367B] focus:outline-none"
                  />
                </div>
              </div>

              {/* Direct Mobile Photo Upload + Preset Gallery */}
              <div className="space-y-3">
                <span className="block text-sm font-medium">صورة الباقة *</span>

                <div className="rounded-2xl border border-dashed border-[#22367B]/35 bg-[#F9F8F4] p-4 flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src={productForm.image || PRESET_GALLERY_IMAGES[0].url}
                    alt="معاينة صورة الباقة"
                    className="w-24 h-28 rounded-xl object-cover bg-[#EAE7DD] border border-[#E4E1D6] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 text-center sm:text-right space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhoneImageSelected}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#22367B] text-[#DDD798] text-xs sm:text-sm font-semibold hover:bg-[#1A2A63] disabled:opacity-70 transition-colors"
                    >
                      {uploadingPhoto ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                      <span>{uploadingPhoto ? 'جاري ضغط وتجهيز الصورة...' : 'رفع صورة من هاتفك أو الكاميرا'}</span>
                    </button>
                    <p className="text-[11px] text-[#5E6577] leading-relaxed">
                      يتم تصغير وضغط الصورة تلقائياً لتعمل بسرعة ومجاناً بدون روابط خارجية.
                    </p>
                    {uploadedPhotoSizeKB !== null && (
                      <p className="text-[11px] font-semibold text-[#166534]">
                        تم تجهيز الصورة بنجاح ({uploadedPhotoSizeKB} كيلوبايت)
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-xs text-[#5E6577] mb-1.5">
                    أو اختر من صور المتجر الجاهزة:
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {PRESET_GALLERY_IMAGES.map((img) => {
                      const selected = productForm.image === img.url;
                      return (
                        <button
                          key={img.url}
                          type="button"
                          onClick={() => {
                            setUploadedPhotoSizeKB(null);
                            setProductForm((p) => ({ ...p, image: img.url }));
                          }}
                          className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                            selected
                              ? 'border-[#22367B] ring-2 ring-[#22367B]/25'
                              : 'border-transparent hover:border-[#DDD798]'
                          }`}
                          title={img.label}
                        >
                          <img
                            src={img.url}
                            alt={img.label}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          {selected && (
                            <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#22367B] text-[#DDD798] flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <details className="text-xs text-[#5E6577]">
                  <summary className="cursor-pointer hover:text-[#22367B] font-medium py-1">
                    خيار متقدم: استخدام رابط صورة خارجي (https://)
                  </summary>
                  <input
                    id="prod-img-url"
                    type="text"
                    dir="ltr"
                    value={productForm.image.startsWith('data:') ? '' : productForm.image}
                    onChange={(e) => {
                      setUploadedPhotoSizeKB(null);
                      setProductForm((p) => ({ ...p, image: e.target.value }));
                    }}
                    placeholder="https://example.com/bouquet.jpg"
                    className="mt-1.5 w-full text-right rounded-xl border border-[#DCD8CB] bg-white px-3.5 py-2 text-xs focus:border-[#22367B] focus:outline-none"
                  />
                </details>
              </div>

              <div>
                <label htmlFor="prod-desc" className="block text-sm font-medium mb-1">
                  وصف قصير للباقة *
                </label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  maxLength={300}
                  value={productForm.shortDescription}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, shortDescription: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#DCD8CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#22367B] focus:outline-none resize-none"
                />
              </div>

              <div>
                <label htmlFor="prod-flowers" className="block text-sm font-medium mb-1">
                  مكونات الأزهار (افصل بينها بفاصلة)
                </label>
                <input
                  id="prod-flowers"
                  type="text"
                  value={flowersText}
                  onChange={(e) => setFlowersText(e.target.value)}
                  placeholder="جوري أحمر، أوكالبتوس، جربيرا، شريطة بابونج"
                  className="w-full rounded-xl border border-[#DCD8CB] bg-white px-3.5 py-2.5 text-sm focus:border-[#22367B] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={productForm.active}
                  onChange={(e) => setProductForm((p) => ({ ...p, active: e.target.checked }))}
                  className="w-4 h-4 accent-[#22367B]"
                />
                <span>إظهار هذه الباقة فوراً للزبائن في المتجر</span>
              </label>
            </form>

            <div className="px-6 py-4 border-t border-[#E4E1D6] flex items-center justify-end gap-3 shrink-0 bg-[#FDFCF9]">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-5 py-2.5 rounded-full border border-[#DCD8CB] text-sm font-medium text-[#4B5368] hover:bg-[#F1EFE8]"
              >
                إلغاء
              </button>
              <button
                type="submit"
                form="admin-product-form"
                disabled={savingProduct}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#22367B] text-[#DDD798] text-sm font-semibold hover:bg-[#1A2A63] disabled:opacity-60 transition-colors"
              >
                {savingProduct && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{editingId ? 'حفظ التعديلات' : 'إضافة الباقة'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
