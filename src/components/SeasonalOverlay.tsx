import type { CSSProperties } from 'react';
import type { SeasonalThemeId } from '../types/store';

interface SeasonalOverlayProps {
  theme: SeasonalThemeId;
  /** Render compactly inside admin preview cards */
  preview?: boolean;
}

interface ParticleSpec {
  id: number;
  left: string;
  size: number;
  delay: string;
  duration: string;
  opacity: number;
  drift: number;
  rotate: number;
}

// Deterministic pseudo-random table so particles never jump across React renders
const PARTICLES: ParticleSpec[] = Array.from({ length: 24 }, (_, idx) => {
  const seed = (idx * 37 + 13) % 100;
  const seed2 = (idx * 53 + 7) % 100;
  return {
    id: idx,
    left: `${(idx * 4.3 + (seed % 7)) % 98}%`,
    size: 8 + (seed % 14),
    delay: `-${(seed2 * 0.14).toFixed(2)}s`,
    duration: `${8 + (seed % 9)}s`,
    opacity: 0.35 + ((seed2 % 50) / 100),
    drift: ((idx % 2 === 0 ? 1 : -1) * (16 + (seed % 28))),
    rotate: (idx % 2 === 0 ? 1 : -1) * (120 + (seed2 % 180)),
  };
});

function particleStyle(p: ParticleSpec, extra?: CSSProperties): CSSProperties {
  return {
    left: p.left,
    width: p.size,
    height: p.size,
    opacity: p.opacity,
    animationDelay: p.delay,
    animationDuration: p.duration,
    ['--seasonal-drift' as string]: `${p.drift}px`,
    ['--seasonal-rot' as string]: `${p.rotate}deg`,
    ...extra,
  };
}

function PineTreeSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 156" fill="none" className={className} aria-hidden="true">
      <path d="M60 12L62.8 20L71 20.5L64.5 25.7L66.7 33.8L60 29L53.3 33.8L55.5 25.7L49 20.5L57.2 20L60 12Z" fill="#E9DC94" />
      <path d="M60 30L32 68H47L26 102H43L18 134H102L77 102H94L73 68H88L60 30Z" fill="#174D40" fillOpacity="0.9" stroke="#DDD798" strokeWidth="1.2" strokeOpacity="0.65" />
      <rect x="52" y="134" width="16" height="16" rx="2" fill="#5A3A28" />
      <circle cx="52" cy="64" r="3.4" fill="#DDD798" />
      <circle cx="70" cy="82" r="3.6" fill="#D94B57" />
      <circle cx="44" cy="96" r="3.2" fill="#F5F3E8" />
      <circle cx="62" cy="112" r="3.8" fill="#DDD798" />
      <circle cx="38" cy="124" r="3.2" fill="#D94B57" />
      <circle cx="80" cy="122" r="3.4" fill="#DDD798" />
      <path d="M40 72Q60 80 78 72M31 105Q60 118 89 105" stroke="#DDD798" strokeWidth="1.1" strokeOpacity="0.6" strokeDasharray="3 3" />
    </svg>
  );
}

function FanousLanternSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 116" fill="none" className={className} aria-hidden="true">
      <line x1="32" y1="0" x2="32" y2="22" stroke="#EBC870" strokeWidth="1.6" />
      <circle cx="32" cy="24" r="4" stroke="#EBC870" strokeWidth="1.6" />
      <path d="M22 36L32 28L42 36H22Z" fill="#162354" stroke="#EBC870" strokeWidth="1.6" />
      <path d="M18 36H46L42 74H22L18 36Z" fill="url(#lanternGlow)" stroke="#EBC870" strokeWidth="1.6" />
      <path d="M24 44V68M32 39V72M40 44V68" stroke="#EBC870" strokeWidth="1.1" strokeOpacity="0.7" />
      <path d="M19 74H45L39 84H25L19 74Z" fill="#162354" stroke="#EBC870" strokeWidth="1.6" />
      <path d="M28 84L32 94L36 84" stroke="#EBC870" strokeWidth="1.4" />
      <defs>
        <radialGradient id="lanternGlow" cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor="#FFF5C4" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#EBC870" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#22367B" stopOpacity="0.4" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function CrescentSvg({ className, color = '#EBC870' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M44 12C30 14 20 26 20 40C20 46 22 52 25 56C14 52 7 41 7 29C7 14 20 2 35 2C38.2 2 41.2 2.6 44 3.6C44.5 7 44.3 9.7 44 12Z"
        fill={color}
      />
      <path
        d="M49 20L51 25.5L56.5 26L52.2 29.6L53.6 35L49 32L44.4 35L45.8 29.6L41.5 26L47 25.5L49 20Z"
        fill={color}
      />
    </svg>
  );
}

function BatSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 28" fill="currentColor" className={className} aria-hidden="true">
      <path d="M32 10L29 5L27 10C21 8 15 4 8 2C9 8 6 12 2 16C9 15 14 18 17 24C21 19 25 18 29 22L32 25L35 22C39 18 43 19 47 24C50 18 55 15 62 16C58 12 55 8 56 2C49 4 43 8 37 10L35 5L32 10Z" />
    </svg>
  );
}

function GradCapSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 34" fill="none" className={className} aria-hidden="true">
      <path d="M24 3L4 12L24 21L44 12L24 3Z" fill="currentColor" />
      <path d="M12 16V24C12 27 17.5 30 24 30C30.5 30 36 27 36 24V16L24 21.5L12 16Z" fill="currentColor" fillOpacity="0.82" />
      <path d="M41 13V24" stroke="#E9DC94" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="41" cy="25" r="2.2" fill="#E9DC94" />
    </svg>
  );
}

function BalloonSvg({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 40 70" fill="none" className={className} aria-hidden="true">
      <ellipse cx="20" cy="20" rx="14" ry="17" fill={color} fillOpacity="0.85" />
      <ellipse cx="15" cy="14" rx="3" ry="6" fill="white" fillOpacity="0.32" transform="rotate(-18 15 14)" />
      <path d="M18 37L22 37L20 40L18 37Z" fill={color} />
      <path d="M20 40C17 48 23 54 19 66" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
    </svg>
  );
}

function HeartSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function Star8Svg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16 1L19.8 12.2L31 16L19.8 19.8L16 31L12.2 19.8L1 16L12.2 12.2L16 1Z" />
    </svg>
  );
}

/**
 * Luxury GPU-accelerated seasonal ambient overlay & hero ornaments.
 * Strictly pointer-events-none so browsing, clicking, and scrolling are effortless.
 */
export function SeasonalOverlay({ theme, preview = false }: SeasonalOverlayProps) {
  if (theme === 'default') return null;

  const list = preview ? PARTICLES.slice(0, 8) : PARTICLES;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[5]"
    >
      {/* NEW YEAR: Snowflakes + pine garland + glowing festive tree */}
      {theme === 'new_year' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#174D40] via-[#DDD798] to-[#174D40] opacity-85" />
          {!preview && (
            <>
              <div className="hidden sm:block absolute bottom-0 right-4 lg:right-8 w-24 lg:w-32 opacity-90 seasonal-sway-gentle">
                <PineTreeSvg className="w-full h-auto drop-shadow-[0_12px_24px_rgba(221,215,152,0.22)]" />
              </div>
              <div className="absolute top-12 inset-x-0 flex justify-around px-6 opacity-80">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full seasonal-twinkle"
                    style={{
                      backgroundColor: i % 3 === 0 ? '#DDD798' : i % 3 === 1 ? '#FFFFFF' : '#E05A66',
                      animationDelay: `${i * 0.25}s`,
                      boxShadow: '0 0 10px rgba(221,215,152,0.85)',
                    }}
                  />
                ))}
              </div>
            </>
          )}
          {list.map((p) => (
            <span
              key={p.id}
              style={particleStyle(p, {
                width: Math.max(4, p.size * 0.48),
                height: Math.max(4, p.size * 0.48),
                backgroundColor: p.id % 4 === 0 ? '#F5EFC2' : '#FFFFFF',
                boxShadow: '0 0 8px rgba(255,255,255,0.75)',
              })}
              className="seasonal-fall absolute -top-6 rounded-full"
            />
          ))}
        </>
      )}

      {/* VALENTINE: Soft crimson rose petals & delicate floating hearts */}
      {theme === 'valentine' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#7C1520] via-[#F2B5BE] to-[#7C1520] opacity-80" />
          {list.map((p) =>
            p.id % 3 === 0 ? (
              <span
                key={p.id}
                style={particleStyle(p, { color: p.id % 2 === 0 ? '#E85A71' : '#FCD5DC' })}
                className="seasonal-float-up absolute -bottom-8"
              >
                <HeartSvg className="w-full h-full drop-shadow-[0_4px_12px_rgba(232,90,113,0.45)]" />
              </span>
            ) : (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(7, p.size * 0.65),
                  height: Math.max(10, p.size * 0.9),
                  borderRadius: '75% 15% 75% 15%',
                  background:
                    p.id % 2 === 0
                      ? 'linear-gradient(135deg, #D9384D 0%, #7C1520 100%)'
                      : 'linear-gradient(135deg, #F8B4BF 0%, #C43E52 100%)',
                })}
                className="seasonal-fall absolute -top-8"
              />
            )
          )}
        </>
      )}

      {/* RAMADAN: Hanging swaying gold lanterns + glowing crescent + twinkling stars */}
      {theme === 'ramadan' && (
        <>
          {!preview && (
            <>
              <div className="absolute top-10 right-6 sm:right-14 w-12 sm:w-16 seasonal-swing origin-top">
                <FanousLanternSvg className="w-full h-auto drop-shadow-[0_8px_22px_rgba(235,200,112,0.45)]" />
              </div>
              <div className="absolute top-12 left-6 sm:left-16 w-10 sm:w-12 seasonal-swing origin-top" style={{ animationDelay: '-1.4s' }}>
                <FanousLanternSvg className="w-full h-auto drop-shadow-[0_8px_18px_rgba(235,200,112,0.4)]" />
              </div>
              <div className="hidden md:block absolute top-24 left-44 w-14 opacity-85 seasonal-sway-gentle">
                <CrescentSvg className="w-full h-full drop-shadow-[0_0_24px_rgba(235,200,112,0.55)]" />
              </div>
            </>
          )}
          {list.map((p) => (
            <span
              key={p.id}
              style={{
                left: p.left,
                top: `${8 + ((p.id * 19) % 72)}%`,
                width: Math.max(6, p.size * 0.55),
                height: Math.max(6, p.size * 0.55),
                color: '#F5E199',
                animationDelay: p.delay,
              }}
              className="seasonal-twinkle absolute"
            >
              <Star8Svg className="w-full h-full drop-shadow-[0_0_8px_rgba(235,200,112,0.7)]" />
            </span>
          ))}
        </>
      )}

      {/* EID: Golden crescents & radiant 8-point geometric stars */}
      {theme === 'eid' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-transparent via-[#EAD98F] to-transparent opacity-90" />
          {!preview && (
            <div className="hidden sm:block absolute top-16 left-10 w-16 opacity-85 seasonal-sway-gentle">
              <CrescentSvg color="#EAD98F" className="w-full h-full drop-shadow-[0_0_24px_rgba(234,217,143,0.5)]" />
            </div>
          )}
          {list.map((p) => (
            <span
              key={p.id}
              style={particleStyle(p, {
                color: p.id % 3 === 0 ? '#FFF6CE' : '#EAD98F',
                width: Math.max(8, p.size * 0.72),
                height: Math.max(8, p.size * 0.72),
              })}
              className="seasonal-fall absolute -top-8"
            >
              <Star8Svg className="w-full h-full drop-shadow-[0_0_10px_rgba(234,217,143,0.65)]" />
            </span>
          ))}
        </>
      )}

      {/* MOTHER'S DAY: Soft pink & ivory blossoms drifting peacefully */}
      {theme === 'mothers_day' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-transparent via-[#F6DCE2] to-transparent opacity-80" />
          {list.map((p) => (
            <span
              key={p.id}
              style={particleStyle(p, {
                width: Math.max(8, p.size * 0.68),
                height: Math.max(10, p.size * 0.85),
                borderRadius: '80% 10% 80% 10%',
                background:
                  p.id % 3 === 0
                    ? 'linear-gradient(135deg, #FFF5F7 0%, #F2B2C4 100%)'
                    : 'linear-gradient(135deg, #FCE7EC 0%, #E08AA4 100%)',
              })}
              className="seasonal-fall absolute -top-8"
            />
          ))}
        </>
      )}

      {/* IRAQI NATIONAL DAY: Crisp tricolor silk accent ribbon & emerald/gold stars */}
      {theme === 'iraqi_national' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1.5 flex">
            <span className="flex-1 bg-[#CE1126]" />
            <span className="flex-1 bg-[#F9F8F4]" />
            <span className="flex-1 bg-[#007A3D]" />
            <span className="flex-1 bg-[#111827]" />
          </div>
          {list.map((p) => {
            const colors = ['#CE1126', '#FFFFFF', '#009E4E', '#DDD798'];
            const c = colors[p.id % colors.length];
            return (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(7, p.size * 0.55),
                  height: p.id % 2 === 0 ? Math.max(7, p.size * 0.55) : Math.max(12, p.size * 0.9),
                  color: c,
                  backgroundColor: p.id % 2 === 0 ? 'transparent' : c,
                  borderRadius: p.id % 2 === 0 ? 0 : '2px',
                })}
                className="seasonal-fall absolute -top-8"
              >
                {p.id % 2 === 0 && <Star8Svg className="w-full h-full" />}
              </span>
            );
          })}
        </>
      )}

      {/* GRADUATION: Floating gold/ivory confetti & royal mortarboard caps */}
      {theme === 'graduation' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#111936] via-[#E9DC94] to-[#111936]" />
          {list.map((p) =>
            p.id % 5 === 0 ? (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(18, p.size * 1.4),
                  height: Math.max(14, p.size * 1.05),
                  color: '#E9DC94',
                })}
                className="seasonal-fall absolute -top-10"
              >
                <GradCapSvg className="w-full h-full drop-shadow-[0_6px_12px_rgba(233,220,148,0.4)]" />
              </span>
            ) : (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(5, p.size * 0.35),
                  height: Math.max(11, p.size * 0.8),
                  borderRadius: '2px',
                  backgroundColor: p.id % 2 === 0 ? '#E9DC94' : '#F9F8F4',
                })}
                className="seasonal-fall absolute -top-8"
              />
            )
          )}
        </>
      )}

      {/* HALLOWEEN: Tasteful autumn/amber moonlit glow, gliding bats & falling leaves */}
      {theme === 'halloween' && (
        <>
          {!preview && (
            <div
              className="hidden sm:block absolute top-16 left-10 w-20 h-20 rounded-full opacity-25"
              style={{
                background: 'radial-gradient(circle, #FDE68A 0%, #F58C35 65%, transparent 100%)',
                boxShadow: '0 0 60px rgba(245,140,53,0.45)',
              }}
            />
          )}
          {list.map((p) =>
            p.id % 4 === 0 ? (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(22, p.size * 1.7),
                  height: Math.max(12, p.size * 0.8),
                  color: p.id % 2 === 0 ? '#0F0914' : '#F58C35',
                  top: `${10 + ((p.id * 17) % 58)}%`,
                })}
                className="seasonal-bat-glide absolute"
              >
                <BatSvg className="w-full h-full opacity-80" />
              </span>
            ) : (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(7, p.size * 0.6),
                  height: Math.max(10, p.size * 0.85),
                  borderRadius: '80% 10% 80% 10%',
                  background:
                    p.id % 2 === 0
                      ? 'linear-gradient(135deg, #F58C35 0%, #B44517 100%)'
                      : 'linear-gradient(135deg, #FCD39D 0%, #D97706 100%)',
                })}
                className="seasonal-fall absolute -top-8"
              />
            )
          )}
        </>
      )}

      {/* BIRTHDAY: Sleek rising balloons on edges & champagne sparkle confetti */}
      {theme === 'birthday' && (
        <>
          {!preview && (
            <>
              <div className="hidden sm:block absolute bottom-4 right-5 w-10 seasonal-sway-gentle">
                <BalloonSvg color="#EEDB92" className="w-full h-auto" />
              </div>
              <div className="hidden sm:block absolute bottom-8 left-6 w-9 seasonal-sway-gentle" style={{ animationDelay: '-1.8s' }}>
                <BalloonSvg color="#F4BAC8" className="w-full h-auto" />
              </div>
            </>
          )}
          {list.map((p) => {
            const colors = ['#EEDB92', '#F7C6D0', '#FFFFFF', '#A9BCEB'];
            return (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(5, p.size * 0.42),
                  height: Math.max(5, p.size * 0.42),
                  borderRadius: p.id % 2 === 0 ? '999px' : '2px',
                  backgroundColor: colors[p.id % colors.length],
                })}
                className="seasonal-fall absolute -top-8"
              />
            );
          })}
        </>
      )}
    </div>
  );
}
