import type { CSSProperties } from 'react';
import type { SeasonalThemeId } from '../types/store';

interface SeasonalOverlayProps {
  theme: SeasonalThemeId;
  /** Render compactly inside admin preview cards or subtly inside story section */
  preview?: boolean;
  variant?: 'hero' | 'story' | 'preview';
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

const PARTICLES: ParticleSpec[] = Array.from({ length: 30 }, (_, idx) => {
  const seed = (idx * 37 + 13) % 100;
  const seed2 = (idx * 53 + 7) % 100;
  return {
    id: idx,
    left: `${(idx * 3.45 + (seed % 6)) % 98}%`,
    size: 7 + (seed % 15),
    delay: `-${(seed2 * 0.13).toFixed(2)}s`,
    duration: `${7 + (seed % 10)}s`,
    opacity: 0.32 + ((seed2 % 58) / 100),
    drift: (idx % 2 === 0 ? 1 : -1) * (16 + (seed % 32)),
    rotate: (idx % 2 === 0 ? 1 : -1) * (110 + (seed2 % 200)),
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

function FestiveGarlandSvg({ className }: { className?: string }) {
  const bulbs = [
    { x: 60, y: 26, c: '#FFF2A6' },
    { x: 140, y: 38, c: '#E84A5F' },
    { x: 225, y: 34, c: '#FFFFFF' },
    { x: 310, y: 20, c: '#DDD798' },
    { x: 395, y: 34, c: '#E84A5F' },
    { x: 485, y: 40, c: '#FFF2A6' },
    { x: 580, y: 26, c: '#FFFFFF' },
    { x: 675, y: 38, c: '#DDD798' },
    { x: 760, y: 32, c: '#E84A5F' },
    { x: 845, y: 18, c: '#FFF2A6' },
    { x: 940, y: 34, c: '#FFFFFF' },
    { x: 1030, y: 38, c: '#DDD798' },
    { x: 1120, y: 24, c: '#E84A5F' },
    { x: 1210, y: 36, c: '#FFF2A6' },
  ];
  return (
    <svg viewBox="0 0 1280 64" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path
        d="M0 10 Q160 54 310 18 Q480 58 660 22 Q850 56 1040 20 Q1170 48 1280 12"
        fill="none"
        stroke="rgba(232,217,140,0.48)"
        strokeWidth="1.6"
      />
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle
            cx={b.x}
            cy={b.y + 4}
            r="9"
            fill={b.c}
            fillOpacity="0.22"
            className="seasonal-garland-breathe"
            style={{ animationDelay: `${i * 0.22}s`, transformOrigin: `${b.x}px ${b.y + 4}px` }}
          />
          <circle
            cx={b.x}
            cy={b.y + 4}
            r="3.6"
            fill={b.c}
            className="seasonal-garland-breathe"
            style={{ animationDelay: `${i * 0.22}s`, transformOrigin: `${b.x}px ${b.y + 4}px` }}
          />
        </g>
      ))}
    </svg>
  );
}

function PineTreeSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 180" fill="none" className={className} aria-hidden="true">
      <path
        d="M70 8L73.5 19L85 19.6L76 26.5L79 37.5L70 31L61 37.5L64 26.5L55 19.6L66.5 19L70 8Z"
        fill="#F6E299"
      />
      <path
        d="M70 31L36 74H55L28 114H48L18 154H122L92 114H112L85 74H104L70 31Z"
        fill="#134C3E"
        stroke="#E8D98C"
        strokeWidth="1.4"
        strokeOpacity="0.7"
      />
      {/* Delicate snow dusting on pine tiers */}
      <path d="M70 31L54 52Q62 49 70 54Q78 49 86 52Z" fill="#FFFFFF" fillOpacity="0.88" />
      <path d="M48 74L36 82Q48 80 58 84L64 74Z" fill="#FFFFFF" fillOpacity="0.78" />
      <path d="M92 74L78 74L84 84Q96 80 104 82Z" fill="#FFFFFF" fillOpacity="0.78" />
      <path d="M36 114L24 124Q38 120 50 125L56 114Z" fill="#FFFFFF" fillOpacity="0.74" />
      <path d="M104 114L84 114L90 125Q102 120 116 124Z" fill="#FFFFFF" fillOpacity="0.74" />
      <rect x="61" y="154" width="18" height="20" rx="2.5" fill="#5A3A28" />
      {/* Gold garlands */}
      <path d="M48 78Q70 90 92 78M34 118Q70 132 106 118" stroke="#F6E299" strokeWidth="1.3" strokeOpacity="0.72" strokeDasharray="3 3" />
      {/* Glowing baubles */}
      <circle cx="62" cy="68" r="4" fill="#F6E299" />
      <circle cx="82" cy="92" r="4.2" fill="#D93D4D" />
      <circle cx="52" cy="108" r="3.6" fill="#FFFFFF" />
      <circle cx="72" cy="128" r="4.4" fill="#F6E299" />
      <circle cx="44" cy="142" r="3.8" fill="#D93D4D" />
      <circle cx="94" cy="140" r="3.8" fill="#FFFFFF" />
    </svg>
  );
}

function FanousLanternSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 126" fill="none" className={className} aria-hidden="true">
      <line x1="32" y1="0" x2="32" y2="24" stroke="#F0CB6B" strokeWidth="1.6" />
      <circle cx="32" cy="26" r="4" stroke="#F0CB6B" strokeWidth="1.6" />
      <path d="M21 38L32 29L43 38H21Z" fill="#132052" stroke="#F0CB6B" strokeWidth="1.6" />
      <path d="M17 38H47L42 80H22L17 38Z" fill="url(#lanternGlowPro)" stroke="#F0CB6B" strokeWidth="1.6" />
      <path d="M24 46V74M32 41V78M40 46V74" stroke="#F0CB6B" strokeWidth="1.15" strokeOpacity="0.75" />
      <path d="M19 80H45L39 91H25L19 80Z" fill="#132052" stroke="#F0CB6B" strokeWidth="1.6" />
      <path d="M28 91L32 103L36 91" stroke="#F0CB6B" strokeWidth="1.4" />
      {/* Warm light halo cone */}
      <circle cx="32" cy="59" r="24" fill="url(#lanternHalo)" />
      <defs>
        <radialGradient id="lanternGlowPro" cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor="#FFF7C8" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#F0CB6B" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#1E3275" stopOpacity="0.45" />
        </radialGradient>
        <radialGradient id="lanternHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF2B2" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#F0CB6B" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function CrescentSvg({ className, color = '#F0CB6B' }: { className?: string; color?: string }) {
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

function SpiderWebCornerSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <g stroke="rgba(253, 186, 116, 0.34)" strokeWidth="1.2">
        <path d="M0 0L110 10M0 0L96 50M0 0L68 88M0 0L24 114" />
        <path d="M32 3Q28 19 20 28Q11 35 6 38" />
        <path d="M60 6Q52 34 38 48Q22 61 12 66" />
        <path d="M88 8Q76 48 54 70Q31 89 19 94" />
      </g>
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
      <path d="M41 13V24" stroke="#F2E194" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="41" cy="25" r="2.2" fill="#F2E194" />
    </svg>
  );
}

function BalloonSvg({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 40 72" fill="none" className={className} aria-hidden="true">
      <ellipse cx="20" cy="20" rx="14" ry="17" fill={color} fillOpacity="0.9" />
      <ellipse cx="15" cy="14" rx="3" ry="6" fill="white" fillOpacity="0.38" transform="rotate(-18 15 14)" />
      <path d="M18 37L22 37L20 40L18 37Z" fill={color} />
      <path d="M20 40C17 48 23 54 19 68" stroke="rgba(255,255,255,0.52)" strokeWidth="1.2" />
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

export function SeasonalOverlay({ theme, preview = false, variant }: SeasonalOverlayProps) {
  if (theme === 'default') return null;

  const mode = variant ?? (preview ? 'preview' : 'hero');
  const isHero = mode === 'hero';
  const list =
    mode === 'preview'
      ? PARTICLES.slice(0, 9)
      : mode === 'story'
        ? PARTICLES.slice(0, 12)
        : PARTICLES;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[5]"
    >
      {/* NEW YEAR: Fairy lights garland + snow-dusted pine tree + dual-depth falling snow */}
      {theme === 'new_year' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#12463A] via-[#FFFFFF] to-[#9F1D2C] opacity-90" />
          {isHero && (
            <>
              <div className="absolute top-12 sm:top-14 inset-x-0 w-full opacity-95">
                <FestiveGarlandSvg className="w-full h-12 sm:h-16" />
              </div>
              <div className="hidden lg:block absolute bottom-0 left-2 xl:left-5 w-24 xl:w-28 opacity-95 seasonal-sway-gentle">
                <PineTreeSvg className="w-full h-auto drop-shadow-[0_14px_28px_rgba(255,255,255,0.22)]" />
              </div>
            </>
          )}
          {list.map((p) => {
            const isBokeh = p.id % 5 === 0;
            return (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: isBokeh ? Math.max(9, p.size * 0.72) : Math.max(4, p.size * 0.48),
                  height: isBokeh ? Math.max(9, p.size * 0.72) : Math.max(4, p.size * 0.48),
                  backgroundColor: p.id % 4 === 0 ? '#FFF6D0' : '#FFFFFF',
                  filter: isBokeh ? 'blur(1.5px)' : undefined,
                  opacity: isBokeh ? 0.34 : p.opacity,
                  boxShadow: '0 0 10px rgba(255,255,255,0.85)',
                })}
                className="seasonal-fall absolute -top-6 rounded-full"
              />
            );
          })}
        </>
      )}

      {/* VALENTINE: Rose bokeh + cascading crimson petals + rising glowing hearts */}
      {theme === 'valentine' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#8E152B] via-[#FFDCE2] to-[#8E152B] opacity-90" />
          {list.map((p) =>
            p.id % 3 === 0 ? (
              <span
                key={p.id}
                style={particleStyle(p, {
                  color: p.id % 2 === 0 ? '#F16882' : '#FFDCE2',
                })}
                className="seasonal-float-up absolute -bottom-8"
              >
                <HeartSvg className="w-full h-full drop-shadow-[0_4px_14px_rgba(241,104,130,0.55)]" />
              </span>
            ) : (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(8, p.size * 0.68),
                  height: Math.max(11, p.size * 0.96),
                  borderRadius: '75% 15% 75% 15%',
                  background:
                    p.id % 2 === 0
                      ? 'linear-gradient(135deg, #E83C58 0%, #7C1520 100%)'
                      : 'linear-gradient(135deg, #FFB8C6 0%, #C43E52 100%)',
                })}
                className="seasonal-fall absolute -top-8"
              />
            )
          )}
        </>
      )}

      {/* RAMADAN: 3 staggered swaying lanterns + glowing crescent halo + twinkling stars */}
      {theme === 'ramadan' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-transparent via-[#F0CB6B] to-transparent opacity-90" />
          {isHero && (
            <>
              <div className="absolute top-14 right-3 sm:right-6 lg:right-8 w-10 sm:w-12 lg:w-14 seasonal-swing origin-top opacity-90">
                <FanousLanternSvg className="w-full h-auto drop-shadow-[0_10px_26px_rgba(240,203,107,0.55)]" />
              </div>
              <div
                className="absolute top-12 left-4 sm:left-14 w-10 sm:w-13 lg:w-14 seasonal-swing origin-top"
                style={{ animationDelay: '-1.3s' }}
              >
                <FanousLanternSvg className="w-full h-auto drop-shadow-[0_10px_24px_rgba(240,203,107,0.5)]" />
              </div>
              <div
                className="hidden lg:block absolute top-14 left-36 w-10 seasonal-swing origin-top"
                style={{ animationDelay: '-2.6s' }}
              >
                <FanousLanternSvg className="w-full h-auto opacity-85 drop-shadow-[0_8px_20px_rgba(240,203,107,0.45)]" />
              </div>
              <div className="hidden md:block absolute top-20 left-28 lg:left-52 w-14 opacity-90 seasonal-sway-gentle">
                <CrescentSvg className="w-full h-full drop-shadow-[0_0_28px_rgba(240,203,107,0.65)]" />
              </div>
            </>
          )}
          {list.map((p) => (
            <span
              key={p.id}
              style={{
                left: p.left,
                top: `${8 + ((p.id * 17) % 74)}%`,
                width: Math.max(6, p.size * 0.56),
                height: Math.max(6, p.size * 0.56),
                color: '#FFF2B2',
                animationDelay: p.delay,
              }}
              className="seasonal-twinkle absolute"
            >
              <Star8Svg className="w-full h-full drop-shadow-[0_0_10px_rgba(240,203,107,0.85)]" />
            </span>
          ))}
        </>
      )}

      {/* EID: Emerald-sapphire glow + golden crescent + radiant floating 8-point stars */}
      {theme === 'eid' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-transparent via-[#F0DF93] to-transparent opacity-95" />
          {isHero && (
            <div className="hidden sm:block absolute top-20 left-10 w-16 opacity-90 seasonal-sway-gentle">
              <CrescentSvg color="#F4E399" className="w-full h-full drop-shadow-[0_0_28px_rgba(240,223,147,0.65)]" />
            </div>
          )}
          {list.map((p) => (
            <span
              key={p.id}
              style={particleStyle(p, {
                color: p.id % 3 === 0 ? '#FFFCE0' : '#F0DF93',
                width: Math.max(8, p.size * 0.72),
                height: Math.max(8, p.size * 0.72),
              })}
              className="seasonal-fall absolute -top-8"
            >
              <Star8Svg className="w-full h-full drop-shadow-[0_0_12px_rgba(240,223,147,0.75)]" />
            </span>
          ))}
        </>
      )}

      {/* MOTHER'S DAY: Soft pearl blush petals */}
      {theme === 'mothers_day' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-transparent via-[#FADBE5] to-transparent opacity-90" />
          {list.map((p) => (
            <span
              key={p.id}
              style={particleStyle(p, {
                width: Math.max(8, p.size * 0.72),
                height: Math.max(11, p.size * 0.92),
                borderRadius: '80% 10% 80% 10%',
                background:
                  p.id % 3 === 0
                    ? 'linear-gradient(135deg, #FFF5F8 0%, #F4A9C2 100%)'
                    : 'linear-gradient(135deg, #FCE7EC 0%, #E085A6 100%)',
              })}
              className="seasonal-fall absolute -top-8"
            />
          ))}
        </>
      )}

      {/* IRAQI NATIONAL DAY: Crisp tricolor silk ribbon + emerald/crimson/gold stars */}
      {theme === 'iraqi_national' && (
        <>
          <div className="absolute inset-x-0 top-0 h-2 flex shadow-[0_3px_14px_rgba(0,0,0,0.3)]">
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
                  width: Math.max(7, p.size * 0.56),
                  height: p.id % 2 === 0 ? Math.max(7, p.size * 0.56) : Math.max(13, p.size * 0.94),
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

      {/* GRADUATION: Mortarboard caps & metallic gold celebration confetti */}
      {theme === 'graduation' && (
        <>
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-l from-[#0E1736] via-[#F2E194] to-[#0E1736]" />
          {list.map((p) =>
            p.id % 4 === 0 ? (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(19, p.size * 1.48),
                  height: Math.max(15, p.size * 1.12),
                  color: '#F2E194',
                })}
                className="seasonal-fall absolute -top-10"
              >
                <GradCapSvg className="w-full h-full drop-shadow-[0_6px_14px_rgba(242,225,148,0.5)]" />
              </span>
            ) : (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(5, p.size * 0.36),
                  height: Math.max(12, p.size * 0.85),
                  borderRadius: '2px',
                  backgroundColor: p.id % 2 === 0 ? '#F2E194' : '#F9F8F4',
                })}
                className="seasonal-fall absolute -top-8"
              />
            )
          )}
        </>
      )}

      {/* HALLOWEEN: Corner spiderwebs + harvest moon glow + swooping bats + autumn leaves */}
      {theme === 'halloween' && (
        <>
          {isHero && (
            <>
              <SpiderWebCornerSvg className="absolute top-12 left-0 w-24 sm:w-32 opacity-75" />
              <SpiderWebCornerSvg className="absolute top-12 right-0 w-24 sm:w-32 opacity-75 -scale-x-100" />
              <div
                className="hidden sm:block absolute top-20 left-16 w-24 h-24 rounded-full opacity-35"
                style={{
                  background: 'radial-gradient(circle, #FEF3C7 0%, #F58C35 65%, transparent 100%)',
                  boxShadow: '0 0 80px rgba(245,140,53,0.6)',
                }}
              />
            </>
          )}
          {list.map((p) =>
            p.id % 4 === 0 ? (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(24, p.size * 1.85),
                  height: Math.max(13, p.size * 0.9),
                  color: p.id % 2 === 0 ? '#0D0614' : '#F58C35',
                  top: `${12 + ((p.id * 17) % 58)}%`,
                })}
                className="seasonal-bat-glide absolute"
              >
                <BatSvg className="w-full h-full opacity-85 drop-shadow-[0_0_6px_rgba(245,140,53,0.3)]" />
              </span>
            ) : (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(7, p.size * 0.62),
                  height: Math.max(10, p.size * 0.88),
                  borderRadius: '80% 10% 80% 10%',
                  background:
                    p.id % 2 === 0
                      ? 'linear-gradient(135deg, #F97316 0%, #9A3412 100%)'
                      : 'linear-gradient(135deg, #FDE68A 0%, #D97706 100%)',
                })}
                className="seasonal-fall absolute -top-8"
              />
            )
          )}
        </>
      )}

      {/* BIRTHDAY: Glossy floating balloons + vibrant champagne confetti */}
      {theme === 'birthday' && (
        <>
          {isHero && (
            <>
              <div className="hidden md:block absolute bottom-20 left-3 lg:left-6 w-10 seasonal-sway-gentle">
                <BalloonSvg color="#F4E093" className="w-full h-auto drop-shadow-[0_8px_16px_rgba(244,224,147,0.35)]" />
              </div>
              <div
                className="hidden sm:block absolute bottom-5 left-4 lg:left-12 w-10 seasonal-sway-gentle"
                style={{ animationDelay: '-1.8s' }}
              >
                <BalloonSvg color="#F7A8BA" className="w-full h-auto drop-shadow-[0_8px_16px_rgba(247,168,186,0.35)]" />
              </div>
              <div
                className="hidden xl:block absolute bottom-24 left-16 w-9 seasonal-sway-gentle opacity-85"
                style={{ animationDelay: '-3.1s' }}
              >
                <BalloonSvg color="#A9BCEB" className="w-full h-auto" />
              </div>
            </>
          )}
          {list.map((p) => {
            const colors = ['#F4E093', '#F7A8BA', '#FFFFFF', '#A9BCEB'];
            return (
              <span
                key={p.id}
                style={particleStyle(p, {
                  width: Math.max(5, p.size * 0.44),
                  height: Math.max(5, p.size * 0.44),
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
