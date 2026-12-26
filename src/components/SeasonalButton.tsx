import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, MouseEvent, ReactNode } from 'react';
import { useSeasonalTheme } from '../context/ThemeContext';
import { getSeasonalTheme, type SeasonalThemeDefinition } from '../data/themes';
import type { SeasonalThemeId } from '../types/store';

interface BurstParticle {
  id: number;
  x: string;
  dx: number;
  dy: number;
  size: number;
  rot: number;
  delay: number;
  color: string;
  shape: 'snow' | 'heart' | 'star' | 'petal' | 'confetti' | 'bat' | 'dot';
}

interface BurstGroup {
  id: number;
  particles: BurstParticle[];
}

function getBurstShapes(themeId: SeasonalThemeId): BurstParticle['shape'][] {
  switch (themeId) {
    case 'new_year':
      return ['snow', 'snow', 'snow', 'star'];
    case 'valentine':
      return ['heart', 'petal', 'heart', 'petal'];
    case 'ramadan':
      return ['star', 'dot', 'star', 'dot'];
    case 'eid':
      return ['star', 'confetti', 'star', 'dot'];
    case 'mothers_day':
      return ['petal', 'petal', 'dot', 'heart'];
    case 'iraqi_national':
      return ['star', 'confetti', 'star', 'confetti'];
    case 'graduation':
      return ['confetti', 'star', 'confetti', 'dot'];
    case 'halloween':
      return ['petal', 'bat', 'star', 'dot'];
    case 'birthday':
      return ['confetti', 'dot', 'star', 'confetti'];
    default:
      return ['dot'];
  }
}

function createBurstParticles(theme: SeasonalThemeDefinition, count: number): BurstParticle[] {
  const shapes = getBurstShapes(theme.id);
  return Array.from({ length: count }, (_, idx) => {
    const spread = idx / Math.max(1, count - 1);
    const xPct = 8 + spread * 84;
    const isFalling = theme.id === 'new_year' || theme.id === 'mothers_day';
    const dx = Math.round((spread - 0.5) * (isFalling ? 90 : 120) + ((idx * 19) % 21) - 10);
    const dy = isFalling
      ? 42 + ((idx * 17) % 44)
      : theme.id === 'valentine' || theme.id === 'ramadan'
        ? -(26 + ((idx * 13) % 34))
        : 28 + ((idx * 23) % 46) * (idx % 3 === 0 ? -1 : 1);
    return {
      id: idx,
      x: `${xPct.toFixed(1)}%`,
      dx,
      dy,
      size: theme.id === 'new_year' ? 5 + ((idx * 3) % 6) : 7 + ((idx * 5) % 6),
      rot: ((idx % 2 === 0 ? 1 : -1) * (80 + ((idx * 41) % 220))),
      delay: (idx % 5) * 28,
      color: theme.burstColors[idx % theme.burstColors.length],
      shape: shapes[idx % shapes.length],
    };
  });
}

function ParticleGlyph({ p }: { p: BurstParticle }) {
  if (p.shape === 'heart') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }
  if (p.shape === 'star') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
        <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" />
      </svg>
    );
  }
  if (p.shape === 'bat') {
    return (
      <svg viewBox="0 0 48 22" fill="currentColor" className="w-full h-full">
        <path d="M24 8L22 4L20 8C16 7 11 4 6 2C7 7 4 10 1 13C7 12 11 15 13 19C16 15 19 14 22 17L24 20L26 17C29 14 32 15 35 19C37 15 41 12 47 13C44 10 41 7 42 2C37 4 32 7 28 8L26 4L24 8Z" />
      </svg>
    );
  }
  if (p.shape === 'petal') {
    return (
      <span
        className="block w-full h-full"
        style={{
          backgroundColor: p.color,
          borderRadius: '80% 10% 80% 10%',
        }}
      />
    );
  }
  if (p.shape === 'confetti') {
    return (
      <span
        className="block rounded-[1px]"
        style={{
          width: '100%',
          height: '58%',
          backgroundColor: p.color,
        }}
      />
    );
  }
  return (
    <span
      className="block w-full h-full rounded-full"
      style={{
        backgroundColor: p.color,
        boxShadow:
          p.shape === 'snow'
            ? '0 0 7px rgba(255,255,255,0.95), 0 1px 2px rgba(14,34,40,0.22)'
            : `0 0 6px ${p.color}`,
      }}
    />
  );
}

/** Sculpted seasonal topper sitting right on top of buttons */
function ButtonTopper({
  themeId,
  shaking,
  compact,
}: {
  themeId: SeasonalThemeId;
  shaking: boolean;
  compact: boolean;
}) {
  if (themeId === 'default') return null;

  const shakeCls = shaking ? 'seasonal-cap-shake' : '';

  if (themeId === 'new_year') {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[7px] inset-x-1.5 z-20 ${
          compact ? 'h-[12px]' : 'h-[14px]'
        } ${shakeCls}`}
      >
        <svg
          viewBox="0 0 180 26"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible drop-shadow-[0_2px_3px_rgba(14,34,40,0.22)]"
        >
          {/* Soft cool underside shadow for clear contrast on both dark and light surfaces */}
          <path
            d="M4 15 Q16 2 34 9 Q54 0 76 9 Q98 1 120 8 Q144 0 164 9 Q174 11 176 15 Q168 18 158 14 Q146 21 136 15 Q118 18 102 14 Q86 24 78 14 Q62 18 46 14 Q34 22 25 14 Q14 19 4 15 Z"
            fill="#C7DEEC"
          />
          {/* Crisp bright top snowdrift */}
          <path
            d="M6 12 Q18 1 35 8 Q54 0 76 8 Q98 0 120 7 Q144 0 164 8 Q173 10 174 12 Q165 14 155 11 Q145 16 135 12 Q117 14 102 11 Q85 19 79 11 Q62 14 46 11 Q34 17 26 11 Q16 14 6 12 Z"
            fill="#FFFFFF"
            stroke="#B4CFDF"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
          {/* Subtle highlight glints */}
          <ellipse cx="48" cy="5.5" rx="9" ry="1.8" fill="#FFFFFF" fillOpacity="0.95" />
          <ellipse cx="118" cy="5" rx="11" ry="1.8" fill="#FFFFFF" fillOpacity="0.95" />
          {/* Tiny delicate icicles hanging off bottom edge */}
          <path d="M30 14 L32.2 21.5 L34.4 14 Z" fill="#DCF0FC" stroke="#B4CFDF" strokeWidth="0.6" strokeOpacity="0.6" />
          <path d="M138 14 L140.4 22.5 L142.8 14 Z" fill="#DCF0FC" stroke="#B4CFDF" strokeWidth="0.6" strokeOpacity="0.6" />
        </svg>
      </span>
    );
  }

  if (themeId === 'valentine') {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[8px] right-3 z-20 flex items-center gap-0.5 ${shakeCls}`}
      >
        <svg
          viewBox="0 0 24 24"
          className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#F98499] -rotate-12 drop-shadow-[0_2px_4px_rgba(142,21,43,0.45)]`}
          fill="currentColor"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} text-[#FFF0F3] rotate-12 -mt-2 drop-shadow-[0_2px_3px_rgba(142,21,43,0.35)]`}
          fill="currentColor"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </span>
    );
  }

  if (themeId === 'ramadan') {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[9px] inset-x-3 z-20 flex items-center justify-between ${shakeCls}`}
      >
        <svg
          viewBox="0 0 24 24"
          className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#FFF1B2] drop-shadow-[0_0_6px_rgba(240,203,107,0.9)]`}
          fill="currentColor"
        >
          <path d="M16 4C11 5.2 7.5 9.7 7.5 14.8C7.5 17 8.2 19 9.3 20.6C5.6 19.3 3 15.7 3 11.6C3 6.3 7.3 2 12.6 2C13.8 2 15 2.2 16 2.7V4Z" />
          <path d="M18 7.5L18.9 9.8L21.2 10L19.4 11.5L20 13.8L18 12.5L16 13.8L16.6 11.5L14.8 10L17.1 9.8L18 7.5Z" />
        </svg>
        <span className="h-[2px] flex-1 mx-1.5 rounded-full bg-gradient-to-l from-[#F7DF90]/90 via-[#FFF6CC] to-[#F7DF90]/40" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#FFF6CC] shadow-[0_0_6px_#F0CB6B]" />
      </span>
    );
  }

  if (themeId === 'eid') {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[7px] inset-x-4 z-20 flex items-center justify-center gap-1.5 ${shakeCls}`}
      >
        <span className="h-[1.5px] flex-1 bg-gradient-to-l from-[#FFF6CE] to-transparent" />
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#FFF6CE] drop-shadow-[0_0_6px_rgba(240,223,147,0.9)]" fill="currentColor">
          <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" />
        </svg>
        <span className="h-[1.5px] flex-1 bg-gradient-to-r from-[#FFF6CE] to-transparent" />
      </span>
    );
  }

  if (themeId === 'mothers_day') {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[7px] right-3 z-20 flex items-center gap-0.5 ${shakeCls}`}
      >
        {[0, 1, 2].map((i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className={`${i === 1 ? 'w-3.5 h-3.5 -mt-1' : 'w-2.5 h-2.5'} drop-shadow-[0_1px_3px_rgba(100,49,91,0.3)]`}
            fill={i === 1 ? '#FFF5F8' : '#F4A9C2'}
          >
            <circle cx="12" cy="7" r="4" />
            <circle cx="17" cy="12" r="4" />
            <circle cx="12" cy="17" r="4" />
            <circle cx="7" cy="12" r="4" />
            <circle cx="12" cy="12" r="3" fill="#F2CF7E" />
          </svg>
        ))}
      </span>
    );
  }

  if (themeId === 'iraqi_national') {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[3px] inset-x-4 z-20 h-[4px] rounded-full overflow-hidden flex shadow-[0_2px_6px_rgba(0,0,0,0.28)] ${shakeCls}`}
      >
        <span className="flex-1 bg-[#CE1126]" />
        <span className="flex-1 bg-[#FFFFFF]" />
        <span className="flex-1 bg-[#007A3D]" />
        <span className="flex-1 bg-[#111827]" />
      </span>
    );
  }

  if (themeId === 'graduation') {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[6px] left-3 z-20 flex flex-col items-center seasonal-tassel-swing origin-top ${shakeCls}`}
      >
        <span className="w-2 h-2 rounded-full bg-[#F2E194] border border-[#9E7C22] shadow-sm" />
        <span className="w-[2px] h-4 bg-[#D4B95E]" />
        <span className="w-2.5 h-2 rounded-b-sm bg-[#F2E194]" />
      </span>
    );
  }

  if (themeId === 'halloween') {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-[4px] inset-x-2 z-20 flex items-start justify-between ${shakeCls}`}
      >
        <svg viewBox="0 0 32 24" className="w-6 h-5 text-[#FFE1BF]/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M0 0L24 14M0 0L10 22M0 0L30 4" />
          <path d="M8 5Q6 11 4 14M16 9Q13 15 9 18" strokeOpacity="0.7" />
        </svg>
        <span className="h-[2.5px] flex-1 mx-1 rounded-full bg-gradient-to-l from-[#F97316] via-[#FDE68A] to-[#F97316] opacity-90 shadow-[0_0_8px_#F58C35]" />
        <svg viewBox="0 0 32 24" className="w-5 h-4 text-[#1C0F24] -mt-1.5 drop-shadow-[0_0_4px_rgba(245,140,53,0.75)]" fill="currentColor">
          <path d="M16 9L14.5 5L13 9C10 8 7 5 3 3C4 7 2 10 0 13C4 12 7 15 9 19C11 15 13 14 15 17L16 20L17 17C19 14 21 15 23 19C25 15 28 12 32 13C30 10 28 7 29 3C25 5 22 8 19 9L17.5 5L16 9Z" />
        </svg>
      </span>
    );
  }

  // Birthday
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none select-none absolute -top-[6px] inset-x-3 z-20 flex items-center justify-around ${shakeCls}`}
    >
      {['#F4E093', '#F7A8BA', '#A9BCEB', '#FFFFFF', '#F7A8BA'].map((color, idx) => (
        <span
          key={idx}
          className={`${idx % 2 === 0 ? 'w-2 h-2' : 'w-1.5 h-1.5'} rounded-full shadow-sm`}
          style={{
            backgroundColor: color,
            transform: idx % 2 === 0 ? 'translateY(-1px)' : 'translateY(1px)',
          }}
        />
      ))}
    </span>
  );
}

function BurstLayer({ bursts }: { bursts: BurstGroup[] }) {
  if (bursts.length === 0) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-visible z-30">
      {bursts.map((group) =>
        group.particles.map((p) => (
          <span
            key={`${group.id}-${p.id}`}
            className="seasonal-burst-particle absolute top-0"
            style={
              {
                left: p.x,
                width: p.size,
                height: p.shape === 'bat' ? p.size * 0.55 : p.size,
                color: p.color,
                animationDelay: `${p.delay}ms`,
                ['--burst-dx' as string]: `${p.dx}px`,
                ['--burst-dy' as string]: `${p.dy}px`,
                ['--burst-rot' as string]: `${p.rot}deg`,
              } as CSSProperties
            }
          >
            <ParticleGlyph p={p} />
          </span>
        ))
      )}
    </span>
  );
}

function useSeasonalBurst(theme: SeasonalThemeDefinition, compact: boolean) {
  const [bursts, setBursts] = useState<BurstGroup[]>([]);
  const [shaking, setShaking] = useState(false);
  const counterRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  const trigger = useCallback(() => {
    if (theme.id === 'default') return;
    counterRef.current += 1;
    const burstId = counterRef.current;
    const count = compact ? 10 : 14;
    setBursts((prev) => [...prev.slice(-2), { id: burstId, particles: createBurstParticles(theme, count) }]);
    setShaking(true);

    const shakeTimer = window.setTimeout(() => setShaking(false), 380);
    const cleanTimer = window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 950);
    timersRef.current.push(shakeTimer, cleanTimer);
  }, [theme, compact]);

  return { bursts, shaking, trigger };
}

interface SeasonalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'quick';
  compact?: boolean;
  /** Override active context theme (used in Admin preview cards) */
  forceThemeId?: SeasonalThemeId;
  children: ReactNode;
}

export function SeasonalButton({
  variant = 'primary',
  compact = false,
  forceThemeId,
  className = '',
  style,
  onClick,
  children,
  ...rest
}: SeasonalButtonProps) {
  const ctxTheme = useSeasonalTheme();
  const theme = forceThemeId ? getSeasonalTheme(forceThemeId) : ctxTheme;
  const { bursts, shaking, trigger } = useSeasonalBurst(theme, compact);

  const variantStyle: CSSProperties =
    variant === 'primary'
      ? {
          background: theme.buttonBg,
          color: theme.buttonText,
          boxShadow: theme.buttonShadow,
        }
      : variant === 'secondary'
        ? {
            borderColor: theme.buttonSecondaryBorder,
            color: theme.buttonSecondaryText,
          }
        : {
            backgroundColor: theme.quickBtnBg,
            color: theme.quickBtnText,
            borderColor: theme.quickBtnBorder,
            borderWidth: 1,
            borderStyle: 'solid',
            boxShadow: '0 8px 22px rgba(14, 23, 54, 0.22)',
          };

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    trigger();
    onClick?.(e);
  };

  const hasPositionClass = /\b(absolute|fixed|sticky)\b/.test(className);

  return (
    <button
      {...rest}
      onClick={handleClick}
      style={{ ...variantStyle, ...style }}
      className={`${hasPositionClass ? '' : 'relative '}overflow-visible transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] active:translate-y-0 ${
        variant === 'primary' && theme.id !== 'default' ? 'seasonal-btn-sheen' : ''
      } ${className}`}
    >
      <ButtonTopper themeId={theme.id} shaking={shaking} compact={compact} />
      <BurstLayer bursts={bursts} />
      {variant === 'primary' && theme.id !== 'default' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <span className="seasonal-sheen-bar" />
        </span>
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}

interface SeasonalLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'primary' | 'secondary';
  compact?: boolean;
  forceThemeId?: SeasonalThemeId;
  children: ReactNode;
}

export function SeasonalLink({
  variant = 'primary',
  compact = false,
  forceThemeId,
  className = '',
  style,
  onClick,
  children,
  ...rest
}: SeasonalLinkProps) {
  const ctxTheme = useSeasonalTheme();
  const theme = forceThemeId ? getSeasonalTheme(forceThemeId) : ctxTheme;
  const { bursts, shaking, trigger } = useSeasonalBurst(theme, compact);

  const variantStyle: CSSProperties =
    variant === 'primary'
      ? {
          background: theme.buttonBg,
          color: theme.buttonText,
          boxShadow: theme.buttonShadow,
        }
      : {
          borderColor: theme.buttonSecondaryBorder,
          color: theme.buttonSecondaryText,
        };

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    trigger();
    onClick?.(e);
  };

  const hasPositionClass = /\b(absolute|fixed|sticky)\b/.test(className);

  return (
    <a
      {...rest}
      onClick={handleClick}
      style={{ ...variantStyle, ...style }}
      className={`${hasPositionClass ? '' : 'relative '}overflow-visible transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97] active:translate-y-0 ${className}`}
    >
      <ButtonTopper themeId={theme.id} shaking={shaking} compact={compact} />
      <BurstLayer bursts={bursts} />
      {variant === 'primary' && theme.id !== 'default' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <span className="seasonal-sheen-bar" />
        </span>
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </a>
  );
}
