import type { DeckMode } from '@/types';

interface Props {
  mode: DeckMode;
  color: string;
  size?: number;
}

export function ModeIcon({ mode, color, size = 52 }: Props) {
  const badge = MODE_BADGES[mode];
  return (
    <div
      className="rounded-2xl flex items-center justify-center shrink-0 relative overflow-hidden"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(140% 120% at 20% 0%, ${color}55, ${color}22 55%, rgba(255,255,255,0.04) 100%)`,
        border: `1.5px solid ${color}70`,
        boxShadow: `0 8px 20px -10px ${color}, inset 0 1px 0 rgba(255,255,255,.16)`,
      }}
    >
      <svg width={Math.round(size * 0.86)} height={Math.round(size * 0.86)} viewBox="0 0 48 48" fill="none" aria-hidden>
        <rect x="4" y="4" width="40" height="40" rx="11" stroke="rgba(255,255,255,.24)" />
        <text x="24" y="30" textAnchor="middle" fontSize="18" fontWeight="800" fontFamily="Inter, system-ui, sans-serif" fill="white">
          {badge.main}
        </text>
        <text
          x="24"
          y="14"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
          fill="rgba(255,255,255,.78)"
        >
          {badge.sub}
        </text>
      </svg>
    </div>
  );
}
const MODE_BADGES: Record<DeckMode, { main: string; sub: string }> = {
  'truth-or-dare': { main: '❓', sub: '◆' },
  'never-have-i-ever': { main: '✋', sub: '▲' },
  'most-likely-to': { main: '👑', sub: '★' },
  couples: { main: '♥', sub: '✦' },
  icebreaker: { main: '❄', sub: '✦' },
  paranoia: { main: '◉', sub: '•' },
  custom: { main: '✚', sub: '✦' },
};
