import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ShoppingBag, X } from 'lucide-react';
import { SIZE_OPTIONS } from '../data/products';
import type { BouquetProduct, SizeId } from '../types/store';
import { formatIQD, getUnitPrice } from '../utils/cart';
import { useSeasonalTheme } from '../context/ThemeContext';
import { SeasonalButton } from './SeasonalButton';

interface ProductDrawerProps {
  product: BouquetProduct | null;
  onClose: () => void;
  onAddToCart: (product: BouquetProduct, sizeId: SizeId, cardMessage: string) => void;
}

export function ProductDrawer({ product, onClose, onAddToCart }: ProductDrawerProps) {
  const [selectedSize, setSelectedSize] = useState<SizeId>('standard');
  const [cardMessage, setCardMessage] = useState('');
  const theme = useSeasonalTheme();

  useEffect(() => {
    if (product) {
      setSelectedSize('standard');
      setCardMessage('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  const unitPrice = product ? getUnitPrice(product, selectedSize) : 0;

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0E1736]/60 backdrop-blur-[2px]"
          />

          {/* Slide-over Panel (from left side in RTL) */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="relative z-10 w-full max-w-lg bg-[#FDFCF9] h-full flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E1D6] shrink-0">
              <span className="text-xs font-medium text-[#5E6577]">
                {product.categoryLabel}
                {product.editionNote ? ` · ${product.editionNote}` : ''}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق تفاصيل الباقة"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#111936] hover:bg-[#F1EFE8] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div className="aspect-[4/4] w-full overflow-hidden rounded-xl bg-[#EAE7DD]">
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-4">
                  <h2
                    id="pdp-title"
                    className="font-body text-2xl sm:text-[26px] font-bold text-[#111936]"
                  >
                    {product.name}
                  </h2>
                  <p
                    style={{ color: theme.priceColor }}
                    className="text-xl font-bold tabular-nums whitespace-nowrap"
                  >
                    {formatIQD(unitPrice)}
                  </p>
                </div>
                <p className="text-sm text-[#4B5368] leading-relaxed">
                  {product.shortDescription}
                </p>
                <p className="text-sm text-[#22367B] leading-relaxed italic">
                  {product.storyNote}
                </p>
              </div>

              {/* Flowers list */}
              <div className="pt-4 border-t border-[#E4E1D6]">
                <h3 className="text-sm font-semibold text-[#111936] mb-2.5">
                  مكونات التنسيق
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#4B5368]">
                  {product.flowers.map((flower) => (
                    <li key={flower} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#766E2B] shrink-0" />
                      <span>{flower}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Size Selector */}
              <div className="pt-4 border-t border-[#E4E1D6]">
                <h3 className="text-sm font-semibold text-[#111936] mb-3">اختر الحجم</h3>
                <div className="grid grid-cols-3 gap-2.5">
                  {SIZE_OPTIONS.map((opt) => {
                    const active = selectedSize === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedSize(opt.id)}
                        className={`p-3 rounded-xl border text-right transition-all duration-150 ${
                          active
                            ? 'border-[#22367B] bg-[#22367B] text-[#F9F8F4]'
                            : 'border-[#E4E1D6] bg-[#F9F8F4] text-[#111936] hover:border-[#22367B]/40'
                        }`}
                      >
                        <div className="text-sm font-semibold">{opt.label}</div>
                        <div
                          className={`text-xs mt-0.5 tabular-nums ${
                            active ? 'text-[#DDD798]' : 'text-[#5E6577]'
                          }`}
                        >
                          {opt.priceDelta === 0 ? 'السعر الأساسي' : `+${formatIQD(opt.priceDelta)}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Greeting Card Note + Live Mini Branded Preview */}
              <div className="pt-4 border-t border-[#E4E1D6] space-y-3">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="gift-card-message"
                    className="text-sm font-semibold text-[#111936]"
                  >
                    رسالة بطاقة الإهداء (اختياري)
                  </label>
                  <span className="text-xs text-[#5E6577] tabular-nums">
                    {cardMessage.length}/160
                  </span>
                </div>
                <textarea
                  id="gift-card-message"
                  rows={3}
                  maxLength={160}
                  value={cardMessage}
                  onChange={(e) => setCardMessage(e.target.value)}
                  placeholder="مثال: كل عام وأنتِ أجمل حكاية في أيامي..."
                  className="w-full rounded-xl border border-[#DCD8CB] bg-white px-4 py-3 text-sm text-[#111936] placeholder:text-[#8E94A3] focus:border-[#22367B] focus:outline-none focus:ring-2 focus:ring-[#22367B]/15 resize-none"
                />

                {cardMessage.trim().length > 0 && (
                  <div className="rounded-xl babylon-surface p-5 text-center space-y-3 border border-[#DDD798]/30">
                    <img
                      src="/assets/bouquets/logo-baboonj-exact.png"
                      alt="شعار بابونج"
                      className="h-14 w-auto mx-auto object-contain"
                      referrerPolicy="no-referrer"
                    />
                    <p className="text-sm text-[#F9F8F4] leading-relaxed">
                      &ldquo;{cardMessage.trim()}&rdquo;
                    </p>
                    <p className="text-[11px] text-[#DDD798]/90">
                      معاينة بطاقة بابونج · لكل زهرة قصة
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Bottom Add-to-Cart Bar */}
            <div className="px-6 py-4 bg-[#FDFCF9] border-t border-[#E4E1D6] shrink-0">
              <SeasonalButton
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedSize, cardMessage);
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-full text-[15px] font-semibold"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>إضافة إلى السلة</span>
                <span aria-hidden="true" className="opacity-50">·</span>
                <span className="tabular-nums">{formatIQD(unitPrice)}</span>
              </SeasonalButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
