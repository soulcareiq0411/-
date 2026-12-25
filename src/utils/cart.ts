import { DELIVERY_ZONES, PAYMENT_METHODS, SIZE_OPTIONS, STORE_INFO } from '../data/products';
import type {
  BouquetProduct,
  CartItem,
  CheckoutErrors,
  CheckoutForm,
  ConfirmedOrder,
  DeliveryZone,
  SizeId,
} from '../types/store';

export function formatIQD(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `${safe.toLocaleString('en-US')} د.ع`;
}

export function getUnitPrice(product: BouquetProduct, sizeId: SizeId): number {
  const size = SIZE_OPTIONS.find((item) => item.id === sizeId) ?? SIZE_OPTIONS[0];
  return product.basePrice + size.priceDelta;
}

export function buildCartItemKey(productId: string, sizeId: SizeId, cardMessage: string): string {
  const normalizedNote = cardMessage.trim().toLowerCase().slice(0, 80);
  return `${productId}__${sizeId}__${normalizedNote}`;
}

export function addOrIncrementCartItem(
  items: CartItem[],
  product: BouquetProduct,
  sizeId: SizeId,
  cardMessage = ''
): CartItem[] {
  const size = SIZE_OPTIONS.find((item) => item.id === sizeId) ?? SIZE_OPTIONS[0];
  const cleanNote = cardMessage.trim();
  const key = buildCartItemKey(product.id, size.id, cleanNote);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return items.map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + 1 } : item
    );
  }

  return [
    ...items,
    {
      key,
      productId: product.id,
      name: product.name,
      image: product.image,
      sizeId: size.id,
      sizeLabel: size.label,
      unitPrice: getUnitPrice(product, size.id),
      quantity: 1,
      cardMessage: cleanNote,
    },
  ];
}

export function updateCartQuantity(items: CartItem[], key: string, delta: number): CartItem[] {
  return items
    .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
    .filter((item) => item.quantity > 0);
}

export function removeCartItem(items: CartItem[], key: string): CartItem[] {
  return items.filter((item) => item.key !== key);
}

export function getCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function getDeliveryZone(zoneId: string): DeliveryZone {
  return DELIVERY_ZONES.find((z) => z.id === zoneId) ?? DELIVERY_ZONES[0];
}

export function calculateDeliveryFee(
  subtotal: number,
  zoneId: string,
  freeDeliveryThreshold: number = STORE_INFO.freeDeliveryThreshold
): number {
  if (subtotal <= 0) return 0;
  const zone = getDeliveryZone(zoneId);
  if (zone.id === 'pickup') return 0;
  if (freeDeliveryThreshold > 0 && subtotal >= freeDeliveryThreshold) return 0;
  return zone.fee;
}

export function validateCheckoutForm(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (form.fullName.trim().length < 2) {
    errors.fullName = 'يرجى إدخال الاسم الكامل';
  }
  const normalizedPhone = form.phone.replace(/[\s\-+()]/g, '');
  if (!/^(07|9647)\d{8,9}$/.test(normalizedPhone)) {
    errors.phone = 'يرجى إدخال رقم هاتف عراقي صحيح (مثال: 07701234567)';
  }
  if (form.zoneId !== 'pickup' && form.address.trim().length < 5) {
    errors.address = 'يرجى كتابة العنوان أو أقرب نقطة دالة للتوصيل';
  }
  return errors;
}

export function generateOrderRef(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `BBJ-${num}`;
}

export function buildWhatsAppOrderMessage(order: {
  orderRef: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  zoneLabel: string;
  paymentLabel: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  mapsUrl?: string;
  deliveryNotes?: string;
}): string {
  const itemLines = order.items.map((item, idx) => {
    const lineTotal = formatIQD(item.unitPrice * item.quantity);
    const notePart = item.cardMessage ? `\n   بطاقة الإهداء: "${item.cardMessage}"` : '';
    return `${idx + 1}. ${item.name} (${item.sizeLabel}) × ${item.quantity} — ${lineTotal}${notePart}`;
  });

  const parts = [
    `مرحباً زهور بابونج، أود تثبيت طلب جديد:`,
    `رقم الطلب: ${order.orderRef}`,
    ``,
    `الباقات المطلوبة:`,
    ...itemLines,
    ``,
    `المجموع الفرعي: ${formatIQD(order.subtotal)}`,
    `التوصيل (${order.zoneLabel}): ${order.deliveryFee === 0 ? 'مجاني' : formatIQD(order.deliveryFee)}`,
    `الإجمالي الكلي: ${formatIQD(order.total)}`,
    ``,
    `طريقة الدفع: ${order.paymentLabel}`,
    `الاسم: ${order.customerName}`,
    `الهاتف: ${order.customerPhone}`,
    `العنوان: ${order.customerAddress || 'استلام من المحل (أبو نؤاس)'}`,
  ];

  if (order.mapsUrl) {
    parts.push(`موقع التوصيل على الخريطة: ${order.mapsUrl}`);
  }

  if (order.deliveryNotes?.trim()) {
    parts.push(`ملاحظات: ${order.deliveryNotes.trim()}`);
  }

  return parts.join('\n');
}

export function buildWhatsAppUrl(
  message: string,
  whatsappNumber: string = STORE_INFO.whatsappNumber
): string {
  const cleanNumber = whatsappNumber.replace(/[^\d]/g, '') || STORE_INFO.whatsappNumber;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildConfirmedOrder(
  items: CartItem[],
  form: CheckoutForm,
  orderRef = generateOrderRef(),
  options?: { whatsappNumber?: string; freeDeliveryThreshold?: number }
): ConfirmedOrder {
  const subtotal = calculateSubtotal(items);
  const deliveryFee = calculateDeliveryFee(
    subtotal,
    form.zoneId,
    options?.freeDeliveryThreshold ?? STORE_INFO.freeDeliveryThreshold
  );
  const total = subtotal + deliveryFee;
  const zone = getDeliveryZone(form.zoneId);
  const payment = PAYMENT_METHODS.find((p) => p.id === form.paymentMethod) ?? PAYMENT_METHODS[0];
  const customerAddress =
    form.zoneId === 'pickup' ? 'استلام مباشر من المحل (أبو نؤاس)' : form.address.trim();

  const message = buildWhatsAppOrderMessage({
    orderRef,
    items,
    subtotal,
    deliveryFee,
    total,
    zoneLabel: zone.label,
    paymentLabel: payment.label,
    customerName: form.fullName.trim(),
    customerPhone: form.phone.trim(),
    customerAddress,
    deliveryNotes: form.deliveryNotes,
  });

  return {
    orderRef,
    items,
    subtotal,
    deliveryFee,
    total,
    zoneLabel: zone.label,
    paymentLabel: payment.label,
    customerName: form.fullName.trim(),
    customerPhone: form.phone.trim(),
    customerAddress,
    whatsappUrl: buildWhatsAppUrl(message, options?.whatsappNumber),
    createdAt: new Date().toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' }),
  };
}

export function buildCustomInquiryUrl(
  topic?: string,
  whatsappNumber: string = STORE_INFO.whatsappNumber
): string {
  const text = topic
    ? `مرحباً زهور بابونج، أود الاستفسار عن: ${topic}`
    : `مرحباً زهور بابونج، أود الاستفسار عن تنسيق باقة خاصة حسب الطلب.`;
  return buildWhatsAppUrl(text, whatsappNumber);
}
