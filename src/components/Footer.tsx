import { Instagram, Lock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSeasonalTheme } from '../context/ThemeContext';
import { STORE_INFO } from '../data/products';
import type { StoreConfig } from '../types/store';
import { buildCustomInquiryUrl } from '../utils/cart';
import { SeasonalLink } from './SeasonalButton';

interface FooterProps {
  config: StoreConfig;
  onOpenAdmin: () => void;
}

export function Footer({ config, onOpenAdmin }: FooterProps) {
  const theme = useSeasonalTheme();

  return (
    <footer
      id="contact"
      style={{ backgroundColor: theme.footerBg, borderTopColor: theme.heroFrameBorder }}
      className="text-[#F9F8F4] border-t transition-colors duration-500"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <a href="#top" className="inline-block focus-visible:outline-[#DDD798]" aria-label={config.brandName}>
              <img
                src="/assets/bouquets/logo-baboonj-exact.png"
                alt="شعار زهور بابونج"
                className="h-24 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </a>
            <p className="text-sm text-[#CFD6EB]/85 leading-relaxed max-w-sm">
              {config.tagline}.. {STORE_INFO.serviceType}. توصيل يومي داخل بغداد
              ودفع متوفر عبر زين كاش وماستر كارد وعند الاستلام.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#DDD798]/30 text-xs font-medium text-[#DDD798] hover:bg-[#DDD798] hover:text-[#111936] transition-colors whitespace-nowrap"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span dir="ltr">{STORE_INFO.handle}</span>
              </a>
              <SeasonalLink
                href={buildCustomInquiryUrl(undefined, config.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                compact
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>واتساب مباشر</span>
              </SeasonalLink>
            </div>
          </div>

          {/* Location & Hours */}
          <div className="md:col-span-4 space-y-3 text-sm">
            <h3 className="font-body text-base font-semibold text-[#DDD798]">الموقع وساعات العمل</h3>
            <p className="flex items-start gap-2.5 text-[#E8ECF6]/85 leading-relaxed">
              <MapPin className="w-4 h-4 text-[#DDD798] mt-0.5 shrink-0" />
              <span>
                {STORE_INFO.city} — {config.address}
              </span>
            </p>
            <p className="flex items-center gap-2.5 text-[#E8ECF6]/85">
              <Phone className="w-4 h-4 text-[#DDD798] shrink-0" />
              <a
                href={`tel:+${config.whatsappNumber}`}
                dir="ltr"
                className="tabular-nums hover:text-[#DDD798] transition-colors"
              >
                {config.phoneDisplay}
              </a>
            </p>
            <p className="text-xs text-[#CFD6EB]/75 pt-1">{config.hours}</p>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-3 space-y-3 text-sm">
            <h3 className="font-body text-base font-semibold text-[#DDD798]">روابط سريعة</h3>
            <ul className="space-y-2 text-[#E8ECF6]/80">
              <li>
                <a href="#collection" className="hover:text-[#DDD798] transition-colors">
                  تنسيقات الزهور
                </a>
              </li>
              <li>
                <a href="#story" className="hover:text-[#DDD798] transition-colors">
                  حكاية بابونج
                </a>
              </li>
              <li>
                <a href="#delivery" className="hover:text-[#DDD798] transition-colors">
                  التوصيل والدفع
                </a>
              </li>
              <li>
                <a
                  href={buildCustomInquiryUrl('حجز وتنسيق لمناسبة', config.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#DDD798] transition-colors"
                >
                  حجز مناسبة أو طلب جملة
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#CFD6EB]/65">
          <p>© {new Date().getFullYear()} زهور {config.brandName} — بغداد. جميع الحقوق محفوظة.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>الدفع المتاح: نقداً عند الاستلام · زين كاش · ماستر كارد</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-[#DDD798]/85 hover:text-[#DDD798] transition-colors underline underline-offset-4"
            >
              <Lock className="w-3 h-3" />
              <span>لوحة صاحب المتجر</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
