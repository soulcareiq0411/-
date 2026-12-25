interface ChamomileRosetteProps {
  className?: string;
  color?: string;
  strokeWidth?: number;
}

/**
 * Geometric 8-petal interwoven rosette inspired by the official Baboonj (camomila_iq) emblem.
 */
export function ChamomileRosette({
  className = 'w-10 h-10',
  color = '#DDD798',
  strokeWidth = 3.2,
}: ChamomileRosetteProps) {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g transform="translate(60 60)">
        {petals.map((angle) => (
          <path
            key={angle}
            d="M 0 -17 C -10 -24 -12 -39 0 -52 C 12 -39 10 -24 0 -17 Z"
            transform={`rotate(${angle})`}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {petals.map((angle) => (
          <path
            key={`inner-${angle}`}
            d="M -6 -16 C -1 -12 5 -13 9 -18"
            transform={`rotate(${angle})`}
            stroke={color}
            strokeWidth={strokeWidth * 0.85}
            strokeLinecap="round"
          />
        ))}
      </g>
    </svg>
  );
}

interface IshtarGateArtProps {
  className?: string;
  strokeColor?: string;
}

/**
 * Minimal architectural line-art silhouette of the Babylonian Ishtar Gate,
 * matching the signature motif across Baboonj's heritage Instagram identity.
 */
export function IshtarGateArt({
  className = 'w-full h-full',
  strokeColor = 'rgba(207, 214, 235, 0.16)',
}: IshtarGateArtProps) {
  return (
    <svg
      viewBox="0 0 420 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Left Tower */}
        <path d="M 38 518 L 38 98 L 54 98 L 54 118 L 70 118 L 70 98 L 86 98 L 86 118 L 102 118 L 102 98 L 118 98 L 118 518" />
        <line x1="38" y1="142" x2="118" y2="142" />
        <circle cx="63" cy="168" r="10" />
        <circle cx="93" cy="168" r="10" />
        <circle cx="63" cy="168" r="2.2" fill={strokeColor} stroke="none" />
        <circle cx="93" cy="168" r="2.2" fill={strokeColor} stroke="none" />
        <rect x="46" y="198" width="64" height="320" />
        {/* Stylized reliefs left tower */}
        {[248, 314, 380, 446].map((y) => (
          <g key={`lt-${y}`}>
            <path d={`M 62 ${y} Q 78 ${y - 12} 94 ${y}`} />
            <path d={`M 68 ${y - 6} L 74 ${y + 12}`} />
            <path d={`M 86 ${y - 6} L 82 ${y + 12}`} />
          </g>
        ))}

        {/* Right Tower */}
        <path d="M 302 518 L 302 98 L 318 98 L 318 118 L 334 118 L 334 98 L 350 98 L 350 118 L 366 118 L 366 98 L 382 98 L 382 518" />
        <line x1="302" y1="142" x2="382" y2="142" />
        <circle cx="327" cy="168" r="10" />
        <circle cx="357" cy="168" r="10" />
        <circle cx="327" cy="168" r="2.2" fill={strokeColor} stroke="none" />
        <circle cx="357" cy="168" r="2.2" fill={strokeColor} stroke="none" />
        <rect x="310" y="198" width="64" height="320" />
        {/* Stylized reliefs right tower */}
        {[248, 314, 380, 446].map((y) => (
          <g key={`rt-${y}`}>
            <path d={`M 326 ${y} Q 342 ${y - 12} 358 ${y}`} />
            <path d={`M 332 ${y - 6} L 338 ${y + 12}`} />
            <path d={`M 350 ${y - 6} L 346 ${y + 12}`} />
          </g>
        ))}

        {/* Center Crenelated Wall */}
        <path d="M 118 228 L 136 228 L 136 208 L 154 208 L 154 228 L 172 228 L 172 208 L 190 208 L 190 228 L 210 228 L 210 208 L 228 208 L 228 228 L 246 228 L 246 208 L 264 208 L 264 228 L 282 228 L 282 208 L 302 208" />
        <line x1="118" y1="248" x2="302" y2="248" />
        <line x1="118" y1="274" x2="302" y2="274" />
        <line x1="118" y1="292" x2="302" y2="292" />

        {/* Central Archway */}
        <path d="M 148 518 L 148 398 A 62 62 0 0 1 272 398 L 272 518" />
        <path d="M 164 518 L 164 402 A 46 46 0 0 1 256 402 L 256 518" />

        {/* Left Side Wing */}
        <path d="M 0 198 L 38 198" />
        <line x1="0" y1="224" x2="38" y2="224" />
        {/* Right Side Wing */}
        <path d="M 382 198 L 420 198" />
        <line x1="382" y1="224" x2="420" y2="224" />

        {/* Subtle geometric rosettes along upper frieze */}
        {[155, 210, 265].map((x) => (
          <circle key={`frieze-${x}`} cx={x} cy="261" r="4.5" />
        ))}
      </g>
    </svg>
  );
}
