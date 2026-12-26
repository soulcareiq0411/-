import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { DELIVERY_ZONES, PAYMENT_METHODS } from '../data/products';
import { createCustomerOrder } from '../services/storeService';
import type {
  CartItem,
  CheckoutErrors,
  CheckoutForm,
  ConfirmedOrder,
  PaymentMethodId,
  StoreConfig,
} from '../types/store';
import { useSeasonalTheme } from '../context/ThemeContext';
import { SeasonalButton } from './SeasonalButton';
import {
  buildConfirmedOrder,
  calculateDeliveryFee,
  calculateSubtotal,
  formatIQD,
  getDeliveryZone,
  validateCheckoutForm,
} from '../utils/cart';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  config: StoreConfig;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const INITIAL_FORM: CheckoutForm = {
  fullName: '',
  phone: '',
  zoneId: DELIVERY_ZONES[0].id,
  address: '',
  paymentMethod: 'cod',
  deliveryNotes: '',
};

export function CartDrawer({
  open,
  items,
  config,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [form, setForm] = useState<CheckoutForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const theme = useSeasonalTheme();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && step === 'confirmed' && items.length > 0) {
      setStep('bag');
    }
  }, [open, items.length, step]);

  const subtotal = calculateSubtotal(items);
  const deliveryFee = calculateDeliveryFee(subtotal, form.zoneId, config.freeDeliveryThreshold);
  const total = subtotal + deliveryFee;
  const activeZone = getDeliveryZone(form.zoneId);
  const remainingForFree = Math.max(0, config.freeDeliveryThreshold - subtotal);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setSubmitting(true);

    const order = buildConfirmedOrder(items, form, undefined, {
      whatsappNumber: config.whatsappNumber,
      freeDeliveryThreshold: config.freeDeliveryThreshold,
    });

    let savedToCloud = false;
    try {
      const itemSummaries = order.items.map((item) => {
        const base = `${item.name} (${item.sizeLabel}) × ${item.quantity} — ${formatIQD(
          item.unitPrice * item.quantity
        )}`;
        return item.cardMessage ? `${base} [بطاقة: ${item.cardMessage}]` : base;
      });
      await createCustomerOrder({
        orderRef: order.orderRef,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        zoneId: form.zoneId,
        zoneLabel: order.zoneLabel,
        address: order.customerAddress,
        paymentMethod: form.paymentMethod,
        paymentLabel: order.paymentLabel,
        deliveryNotes: form.deliveryNotes,
        itemSummaries,
        itemsCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
      });
      savedToCloud = true;
    } catch (error) {
      console.warn('Could not save order to cloud; continuing with WhatsApp checkout:', error);
    } finally {
      setSubmitting(false);
    }

    setConfirmedOrder({ ...order, savedToCloud });
    setStep('confirmed');
    onClearCart();
  };

  const handleResetAndClose = () => {
    setStep('bag');
    setErrors({});
    setConfirmedOrder(null);
    onClose();
  };

  const handleCopyRef = () => {
    if (!confirmedOrder) return;
    navigator.clipboard?.writeText(confirmedOrder.orderRef).catch(() => {});
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleResetAndClose}
            className="absolute inset-0 bg-[#0E1736]/60 backdrop-blur-[2px]"
          />

          {/* Slide-over Panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 w-full max-w-lg bg-[#FDFCF9] h-full flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E1D6] shrink-0">
              <h2
                id="cart-drawer-title"
                className="font-body text-xl font-bold text-[#111936]"
              >
                {step === 'bag' && 'سلة الطلبات'}
                {step === 'checkout' && 'إتمام الطلب عبر واتساب'}
                {step === 'confirmed' && 'تم تجهيز طلبك'}
              </h2>
              <button
                type="button"
                onClick={handleResetAndClose}
                aria-label="إغلاق السلة"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#111936] hover:bg-[#F1EFE8] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {/* STEP 1: BAG */}
              {step === 'bag' && items.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#F1EFE8] flex items-center justify-center text-[#22367B]">
                    <ShoppingBag className="w-7 h-7" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-display text-xl font-medium text-[#111936]">
                    سلتك فارغة حالياً
                  </h3>
                  <p className="text-sm text-[#5E6577] max-w-xs leading-relaxed">
                    اختر باقتك المفضلة من تشكيلة بابونج الطبيعية لإهداء من تحب في بغداد.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="mt-2 px-6 py-2.5 rounded-full bg-[#22367B] text-[#DDD798] text-sm font-semibold hover:bg-[#1A2A63] transition-colors"
                  >
                    تصفح التنسيقات
                  </button>
                </div>
              )}

              {step === 'bag' && items.length > 0 && (
                <div className="space-y-5">
                  {/* Free delivery note */}
                  {config.freeDeliveryThreshold > 0 && (
                    <div className="rounded-xl bg-[#F1EFE8] p-3.5 text-xs text-[#2E3548] space-y-2">
                      <p>
                        {remainingForFree > 0 ? (
                          <>
                            أضف باقات بقيمة{' '}
                            <span className="font-semibold text-[#22367B] tabular-nums">
                              {formatIQD(remainingForFree)}
                            </span>{' '}
                            لتحصل على توصيل مجاني داخل بغداد.
                          </>
                        ) : (
                          <span className="font-semibold text-[#22367B]">
                            مبروك! طلبك مؤهل للتوصيل المجاني داخل بغداد.
                          </span>
                        )}
                      </p>
                      <div className="h-1.5 w-full rounded-full bg-[#DFDCD2] overflow-hidden">
                        <div
                          className="h-full bg-[#22367B] transition-all duration-300"
                          style={{
                            width: `${Math.min(
                              100,
                              (subtotal / config.freeDeliveryThreshold) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Items List */}
                  <ul className="divide-y divide-[#E4E1D6]">
                    {items.map((item) => (
                      <li key={item.key} className="py-4 flex gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-24 rounded-lg object-cover bg-[#EAE7DD] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-body text-[15px] font-semibold text-[#111936] truncate">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.key)}
                                aria-label={`حذف ${item.name}`}
                                className="p-1 text-[#7B8191] hover:text-[#991B29] transition-colors shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs text-[#5E6577] mt-0.5">
                              الحجم: {item.sizeLabel}
                            </p>
                            {item.cardMessage && (
                              <p className="text-xs text-[#22367B] mt-1 line-clamp-2">
                                البطاقة: &ldquo;{item.cardMessage}&rdquo;
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-3">
                            <div className="inline-flex items-center gap-1 rounded-full border border-[#DCD8CB] bg-white p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label={`تقليل كمية ${item.name}`}
                                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#111936] hover:bg-[#F1EFE8] transition-colors"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="min-w-[26px] text-center text-sm font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label={`زيادة كمية ${item.name}`}
                                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#111936] hover:bg-[#F1EFE8] transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <p className="text-sm font-semibold text-[#111936] tabular-nums">
                              {formatIQD(item.unitPrice * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* STEP 2: CHECKOUT FORM */}
              {step === 'checkout' && (
                <form id="checkout-form" onSubmit={handleSubmitOrder} noValidate className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    className="text-xs font-medium text-[#22367B] hover:underline"
                  >
                    العودة لتعديل السلة
                  </button>

                  <div>
                    <label
                      htmlFor="customer-name"
                      className="block text-sm font-medium text-[#111936] mb-1.5"
                    >
                      الاسم الكامل *
                    </label>
                    <input
                      id="customer-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                      placeholder="مثال: علي حسين الكعبي"
                      className="w-full rounded-xl border border-[#DCD8CB] bg-white px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-[#991B29]">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone"
                      className="block text-sm font-medium text-[#111936] mb-1.5"
                    >
                      رقم الهاتف (واتساب) *
                    </label>
                    <input
                      id="customer-phone"
                      type="tel"
                      dir="ltr"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="0770 123 4567"
                      className="w-full text-right rounded-xl border border-[#DCD8CB] bg-white px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15 tabular-nums"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-[#991B29]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-zone"
                      className="block text-sm font-medium text-[#111936] mb-1.5"
                    >
                      منطقة التوصيل داخل بغداد
                    </label>
                    <select
                      id="delivery-zone"
                      value={form.zoneId}
                      onChange={(e) => setForm((f) => ({ ...f, zoneId: e.target.value }))}
                      className="w-full rounded-xl border border-[#DCD8CB] bg-white px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15"
                    >
                      {DELIVERY_ZONES.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label} — {z.fee === 0 ? 'مجاني' : formatIQD(z.fee)} ({z.eta})
                        </option>
                      ))}
                    </select>
                  </div>

                  {form.zoneId !== 'pickup' && (
                    <div>
                      <label
                        htmlFor="customer-address"
                        className="block text-sm font-medium text-[#111936] mb-1.5"
                      >
                        العنوان أو أقرب نقطة دالة *
                      </label>
                      <input
                        id="customer-address"
                        type="text"
                        value={form.address}
                        onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                        placeholder="مثال: الكرادة داخل قرب ساحة كهرمانة"
                        className="w-full rounded-xl border border-[#DCD8CB] bg-white px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15"
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs text-[#991B29]">{errors.address}</p>
                      )}
                    </div>
                  )}

                  {/* Payment Methods */}
                  <div className="pt-2">
                    <span className="block text-sm font-medium text-[#111936] mb-2">
                      طريقة الدفع
                    </span>
                    <div className="space-y-2">
                      {PAYMENT_METHODS.map((pm) => {
                        const selected = form.paymentMethod === pm.id;
                        return (
                          <label
                            key={pm.id}
                            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                              selected
                                ? 'border-[#22367B] bg-[#22367B]/5'
                                : 'border-[#E4E1D6] bg-white hover:border-[#22367B]/30'
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={pm.id}
                              checked={selected}
                              onChange={() =>
                                setForm((f) => ({ ...f, paymentMethod: pm.id as PaymentMethodId }))
                              }
                              className="mt-1 accent-[#22367B]"
                            />
                            <div>
                              <span className="block text-sm font-semibold text-[#111936]">
                                {pm.label}
                              </span>
                              <span className="block text-xs text-[#5E6577]">{pm.note}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-notes"
                      className="block text-sm font-medium text-[#111936] mb-1.5"
                    >
                      وقت التوصيل المفضل أو ملاحظة إضافية (اختياري)
                    </label>
                    <input
                      id="delivery-notes"
                      type="text"
                      value={form.deliveryNotes}
                      onChange={(e) => setForm((f) => ({ ...f, deliveryNotes: e.target.value }))}
                      placeholder="مثال: التوصيل بعد الساعة 6 مساءً"
                      className="w-full rounded-xl border border-[#DCD8CB] bg-white px-4 py-2.5 text-sm text-[#111936] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15"
                    />
                  </div>
                </form>
              )}

              {/* STEP 3: CONFIRMED RECEIPT */}
              {step === 'confirmed' && confirmedOrder && (
                <div className="space-y-6 py-4">
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 mx-auto rounded-full bg-[#22367B]/10 text-[#22367B] flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8" strokeWidth={1.8} />
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#111936]">
                      شكراً لاختيارك بابونج
                    </h3>
                    <p className="text-sm text-[#4B5368] leading-relaxed">
                      {confirmedOrder.savedToCloud
                        ? 'تم حفظ طلبك في لوحة المتجر بنجاح. اضغط الزر أدناه لإرسال التفاصيل أيضاً عبر واتساب لتأكيد موعد التوصيل.'
                        : 'تم تجهيز تفاصيل طلبك بالكامل. اضغط الزر أدناه لإرسال الرسالة مباشرة إلى واتساب المتجر لتأكيد التوصيل.'}
                    </p>
                    {confirmedOrder.savedToCloud === false && (
                      <p className="text-xs text-[#766E2B] bg-[#DDD798]/25 rounded-lg px-3 py-2">
                        ملاحظة: تعذر حفظ النسخة السحابية حالياً — يرجى إكمال الإرسال عبر واتساب لضمان وصول الطلب.
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-[#E4E1D6] bg-white p-5 space-y-3 text-sm">
                    <div className="flex items-center justify-between pb-3 border-b border-[#F1EFE8]">
                      <span className="text-[#5E6577]">رقم الطلب</span>
                      <button
                        type="button"
                        onClick={handleCopyRef}
                        className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#22367B] tabular-nums hover:underline"
                      >
                        <span>{confirmedOrder.orderRef}</span>
                        <Copy className="w-3.5 h-3.5" />
                        {copiedRef && <span className="text-xs font-sans">تم النسخ</span>}
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#5E6577]">الاسم</span>
                      <span className="font-medium text-[#111936]">
                        {confirmedOrder.customerName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#5E6577]">طريقة الدفع</span>
                      <span className="font-medium text-[#111936]">
                        {confirmedOrder.paymentLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#5E6577]">المنطقة</span>
                      <span className="font-medium text-[#111936]">
                        {confirmedOrder.zoneLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#F1EFE8] text-base font-bold text-[#22367B]">
                      <span>الإجمالي الكلي</span>
                      <span className="tabular-nums">{formatIQD(confirmedOrder.total)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <a
                      href={confirmedOrder.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-full bg-[#22367B] text-[#DDD798] text-[15px] font-semibold hover:bg-[#1A2A63] transition-colors"
                    >
                      <MessageCircle className="w-5 h-5 shrink-0" />
                      <span>إرسال الطلب عبر واتساب الآن</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="w-full py-2.5 text-sm font-medium text-[#4B5368] hover:text-[#111936] transition-colors"
                    >
                      العودة إلى المتجر
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals & CTA */}
            {items.length > 0 && step !== 'confirmed' && (
              <div className="px-6 py-4 bg-[#FDFCF9] border-t border-[#E4E1D6] space-y-3 shrink-0">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-[#4B5368]">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums">{formatIQD(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#4B5368]">
                    <span>التوصيل ({activeZone.eta})</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'مجاني' : formatIQD(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#E4E1D6] text-base font-bold text-[#111936]">
                    <span>الإجمالي</span>
                    <span style={{ color: theme.priceColor }} className="tabular-nums">
                      {formatIQD(total)}
                    </span>
                  </div>
                </div>

                {step === 'bag' ? (
                  <SeasonalButton
                    key="btn-to-checkout"
                    type="button"
                    onClick={() => {
                      setErrors({});
                      setStep('checkout');
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-[15px] font-semibold"
                  >
                    <span>متابعة الطلب</span>
                  </SeasonalButton>
                ) : (
                  <SeasonalButton
                    key="btn-submit-order"
                    type="submit"
                    form="checkout-form"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-[15px] font-semibold disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>جاري تسجيل الطلب...</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>تأكيد الطلب وإرساله للواتساب</span>
                      </>
                    )}
                  </SeasonalButton>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
