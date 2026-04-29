interface Props {
  size?: number;
}

export function LogoMark({ size = 40 }: Props) {
  const s = size;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="lm-front" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff2e63" />
          <stop offset="100%" stopColor="#e8204f" />
        </linearGradient>
        <filter id="lm-shadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#ff2e63" floodOpacity="0.5" />
        </filter>
      </defs>

      {/* back card */}
      <g transform="rotate(-16 40 40)">
        <rect x="8" y="10" width="34" height="48" rx="6" fill="#1c1c26" stroke="#2e2e3e" strokeWidth="1.5" />
        <path d="M19 22 l5-7 l5 7 z" fill="#2e2e3e" />
        <path d="M47 58 l-5 7 l-5-7 z" fill="#2e2e3e" />
      </g>

      {/* front card */}
      <g filter="url(#lm-shadow)">
        <g transform="rotate(10 40 40)">
          <rect x="38" y="8" width="34" height="48" rx="6" fill="url(#lm-front)" />
          <rect x="41" y="11" width="28" height="42" rx="4" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          {/* center diamond */}
          <path d="M55 26 L62 32 L55 38 L48 32 Z" fill="rgba(255,255,255,0.25)" />
          {/* corner pips */}
          <path d="M44 17 l3-4 l3 4 l-3 4 z" fill="rgba(255,255,255,0.5)" />
          <path d="M66 47 l-3 4 l-3-4 l3-4 z" fill="rgba(255,255,255,0.5)" />
        </g>
      </g>
    </svg>
  );
}
