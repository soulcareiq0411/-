import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useSeasonalTheme } from '../context/ThemeContext';
import type { StoreConfig } from '../types/store';
import { buildCustomInquiryUrl } from '../utils/cart';
import { IshtarGateArt } from './BrandMarks';
import { SeasonalLink } from './SeasonalButton';
import { SeasonalOverlay } from './SeasonalOverlay';

interface HeritageSectionProps {
  config: StoreConfig;
}

export function HeritageSection({ config }: HeritageSectionProps) {
  const theme = useSeasonalTheme();

  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      style={{ backgroundImage: theme.storyBgCss }}
      className="relative bg-[#162354] text-[#F9F8F4] overflow-hidden py-20 lg:py-28 transition-[background-image] duration-700"
    >
      <SeasonalOverlay theme={theme.id} variant="story" />

      {/* Subtle Ishtar Gate Architectural Line Art on Right */}
      <div className="pointer-events-none select-none absolute bottom-0 -right-24 w-[380px] lg:w-[460px] opacity-80">
        <IshtarGateArt strokeColor="rgba(221, 215, 152, 0.08)" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Editorial Story & Real Thank-You Card Tribute */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <div className="flex items-center gap-3">
              <img
                src="/assets/bouquets/rosette-baboonj-exact.png"
                alt=""
                aria-hidden="true"
                className="w-9 h-9 object-contain shrink-0"
                referrerPolicy="no-referrer"
              />
              <span style={{ color: theme.accent }} className="text-sm font-medium">
                {config.poeticLine}
              </span>
            </div>

            <h2
              id="story-heading"
              style={{ color: theme.accent }}
              className="font-display text-3xl sm:text-5xl font-semibold leading-[1.2]"
            >
              إليك زهوراً تروي حكايتك
            </h2>

            <p className="text-base sm:text-lg leading-[1.9] text-[#E8ECF6]/90 max-w-xl">
              كما في بابونج، حيث لكل زهرة قصة، نرجو أن تحمل لك كل باقة فرحاً يليق بك،
              وجمالاً يزهر في أيامك. نختار أزهارنا بعناية فائقة لتصل نضرةً كما لو قُطفت
              للتو من بستانها، مزينةً بشريطتنا الذهبية وتوقيعنا الخاص.
            </p>

            {/* Editorial Services Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-white/15">
              <div>
                <h3 style={{ color: theme.accent }} className="font-body text-base font-semibold">
                  طلبات المفرد والإهداء
                </h3>
                <p className="mt-1.5 text-sm text-[#CFD6EB]/85 leading-relaxed">
                  باقات يومية، أعياد ميلاد، تخرج، وخطوبة مع إمكانية إضافة بطاقة باسم المستلم.
                </p>
              </div>
              <div>
                <h3 style={{ color: theme.accent }} className="font-body text-base font-semibold">
                  الجملة وتنسيق المناسبات
                </h3>
                <p className="mt-1.5 text-sm text-[#CFD6EB]/85 leading-relaxed">
                  تجهيز الأعراس، الافتتاحيات، الفنادق والمقاهي في بغداد بتوريد أزهار طبيعية منتظم.
                </p>
              </div>
            </div>

            <div className="pt-5">
              <SeasonalLink
                href={buildCustomInquiryUrl(
                  'تنسيق خاص أو طلب جملة ومناسبات',
                  config.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-[15px] font-semibold whitespace-nowrap focus-visible:outline-[#DDD798]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>اطلب تنسيقاً خاصاً عبر واتساب</span>
              </SeasonalLink>
            </div>
          </motion.div>

          {/* Real Signature Basket Image (features authentic Baboonj ribbon & card) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex"
          >
            <div
              style={{ borderColor: theme.heroFrameBorder }}
              className="relative w-full overflow-hidden rounded-2xl border bg-[#F1EFE8] aspect-[4/5] lg:aspect-auto lg:min-h-[540px] shadow-[0_28px_60px_rgba(8,14,34,0.4)] transition-colors duration-500"
            >
              <img
                src="/assets/bouquets/heritage-basket.jpg"
                alt="سلة بابونج بالورود الطبيعية مع شريطة المتجر الذهبية وبطاقة الشعار الرسمية"
                className="w-full h-full object-cover object-center"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0E1736]/88 via-[#0E1736]/35 to-transparent p-6 pt-16">
                <p style={{ color: theme.accent }} className="font-body text-lg font-semibold">
                  شكراً لاختيارك بابونج
                </p>
                <p className="text-xs text-[#E8ECF6]/85 mt-1">
                  شريطة بابونج السوداء المطرزة بالذهب مع بطاقة الإهداء الرسمية في كل طلب
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
