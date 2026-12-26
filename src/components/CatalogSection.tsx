import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { BOUQUETS, CATEGORIES } from '../data/products';
import type { BouquetProduct, CategoryId, CategoryItem } from '../types/store';
import { formatIQD } from '../utils/cart';
import { ChamomileRosette } from './BrandMarks';
import { useSeasonalTheme } from '../context/ThemeContext';
import { SeasonalButton } from './SeasonalButton';

interface CatalogSectionProps {
  products: BouquetProduct[];
  categories: CategoryItem[];
  onSelectProduct: (product: BouquetProduct) => void;
  onQuickAdd: (product: BouquetProduct) => void;
}

export function CatalogSection({
  products,
  categories,
  onSelectProduct,
  onQuickAdd,
}: CatalogSectionProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const theme = useSeasonalTheme();

  const dynamicCategories = useMemo<CategoryItem[]>(() => {
    const base =
      categories.length > 0 ? categories : CATEGORIES.filter((c) => c.id !== 'all');
    return [{ id: 'all', label: 'الكل' }, ...base];
  }, [categories]);

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of dynamicCategories) {
      map.set(cat.id, cat.label);
    }
    return map;
  }, [dynamicCategories]);

  useEffect(() => {
    if (activeCategory !== 'all' && !categoryLabelMap.has(activeCategory)) {
      setActiveCategory('all');
    }
  }, [activeCategory, categoryLabelMap]);

  const list = products.length > 0 ? products : BOUQUETS;
  const filtered =
    activeCategory === 'all' ? list : list.filter((item) => item.category === activeCategory);

  return (
    <section
      id="collection"
      aria-labelledby="collection-heading"
      style={{ backgroundColor: theme.pageBg }}
      className="py-20 lg:py-28 transition-colors duration-500"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading + Clean Filter Controls */}
        <div
          style={{ borderBottomColor: theme.borderColor }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b"
        >
          <div className="space-y-2.5 max-w-xl">
            <p style={{ color: theme.priceColor }} className="text-xs font-semibold">
              تشكيلة بابونج الطبيعية
            </p>
            <h2
              id="collection-heading"
              style={{ color: theme.inkPrimary }}
              className="font-display text-3xl sm:text-4xl font-semibold leading-tight"
            >
              تنسيقات مُختارة لكل شعور
            </h2>
            <p style={{ color: theme.inkMuted }} className="text-[15px] leading-relaxed">
              كل باقة تُنسّق يدوياً من أزهار طبيعية طازجة وتصلك مع بطاقة إهداء خاصة وشريطة بابونج.
            </p>
          </div>

          {/* Interactive Filter Tabs (single-line, animated underline) */}
          <div
            role="tablist"
            aria-label="تصفية التنسيقات حسب النوع"
            className="flex items-center gap-1 overflow-x-auto hide-scrollbar pb-1 lg:pb-0"
          >
            {dynamicCategories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  style={isActive ? { color: theme.tabActiveText } : { color: theme.inkMuted }}
                  className="relative px-4 py-2 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors duration-200 hover:opacity-85"
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeCategoryIndicator"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      style={{ backgroundColor: theme.tabActiveBg }}
                      className="absolute inset-0 rounded-lg"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Editorial Product Grid */}
        <motion.div
          layout
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((product) => {
              const imgFailed = failedImages[product.id];
              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="group flex flex-col"
                >
                  {/* Image Container */}
                  <div
                    style={{ borderColor: theme.cardBorder }}
                    className="relative aspect-[4/5] w-full rounded-xl bg-[#EAE7DD] border transition-colors duration-500"
                  >
                    <div className="w-full h-full overflow-hidden rounded-[11px]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        aria-label={`عرض تفاصيل ${product.name}`}
                        className="block w-full h-full text-right focus-visible:outline-[#22367B]"
                      >
                        {imgFailed ? (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#22367B] to-[#162354] p-6 text-center text-[#DDD798]">
                            <ChamomileRosette className="w-12 h-12" color="#DDD798" />
                            <span className="font-display text-lg">{product.name}</span>
                          </div>
                        ) : (
                          <img
                            src={product.image}
                            alt={product.imageAlt}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                            }
                            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                          />
                        )}
                      </button>
                    </div>

                    {/* Interactive Seasonal Quick-Add Button */}
                    <div className="absolute bottom-3.5 left-3.5 z-10">
                      <SeasonalButton
                        type="button"
                        variant="quick"
                        compact
                        onClick={() => onQuickAdd(product)}
                        aria-label={`إضافة سريعة لـ ${product.name}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold backdrop-blur-sm whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span>أضف للسلة</span>
                      </SeasonalButton>
                    </div>
                  </div>

                  {/* Clean Unboxed Card Metadata */}
                  <div className="pt-4 flex flex-col flex-1 justify-between">
                    <div>
                      <div style={{ color: theme.inkMuted }} className="flex items-center gap-2 text-xs">
                        <span>{categoryLabelMap.get(product.category) ?? product.categoryLabel}</span>
                        {product.editionNote && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span style={{ color: theme.priceColor }} className="font-semibold">
                              {product.editionNote}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-baseline justify-between gap-4">
                        <h3
                          style={{ color: theme.inkPrimary }}
                          className="font-body text-[19px] font-semibold leading-snug"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-right hover:opacity-80 transition-opacity"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <p
                          style={{ color: theme.priceColor }}
                          className="text-[15px] font-bold tabular-nums whitespace-nowrap shrink-0"
                        >
                          {formatIQD(product.basePrice)}
                        </p>
                      </div>

                      <p
                        style={{ color: theme.inkMuted }}
                        className="mt-2 text-sm leading-relaxed line-clamp-2"
                      >
                        {product.shortDescription}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="mt-8 rounded-2xl border border-[#E4E1D6] bg-[#F1EFE8]/60 p-10 text-center space-y-2">
            <p className="text-base font-semibold text-[#111936]">
              لا توجد باقات متاحة حالياً ضمن هذا القسم
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="text-sm font-semibold text-[#22367B] hover:underline"
            >
              عرض جميع التنسيقات
            </button>
          </div>
        )}

        {/* Quiet Custom Arrangement Strip */}
        <p className="mt-14 pt-6 border-t border-[#E4E1D6] text-xs sm:text-sm text-[#5E6577] text-center">
          الأسعار المعروضة تقريبية لأغراض العرض — تتوفر إمكانية تعديل نوع الأزهار والألوان وحجم الباقة حسب ميزانيتك عبر واتساب.
        </p>
      </div>
    </section>
  );
}
