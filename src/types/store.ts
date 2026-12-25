export type CategoryId = string;

export interface CategoryItem {
  id: string;
  label: string;
}

export type SeasonalThemeId =
  | 'default'
  | 'new_year'
  | 'valentine'
  | 'ramadan'
  | 'eid'
  | 'mothers_day'
  | 'iraqi_national'
  | 'graduation'
  | 'halloween'
  | 'birthday';

export type SizeId = 'standard' | 'large' | 'royal';

export type PaymentMethodId = 'cod' | 'zaincash' | 'mastercard';

export type OrderStatus = 'new' | 'preparing' | 'delivered' | 'cancelled';

export interface SizeOption {
  id: SizeId;
  label: string;
  description: string;
  priceDelta: number;
}

export interface BouquetProduct {
  id: string;
  name: string;
  englishSubtitle: string;
  category: string;
  categoryLabel: string;
  basePrice: number;
  image: string;
  imageAlt: string;
  imageObjectPosition?: string;
  shortDescription: string;
  storyNote: string;
  flowers: string[];
  featured?: boolean;
  editionNote?: string;
  backdropTone?: 'dark' | 'light' | 'warm';
  active?: boolean;
  sortOrder?: number;
}

export interface StoreConfig {
  brandName: string;
  tagline: string;
  poeticLine: string;
  phoneDisplay: string;
  whatsappNumber: string;
  address: string;
  hours: string;
  instagramUrl: string;
  freeDeliveryThreshold: number;
  announcementEnabled: boolean;
  announcementText: string;
  announcementCta: string;
  categories: CategoryItem[];
  seasonalTheme: SeasonalThemeId;
}

export interface AdminMemberRecord {
  uid: string;
  email: string;
  createdAtMs: number;
}

export interface OrderRecord {
  id: string;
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
  status: OrderStatus;
  locationLat?: number;
  locationLng?: number;
  mapsUrl?: string;
  createdAtMs: number;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  sizeId: SizeId;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
  cardMessage: string;
}

export interface DeliveryZone {
  id: string;
  label: string;
  fee: number;
  eta: string;
}

export interface CheckoutForm {
  fullName: string;
  phone: string;
  zoneId: string;
  address: string;
  paymentMethod: PaymentMethodId;
  deliveryNotes: string;
}

export interface CheckoutErrors {
  fullName?: string;
  phone?: string;
  address?: string;
}

export interface ConfirmedOrder {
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
  whatsappUrl: string;
  createdAt: string;
  savedToCloud?: boolean;
}
