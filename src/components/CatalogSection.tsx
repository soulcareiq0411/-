import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { BOUQUETS, CATEGORIES } from '../data/products';
import type { BouquetProduct, CategoryId, CategoryItem } from '../types/store';
import { formatIQD } from '../utils/cart';
import { ChamomileRosette } from './BrandMarks';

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
      className="py-20 lg:py-28 bg-[#F9F8F4]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading + Clean Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-[#E4E1D6]">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-xs font-medium text-[#766E2B]">
              تشكيلة بابونج الطبيعية
            </p>
            <h2
              id="collection-heading"
              className="font-display text-3xl sm:text-4xl font-semibold text-[#111936] leading-tight"
            >
              تنسيقات مُختارة لكل شعور
            </h2>
            <p className="text-[15px] text-[#4B5368] leading-relaxed">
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
                  className={`relative px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#22367B]'
                      : 'text-[#5A6275] hover:text-[#111936]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeCategoryIndicator"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-lg bg-[#22367B]/8"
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
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#EAE7DD]">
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

                    {/* Subtle Floating Quick-Add Action */}
                    <button
                      type="button"
                      onClick={() => onQuickAdd(product)}
                      aria-label={`إضافة سريعة لـ ${product.name}`}
                      className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FDFCF9]/95 text-[#111936] text-xs font-semibold shadow-[0_8px_24px_rgba(17,25,54,0.18)] backdrop-blur-sm transition-all duration-200 hover:bg-[#22367B] hover:text-[#DDD798] active:scale-[0.97] whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>أضف للسلة</span>
                    </button>
                  </div>

                  {/* Clean Unboxed Card Metadata */}
                  <div className="pt-4 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#5E6577]">
                        <span>{categoryLabelMap.get(product.category) ?? product.categoryLabel}</span>
                        {product.editionNote && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#766E2B] font-medium">
                              {product.editionNote}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-baseline justify-between gap-4">
                        <h3 className="font-body text-[19px] font-semibold text-[#111936] leading-snug">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="text-right hover:text-[#22367B] transition-colors"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <p className="text-[15px] font-semibold text-[#22367B] tabular-nums whitespace-nowrap shrink-0">
                          {formatIQD(product.basePrice)}
                        </p>
                      </div>

                      <p className="mt-2 text-sm text-[#4B5368] leading-relaxed line-clamp-2">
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
