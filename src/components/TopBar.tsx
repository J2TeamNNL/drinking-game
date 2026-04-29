import type { ReactNode } from 'react';

interface Props {
  left?: ReactNode;
  right?: ReactNode;
  title?: ReactNode;
  sub?: ReactNode;
}

export function TopBar({ left, right, title, sub }: Props) {
  return (
    <div
      className="sticky top-0 z-30 flex items-center gap-3 px-4 py-3 bg-ink-900/80 backdrop-blur border-b border-ink-500/30"
      style={{ paddingTop: 'calc(var(--safe-top, 0px) + 12px)' }}
    >
      <div className="w-10">{left}</div>
      <div className="flex-1 min-w-0 text-center">
        {sub && <div className="text-[10px] uppercase tracking-[.18em] text-white/50 font-semibold">{sub}</div>}
        {title && <div className="text-base font-bold leading-tight whitespace-normal break-words">{title}</div>}
      </div>
      <div className="w-10 flex justify-end">{right}</div>
    </div>
  );
}
