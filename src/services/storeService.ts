import type { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { BOUQUETS, CATEGORIES, STORE_INFO } from '../data/products';
import { isValidSeasonalThemeId } from '../data/themes';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from '../firebase';
import type {
  AdminMemberRecord,
  BouquetProduct,
  CategoryItem,
  OrderRecord,
  OrderStatus,
  PaymentMethodId,
  SeasonalThemeId,
  StoreConfig,
} from '../types/store';

export const DEFAULT_CATEGORIES: CategoryItem[] = CATEGORIES.filter((c) => c.id !== 'all');

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: STORE_INFO.brandName,
  tagline: STORE_INFO.tagline,
  poeticLine: STORE_INFO.poeticLine,
  phoneDisplay: STORE_INFO.phoneDisplay,
  whatsappNumber: STORE_INFO.whatsappNumber,
  address: STORE_INFO.address,
  hours: STORE_INFO.hours,
  instagramUrl: STORE_INFO.instagramUrl,
  freeDeliveryThreshold: STORE_INFO.freeDeliveryThreshold,
  announcementEnabled: false,
  announcementText: '',
  announcementCta: 'تصفح العروض',
  categories: DEFAULT_CATEGORIES,
  seasonalTheme: 'default',
};

export const PRESET_GALLERY_IMAGES = [
  { url: '/assets/bouquets/crimson-box.jpg', label: 'صندوق عشتار المخملي' },
  { url: '/assets/bouquets/heritage-basket.jpg', label: 'سلة بابونج المميزة' },
  { url: '/assets/bouquets/royal-bowl.jpg', label: 'مزهريّة القرمزي الملكية' },
  { url: '/assets/bouquets/smoky-roses.jpg', label: 'همس الورد الدخاني' },
  { url: '/assets/bouquets/festive-vase.jpg', label: 'تنسيق الفرح الذهبي' },
  { url: '/assets/aistudio/bouquet-mixed_28b6926a.jpg', label: 'إشراقة القرمزي' },
  { url: '/assets/aistudio/bouquet-red_a8f297c7.jpg', label: 'باقة جوري وجربيرا' },
  { url: '/assets/aistudio/bouquet-valentine_1c701956.jpg', label: 'باقة بطاقة الإهداء' },
];

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  new: { label: 'طلب جديد', className: 'text-[#22367B] bg-[#22367B]/10' },
  preparing: { label: 'قيد التجهيز', className: 'text-[#766E2B] bg-[#DDD798]/35' },
  delivered: { label: 'تم التوصيل', className: 'text-[#166534] bg-[#DCFCE7]' },
  cancelled: { label: 'ملغي', className: 'text-[#991B29] bg-[#FEE2E2]' },
};

const SAFE_IMAGE_URL_RE = /^(\/assets\/[a-zA-Z0-9_./-]+|https:\/\/.+)$/;
const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const SAFE_HTTPS_URL_RE = /^https:\/\/.+$/;
const MAX_IMAGE_DATA_LENGTH = 220000;

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length < 1 || trimmed.length > MAX_IMAGE_DATA_LENGTH) return false;
  if (trimmed.length <= 500 && SAFE_IMAGE_URL_RE.test(trimmed)) return true;
  return SAFE_DATA_IMAGE_RE.test(trimmed);
}

/** Convert a simple store username (e.g. "baboonj") into its Firebase Auth email identifier. */
export function resolveLoginEmail(usernameOrEmail: string): string {
  const trimmed = usernameOrEmail.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed.includes('@')) return trimmed;
  const safeUser = trimmed.replace(/[^a-z0-9._-]/g, '');
  return safeUser ? `${safeUser}@camomila-iq.app` : '';
}

export function normalizeIraqiPhone(phone: string): string {
  return phone.replace(/[\s\-+()]/g, '');
}

const CATEGORY_ID_RE = /^[a-zA-Z0-9_-]{1,40}$/;

export function makeSafeCategoryId(): string {
  const randomPart = Math.random().toString(36).slice(2, 7);
  return `cat-${Date.now().toString(36).slice(-4)}${randomPart}`;
}

export function sanitizeCategories(raw: unknown): CategoryItem[] {
  if (!Array.isArray(raw)) return DEFAULT_CATEGORIES;
  const seen = new Set<string>();
  const cleaned: CategoryItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim() : '';
    const label = typeof obj.label === 'string' ? obj.label.trim().slice(0, 40) : '';
    if (!CATEGORY_ID_RE.test(id) || id === 'all' || label.length < 2 || seen.has(id)) continue;
    seen.add(id);
    cleaned.push({ id, label });
    if (cleaned.length >= 20) break;
  }
  return cleaned.length > 0 ? cleaned : DEFAULT_CATEGORIES;
}

export function getCategoryLabel(category: string, categories: CategoryItem[] = DEFAULT_CATEGORIES): string {
  return (
    categories.find((c) => c.id === category)?.label ??
    DEFAULT_CATEGORIES.find((c) => c.id === category)?.label ??
    category
  );
}

function mapDocToProduct(id: string, data: Record<string, unknown>): BouquetProduct {
  const categoryRaw = typeof data.category === 'string' ? data.category.trim() : '';
  const category = CATEGORY_ID_RE.test(categoryRaw) ? categoryRaw : 'occasions';

  const flowers = Array.isArray(data.flowers)
    ? data.flowers.filter((f): f is string => typeof f === 'string').slice(0, 12)
    : [];

  return {
    id,
    name: String(data.name ?? ''),
    englishSubtitle: typeof data.englishSubtitle === 'string' ? data.englishSubtitle : '',
    category,
    categoryLabel:
      typeof data.categoryLabel === 'string' && data.categoryLabel.trim().length >= 2
        ? data.categoryLabel
        : getCategoryLabel(category),
    basePrice: Number(data.basePrice ?? 0),
    image:
      typeof data.image === 'string' && isSafeImageUrl(data.image)
        ? data.image
        : PRESET_GALLERY_IMAGES[0].url,
    imageAlt: typeof data.imageAlt === 'string' ? data.imageAlt : String(data.name ?? 'باقة ورد'),
    shortDescription: typeof data.shortDescription === 'string' ? data.shortDescription : '',
    storyNote: typeof data.storyNote === 'string' ? data.storyNote : '',
    flowers,
    editionNote: typeof data.editionNote === 'string' ? data.editionNote : undefined,
    active: data.active !== false,
    sortOrder: Number(data.sortOrder ?? 10),
  };
}

function mapDocToOrder(id: string, data: Record<string, unknown>): OrderRecord {
  const ts = data.createdAt;
  const createdAtMs = ts instanceof Timestamp ? ts.toMillis() : Date.now();
  const statusRaw = String(data.status ?? 'new');
  const status: OrderStatus =
    statusRaw === 'new' ||
    statusRaw === 'preparing' ||
    statusRaw === 'delivered' ||
    statusRaw === 'cancelled'
      ? statusRaw
      : 'new';
  const pmRaw = String(data.paymentMethod ?? 'cod');
  const paymentMethod: PaymentMethodId =
    pmRaw === 'cod' || pmRaw === 'zaincash' || pmRaw === 'mastercard' ? pmRaw : 'cod';

  return {
    id,
    orderRef: String(data.orderRef ?? id),
    customerName: String(data.customerName ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    zoneId: String(data.zoneId ?? ''),
    zoneLabel: String(data.zoneLabel ?? ''),
    address: String(data.address ?? ''),
    paymentMethod,
    paymentLabel: String(data.paymentLabel ?? ''),
    deliveryNotes: String(data.deliveryNotes ?? ''),
    itemSummaries: Array.isArray(data.itemSummaries)
      ? data.itemSummaries.filter((s): s is string => typeof s === 'string')
      : [],
    itemsCount: Number(data.itemsCount ?? 0),
    subtotal: Number(data.subtotal ?? 0),
    deliveryFee: Number(data.deliveryFee ?? 0),
    total: Number(data.total ?? 0),
    status,
    locationLat:
      typeof data.locationLat === 'number' && Number.isFinite(data.locationLat)
        ? data.locationLat
        : undefined,
    locationLng:
      typeof data.locationLng === 'number' && Number.isFinite(data.locationLng)
        ? data.locationLng
        : undefined,
    mapsUrl:
      typeof data.mapsUrl === 'string' &&
      /^https:\/\/www\.google\.com\/maps\?q=-?[0-9]+(\.[0-9]+)?,-?[0-9]+(\.[0-9]+)?$/.test(
        data.mapsUrl
      )
        ? data.mapsUrl
        : undefined,
    createdAtMs,
  };
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (user.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchAdminMembers(): Promise<AdminMemberRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(30)));
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = data.createdAt;
      return {
        uid: d.id,
        email: String(data.email ?? ''),
        createdAtMs: ts instanceof Timestamp ? ts.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminMember(uid: string, email: string): Promise<void> {
  const cleanUid = uid.trim();
  const cleanEmail = resolveLoginEmail(email);
  if (!/^[a-zA-Z0-9_-]{6,128}$/.test(cleanUid)) {
    throw new Error('معرّف المستخدم (UID) غير صالح. انسخه تماماً من لوحة Firebase Authentication.');
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('أدخل اسم المستخدم أو البريد الإلكتروني للحساب.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: cleanEmail.slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminMember(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublicProducts(): Promise<BouquetProduct[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    console.warn('Public products fetch fell back to bundled catalog:', error);
    return [];
  }
}

export async function fetchAdminProducts(): Promise<BouquetProduct[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface ProductWriteInput {
  id?: string;
  name: string;
  category: string;
  categoryLabel?: string;
  basePrice: number;
  image: string;
  shortDescription: string;
  storyNote?: string;
  flowers: string[];
  editionNote?: string;
  active: boolean;
  sortOrder: number;
}

export function makeSafeSlugId(prefix = 'bouquet'): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}

export async function saveProduct(
  input: ProductWriteInput,
  isExisting: boolean,
  categories: CategoryItem[] = DEFAULT_CATEGORIES
): Promise<string> {
  const productId = input.id && /^[a-zA-Z0-9_-]+$/.test(input.id) ? input.id : makeSafeSlugId();
  const path = `products/${productId}`;

  const image = input.image.trim();
  if (!isSafeImageUrl(image)) {
    throw new Error('رابط الصورة غير صالح. اختر صورة من المعرض أو أدخل رابطاً يبدأ بـ https://');
  }

  const safeCategory = CATEGORY_ID_RE.test(input.category.trim())
    ? input.category.trim()
    : categories[0]?.id ?? 'occasions';
  const resolvedLabel = (
    input.categoryLabel?.trim() || getCategoryLabel(safeCategory, categories)
  ).slice(0, 40);

  const flowers = input.flowers
    .map((f) => f.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 12);

  const payload = {
    name: input.name.trim().slice(0, 80),
    category: safeCategory,
    categoryLabel: resolvedLabel.length >= 2 ? resolvedLabel : 'تنسيقات متنوعة',
    basePrice: Math.min(5000000, Math.max(1000, Math.round(input.basePrice))),
    image,
    imageAlt: input.name.trim().slice(0, 200),
    shortDescription: input.shortDescription.trim().slice(0, 300),
    storyNote: (input.storyNote ?? '').trim().slice(0, 300),
    flowers,
    editionNote: (input.editionNote ?? '').trim().slice(0, 40),
    active: Boolean(input.active),
    sortOrder: Math.min(999, Math.max(0, Math.round(input.sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isExisting) {
      await updateDoc(doc(db, 'products', productId), payload);
    } else {
      await setDoc(doc(db, 'products', productId), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return productId;
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleProductActive(productId: string, active: boolean): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchStoreConfig(): Promise<StoreConfig | null> {
  const path = 'storeConfig/main';
  try {
    const snap = await getDoc(doc(db, 'storeConfig', 'main'));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      brandName: String(d.brandName ?? DEFAULT_STORE_CONFIG.brandName),
      tagline: String(d.tagline ?? DEFAULT_STORE_CONFIG.tagline),
      poeticLine: String(d.poeticLine ?? DEFAULT_STORE_CONFIG.poeticLine),
      phoneDisplay: String(d.phoneDisplay ?? DEFAULT_STORE_CONFIG.phoneDisplay),
      whatsappNumber: String(d.whatsappNumber ?? DEFAULT_STORE_CONFIG.whatsappNumber),
      address: String(d.address ?? DEFAULT_STORE_CONFIG.address),
      hours: String(d.hours ?? DEFAULT_STORE_CONFIG.hours),
      instagramUrl:
        typeof d.instagramUrl === 'string' && SAFE_HTTPS_URL_RE.test(d.instagramUrl)
          ? d.instagramUrl
          : DEFAULT_STORE_CONFIG.instagramUrl,
      freeDeliveryThreshold: Number(
        d.freeDeliveryThreshold ?? DEFAULT_STORE_CONFIG.freeDeliveryThreshold
      ),
      announcementEnabled: Boolean(d.announcementEnabled),
      announcementText: String(d.announcementText ?? ''),
      announcementCta: String(d.announcementCta ?? ''),
      categories: sanitizeCategories(d.categories),
      seasonalTheme: isValidSeasonalThemeId(d.seasonalTheme) ? d.seasonalTheme : 'default',
    };
  } catch (error) {
    console.warn('Store config fetch fell back to defaults:', error);
    return null;
  }
}

export async function saveStoreConfig(config: StoreConfig): Promise<void> {
  const path = 'storeConfig/main';
  const whatsappClean = config.whatsappNumber.replace(/[^\d]/g, '').slice(0, 15);
  if (!/^[0-9]{10,15}$/.test(whatsappClean)) {
    throw new Error('رقم الواتساب يجب أن يتكون من 10 إلى 15 رقماً بدون رموز (مثال: 9647755666896)');
  }
  const insta = config.instagramUrl.trim();
  if (!SAFE_HTTPS_URL_RE.test(insta)) {
    throw new Error('رابط إنستجرام يجب أن يبدأ بـ https://');
  }

  const safeCategories = sanitizeCategories(config.categories);

  const payload = {
    brandName: config.brandName.trim().slice(0, 40) || STORE_INFO.brandName,
    tagline: config.tagline.trim().slice(0, 120) || STORE_INFO.tagline,
    poeticLine: config.poeticLine.trim().slice(0, 120) || STORE_INFO.poeticLine,
    phoneDisplay: config.phoneDisplay.trim().slice(0, 20),
    whatsappNumber: whatsappClean,
    address: config.address.trim().slice(0, 160),
    hours: config.hours.trim().slice(0, 100),
    instagramUrl: insta.slice(0, 200),
    freeDeliveryThreshold: Math.min(5000000, Math.max(0, Math.round(config.freeDeliveryThreshold))),
    announcementEnabled: Boolean(config.announcementEnabled),
    announcementText: config.announcementText.trim().slice(0, 180),
    announcementCta: config.announcementCta.trim().slice(0, 40),
    categories: safeCategories,
    seasonalTheme: (isValidSeasonalThemeId(config.seasonalTheme)
      ? config.seasonalTheme
      : 'default') as SeasonalThemeId,
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(doc(db, 'storeConfig', 'main'));
    if (existing.exists()) {
      await updateDoc(doc(db, 'storeConfig', 'main'), payload);
    } else {
      await setDoc(doc(db, 'storeConfig', 'main'), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createCustomerOrder(input: {
  orderRef: string;
  customerName: string;
  customerPhone: string;
  zoneId: string;
  zoneLabel: string;
  address: string;
  paymentMethod: PaymentMethodId;
  paymentLabel: string;
  deliveryNotes: string;
  itemSummaries: string[];
  itemsCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  locationLat?: number;
  locationLng?: number;
  mapsUrl?: string;
}): Promise<void> {
  const path = `orders/${input.orderRef}`;
  const cleanPhone = normalizeIraqiPhone(input.customerPhone);
  const hasLocation =
    typeof input.locationLat === 'number' &&
    typeof input.locationLng === 'number' &&
    input.locationLat >= -90 &&
    input.locationLat <= 90 &&
    input.locationLng >= -180 &&
    input.locationLng <= 180;
  const lat = hasLocation ? Number(input.locationLat!.toFixed(6)) : undefined;
  const lng = hasLocation ? Number(input.locationLng!.toFixed(6)) : undefined;
  const safeMapsUrl =
    lat !== undefined && lng !== undefined
      ? `https://www.google.com/maps?q=${lat},${lng}`
      : undefined;

  try {
    await setDoc(doc(db, 'orders', input.orderRef), {
      orderRef: input.orderRef,
      customerName: input.customerName.trim().slice(0, 100),
      customerPhone: cleanPhone.slice(0, 20),
      zoneId: input.zoneId.trim().slice(0, 40),
      zoneLabel: input.zoneLabel.trim().slice(0, 100),
      address: input.address.trim().slice(0, 220),
      paymentMethod: input.paymentMethod,
      paymentLabel: input.paymentLabel.trim().slice(0, 60),
      deliveryNotes: input.deliveryNotes.trim().slice(0, 250),
      itemSummaries: input.itemSummaries.slice(0, 20).map((s) => s.slice(0, 260)),
      itemsCount: Math.min(50, Math.max(1, Math.round(input.itemsCount))),
      subtotal: Math.round(input.subtotal),
      deliveryFee: Math.round(input.deliveryFee),
      total: Math.round(input.subtotal) + Math.round(input.deliveryFee),
      status: 'new',
      ...(safeMapsUrl ? { locationLat: lat, locationLng: lng, mapsUrl: safeMapsUrl } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeAdminOrders(
  onData: (orders: OrderRecord[]) => void,
  onError: (err: unknown) => void
): () => void {
  const path = 'orders';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    }
  );
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialCatalog(): Promise<void> {
  const batch = writeBatch(db);
  BOUQUETS.forEach((b, idx) => {
    const ref = doc(db, 'products', b.id);
    batch.set(ref, {
      name: b.name.slice(0, 80),
      englishSubtitle: b.englishSubtitle.slice(0, 80),
      category: b.category,
      categoryLabel: b.categoryLabel.slice(0, 40),
      basePrice: b.basePrice,
      image: b.image,
      imageAlt: b.imageAlt.slice(0, 200),
      shortDescription: b.shortDescription.slice(0, 300),
      storyNote: b.storyNote.slice(0, 300),
      flowers: b.flowers.slice(0, 12),
      editionNote: (b.editionNote ?? '').slice(0, 40),
      active: true,
      sortOrder: idx + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  const cfgRef = doc(db, 'storeConfig', 'main');
  batch.set(cfgRef, {
    ...DEFAULT_STORE_CONFIG,
    announcementEnabled: true,
    announcementText: 'توصيل مجاني داخل بغداد للطلبات فوق 120,000 د.ع',
    announcementCta: 'اطلب الآن',
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products+storeConfig');
  }
}
