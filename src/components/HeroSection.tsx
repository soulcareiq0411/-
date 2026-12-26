import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, CreditCard, Gift, MapPin, Truck } from 'lucide-react';
import { STORE_INFO } from '../data/products';
import { getSeasonalTheme } from '../data/themes';
import type { BouquetProduct, StoreConfig } from '../types/store';
import { formatIQD } from '../utils/cart';
import { IshtarGateArt } from './BrandMarks';
import { SeasonalButton } from './SeasonalButton';
import { SeasonalOverlay } from './SeasonalOverlay';

interface HeroSectionProps {
  config: StoreConfig;
  featuredProduct?: BouquetProduct;
  hasAnnouncement?: boolean;
  onExplore: () => void;
  onQuickOrderFeatured: () => void;
}

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: 'توصيل داخل بغداد',
    subtitle: 'خلال ساعتين إلى 4 ساعات لجميع المناطق',
  },
  {
    icon: CreditCard,
    title: 'دفع مرن وسهل',
    subtitle: 'نقداً عند الاستلام · زين كاش · ماستر كارد',
  },
  {
    icon: Gift,
    title: 'بطاقة إهداء خاصة',
    subtitle: 'رسالتك تُكتب بعناية مع شريطة بابونج الذهبية',
  },
  {
    icon: MapPin,
    title: 'مفرد وجملة',
    subtitle: 'الكرادة - أبو نؤاس · قرب الحديقة المدورة',
  },
];

export function HeroSection({
  config,
  featuredProduct,
  hasAnnouncement = false,
  onExplore,
  onQuickOrderFeatured,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const gateY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const photoY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const rosetteRotate = useTransform(scrollYProgress, [0, 1], [0, 48]);

  const activeTheme = getSeasonalTheme(config.seasonalTheme);

  return (
    <div id="top" className="relative">
      {/* Main Babylon Royal Blue Campaign Hero */}
      <section
        ref={heroRef}
        style={{ backgroundImage: activeTheme.heroBgCss }}
        className={`relative babylon-surface text-[#F9F8F4] overflow-hidden pb-14 lg:pb-20 transition-[background-image] duration-700 ${
          hasAnnouncement ? 'pt-32 lg:pt-36' : 'pt-24 lg:pt-28'
        }`}
      >
        <SeasonalOverlay theme={activeTheme.id} />

        {/* Architectural Ishtar Gate Watermark (matching official heritage banner) */}
        <motion.div
          style={{ y: gateY }}
          className="pointer-events-none select-none absolute -bottom-12 -left-16 w-[360px] sm:w-[460px] lg:w-[540px] opacity-90"
        >
          <IshtarGateArt strokeColor="rgba(221, 215, 152, 0.11)" />
        </motion.div>

        {/* Subtle Corner Chamomile Petals Accent (matching top/bottom corner graphics) */}
        <motion.div
          style={{ rotate: rosetteRotate }}
          className="pointer-events-none select-none absolute -top-20 -right-20 w-56 h-56 opacity-20"
        >
          <img
            src="/assets/bouquets/rosette-baboonj-exact.png"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Editorial Copy Column */}
            <div className="relative z-10 lg:col-span-6 text-right space-y-6 lg:space-y-7 order-2 lg:order-1">
              {activeTheme.id !== 'default' && activeTheme.greeting && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  style={{
                    backgroundColor: activeTheme.badgeBg,
                    color: activeTheme.badgeText,
                    borderColor: activeTheme.badgeBorder,
                  }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs sm:text-[13px] font-semibold backdrop-blur-sm"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: activeTheme.accent }}
                    aria-hidden="true"
                  />
                  <span>{activeTheme.greeting}</span>
                </motion.div>
              )}

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="text-sm font-medium text-[#DDD798]"
              >
                {STORE_INFO.city}، أبو نؤاس
                <span className="mx-2.5 text-[#DDD798]/40" aria-hidden="true">·</span>
                <span dir="ltr">{STORE_INFO.handle}</span>
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-semibold text-[#F9F8F4] leading-[1.22]"
                style={{ fontSize: 'clamp(2.4rem, 4.5vw, 4.1rem)' }}
              >
                لكل زهرة قصة
                <span className="flex items-center gap-3 sm:gap-4 mt-2 text-[#DDD798] flex-wrap">
                  <span>تُروى في</span>
                  <img
                    src="/assets/bouquets/wordmark-baboonj.png"
                    alt="بابونج"
                    className="h-11 sm:h-14 lg:h-16 w-auto object-contain inline-block -mb-2"
                    referrerPolicy="no-referrer"
                  />
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg leading-relaxed text-[#E8ECF6]/88 max-w-xl"
              >
                تنسيقات زهور طبيعية فاخرة مصمّمة بذوق رفيع وهوية بغدادية أصيلة.
                اختر باقتك، اكتب رسالتك على بطاقة الإهداء، ونوصلها لأحبابك في بغداد
                بأسرع وقت.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-4 pt-4"
              >
                <SeasonalButton
                  type="button"
                  onClick={onExplore}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-[15px] font-semibold whitespace-nowrap focus-visible:outline-[#DDD798]"
                >
                  <span>تصفح التنسيقات</span>
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                </SeasonalButton>

                <SeasonalButton
                  type="button"
                  variant="secondary"
                  onClick={onQuickOrderFeatured}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border text-[15px] font-medium hover:bg-white/10 whitespace-nowrap focus-visible:outline-[#DDD798]"
                >
                  <span>اطلب صندوق عشتار</span>
                </SeasonalButton>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.35 }}
                className="pt-4 flex items-center gap-4 text-xs sm:text-sm text-[#CFD6EB]/85 border-t border-white/12"
              >
                <span>{STORE_INFO.serviceType}</span>
                <span aria-hidden="true" className="text-[#DDD798]/50">·</span>
                <span className="tabular-nums" dir="ltr">
                  {config.phoneDisplay}
                </span>
              </motion.div>
            </div>

            {/* Hero Visual Showcase Column */}
            <div className="lg:col-span-6 order-1 lg:order-2 flex justify-center lg:justify-end">
              <motion.div
                style={{ y: photoY }}
                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full max-w-[460px] lg:max-w-[490px]"
              >
                {/* Delicate Seasonal Outer Arch Frame */}
                <div
                  style={{ borderColor: activeTheme.heroFrameBorder }}
                  className="absolute -inset-3 rounded-t-[240px] rounded-b-[20px] border pointer-events-none transition-colors duration-500"
                  aria-hidden="true"
                />
                {activeTheme.id === 'new_year' && (
                  <svg
                    viewBox="0 0 220 34"
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -top-5 left-1/2 -translate-x-1/2 w-36 h-7 z-20 drop-shadow-[0_3px_8px_rgba(255,255,255,0.5)]"
                  >
                    <path
                      d="M12 24 Q34 4 64 14 Q98 -2 132 13 Q166 2 208 24 Q190 29 170 22 Q144 32 114 21 Q82 32 54 22 Q32 29 12 24 Z"
                      fill="#FFFFFF"
                    />
                  </svg>
                )}

                {/* Primary Hero Floral Photo */}
                <div className="relative overflow-hidden rounded-t-[228px] rounded-b-[14px] bg-[#13322B] aspect-[4/5] shadow-[0_32px_70px_rgba(8,14,34,0.48)]">
                  <img
                    src={featuredProduct?.image ?? '/assets/bouquets/crimson-box.jpg'}
                    alt={
                      featuredProduct?.imageAlt ??
                      'صندوق عشتار المخملي - ورود حمراء طبيعية من تنسيق زهور بابونج'
                    }
                    className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                    referrerPolicy="no-referrer"
                  />
                  {/* Measured Bottom Contrast Scrim for Subtle Caption */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0E1736]/90 via-[#0E1736]/40 to-transparent px-6 pb-5 pt-16 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#DDD798]">تنسيق الشهر</p>
                      <p className="font-body text-base font-semibold text-[#F9F8F4]">
                        {featuredProduct?.name ?? 'صندوق عشتار المخملي'}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-[#DDD798] tabular-nums whitespace-nowrap">
                      {formatIQD(featuredProduct?.basePrice ?? 85000)}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Store Trust Strip Directly Below Hero Split */}
      <section
        id="delivery"
        aria-label="مزايا التوصيل والدفع"
        style={{ backgroundColor: activeTheme.surfaceBg, borderBottomColor: activeTheme.borderColor }}
        className="border-b transition-colors duration-500"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 lg:py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {TRUST_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start gap-3.5"
                >
                  <div
                    style={{
                      backgroundColor: activeTheme.trustIconBg,
                      color: activeTheme.trustIconColor,
                    }}
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors duration-500"
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <h2
                      style={{ color: activeTheme.inkPrimary }}
                      className="font-body text-sm font-semibold"
                    >
                      {item.title}
                    </h2>
                    <p
                      style={{ color: activeTheme.inkMuted }}
                      className="text-xs mt-1 leading-relaxed"
                    >
                      {item.subtitle}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
