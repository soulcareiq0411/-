import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import { getSeasonalTheme } from '../data/themes';
import type { SeasonalThemeId } from '../types/store';

interface AnnouncementBannerProps {
  visible: boolean;
  text: string;
  ctaLabel?: string;
  themeId?: SeasonalThemeId;
  onCtaClick: () => void;
  onDismiss: () => void;
}

export function AnnouncementBanner({
  visible,
  text,
  ctaLabel,
  themeId = 'default',
  onCtaClick,
  onDismiss,
}: AnnouncementBannerProps) {
  const theme = getSeasonalTheme(themeId);

  return (
    <AnimatePresence>
      {visible && text.trim().length > 0 && (
        <motion.div
          role="region"
          aria-label="إعلان وعروض المتجر"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          style={{
            backgroundColor: theme.bannerBg,
            color: theme.bannerText,
            borderBottomColor: theme.bannerBorder,
          }}
          className="fixed top-0 inset-x-0 z-50 h-9 border-b transition-colors duration-500"
        >
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-3">
            <div className="w-6 shrink-0 hidden sm:block" aria-hidden="true" />
            <div className="flex items-center justify-center gap-2.5 min-w-0 flex-1 text-xs sm:text-[13px] font-medium">
              <span className="truncate">{text}</span>
              {ctaLabel && ctaLabel.trim().length > 0 && (
                <button
                  type="button"
                  onClick={onCtaClick}
                  className="inline-flex items-center gap-1 font-bold underline underline-offset-2 whitespace-nowrap shrink-0 hover:opacity-80"
                >
                  <span>{ctaLabel}</span>
                  <ArrowLeft className="w-3 h-3 shrink-0" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="إغلاق شريط العروض"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full opacity-75 hover:opacity-100 hover:bg-black/10 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
