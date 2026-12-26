import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSeasonalTheme } from '../context/ThemeContext';
import { SeasonalButton } from './SeasonalButton';

interface HeaderProps {
  cartCount: number;
  hasAnnouncement?: boolean;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#collection', label: 'التنسيقات' },
  { href: '#story', label: 'حكايتنا' },
  { href: '#delivery', label: 'التوصيل والدفع' },
  { href: '#contact', label: 'تواصل معنا' },
];

export function Header({ cartCount, hasAnnouncement = false, onOpenCart }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useSeasonalTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        style={
          scrolled
            ? {
                backgroundColor: theme.headerBg,
                borderBottomColor: theme.heroFrameBorder,
              }
            : undefined
        }
        className={`fixed inset-x-0 z-40 transition-all duration-300 ${
          hasAnnouncement ? 'top-9' : 'top-0'
        } ${
          scrolled
            ? 'backdrop-blur-md border-b py-3 shadow-[0_8px_30px_rgba(14,23,54,0.22)]'
            : 'bg-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Exact Official Brand Logo & Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-[#DDD798]"
            aria-label="بابونج - الرئيسية"
          >
            <img
              src="/assets/bouquets/rosette-baboonj-exact.png"
              alt=""
              aria-hidden="true"
              className="w-8 h-8 object-contain transition-transform duration-500 group-hover:rotate-45 shrink-0"
              referrerPolicy="no-referrer"
            />
            <img
              src="/assets/bouquets/wordmark-baboonj.png"
              alt="بابونج"
              className="h-7 w-auto object-contain shrink-0"
              referrerPolicy="no-referrer"
            />
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#F9F8F4]/90"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-white after:content-[''] after:absolute after:bottom-0 after:right-0 after:h-px after:w-0 after:bg-current after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-[#DDD798]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action (Shopping Bag) + Mobile toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <SeasonalButton
              type="button"
              compact
              onClick={onOpenCart}
              aria-label={`فتح سلة الطلبات (${cartCount} منتج)`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-[#DDD798]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>السلة</span>
              <AnimatePresence mode="popLayout">
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                    className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-black/25 text-white text-xs font-bold tabular-nums"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </SeasonalButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/30 text-[#F9F8F4] hover:bg-white/10 transition-colors shrink-0"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{ backgroundColor: theme.headerBg, borderBottomColor: theme.heroFrameBorder }}
            className={`fixed inset-x-0 z-30 md:hidden backdrop-blur-xl border-b shadow-2xl ${
              hasAnnouncement ? 'top-[104px]' : 'top-[68px]'
            }`}
          >
            <nav
              aria-label="قائمة الهاتف"
              className="flex flex-col px-6 py-5 divide-y divide-white/10"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3.5 text-base font-medium text-[#F9F8F4] hover:text-[#DDD798] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
