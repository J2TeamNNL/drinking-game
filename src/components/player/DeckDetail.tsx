import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Deck } from '@/types';
import { MODE_LABELS } from '@/types';
import { TopBar } from '@/components/TopBar';
import { IconBack, IconPlay, IconWarn } from '@/components/icons';

interface Props {
  deck: Deck;
  onBack: () => void;
  onStart: (drinking: boolean) => void;
}

export function DeckDetail({ deck, onBack, onStart }: Props) {
  const [drinking, setDrinking] = useState(true);

  return (
    <div className="min-h-full pb-32">
      <TopBar
        left={<button className="icon-btn" onClick={onBack} aria-label="Quay lại"><IconBack /></button>}
        sub={MODE_LABELS[deck.mode]}
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="px-5 pt-6"
      >
        <div className="text-center mb-6">
          <div
            className="font-display text-7xl tracking-wider mb-3"
            style={{ color: deck.color, textShadow: `0 0 60px ${deck.color}80` }}
          >
            {deck.glyph || deck.name[0]}
          </div>
          <span
            className="inline-block text-[10px] uppercase tracking-[.2em] px-3 py-1 rounded-full font-bold"
            style={{ color: deck.color, background: deck.color + '15', border: `1px solid ${deck.color}55` }}
          >
            {MODE_LABELS[deck.mode]}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-3">{deck.name}</h1>
          <p className="text-white/60 mt-2 max-w-md mx-auto">{deck.description}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          <Tile label="Người chơi" value={deck.suggestedPlayerCount} />
          <Tile label="Độ tuổi tối thiểu" value={`${deck.minAge}+`} />
          <Tile label="Thẻ" value={String(deck.cards.length)} />
          <Tile label="Nguồn" value={deck.source || '—'} small />
        </div>

        {deck.rules && (
          <Section title="Cách chơi">
            <div className="rounded-2xl bg-ink-700/60 border border-ink-500/40 p-4 text-sm leading-relaxed text-white/80">
              {deck.rules}
            </div>
          </Section>
        )}

        <Section title="Chế độ">
          <div className="grid grid-cols-2 gap-2">
            <ModeCard
              active={drinking}
              onClick={() => setDrinking(true)}
              title="🍸 Có uống"
              sub={deck.punishmentStyle || 'Uống theo hình phạt'}
            />
            <ModeCard
              active={!drinking}
              onClick={() => setDrinking(false)}
              title="💧 Không uống"
              sub={deck.altPunishmentStyle || 'Thử thách/phạt không cồn'}
            />
          </div>
        </Section>

        <div className="mt-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 flex items-start gap-3 text-amber-200/90">
          <IconWarn width={16} height={16} className="mt-0.5 shrink-0" />
          <div className="text-xs leading-relaxed">
            <strong className="font-bold">Khuyến nghị từ {deck.minAge}+ tuổi.</strong>{' '}
            Hãy đảm bảo mọi người đều thoải mái với câu hỏi và {drinking ? 'uống có trách nhiệm' : 'các hình phạt thay thế'}.
          </div>
        </div>
      </motion.div>

      <div
        className="fixed bottom-0 inset-x-0 px-5 pt-4 pb-6 bg-gradient-to-t from-ink-900 via-ink-900/95 to-transparent"
        style={{ paddingBottom: 'calc(var(--safe-bottom, 0px) + 20px)' }}
      >
        <button className="cta" onClick={() => onStart(drinking)}>
          <IconPlay width={16} height={16} /> Bắt đầu chơi
        </button>
      </div>
    </div>
  );
}

function Tile({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-2xl bg-ink-700/60 border border-ink-500/40 p-3">
      <div className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">{label}</div>
      <div className={`font-bold mt-1 ${small ? 'text-sm' : 'text-lg'}`}>{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <h3 className="text-[11px] uppercase tracking-[.2em] text-white/40 font-bold mb-3">{title}</h3>
      {children}
    </div>
  );
}

function ModeCard({ active, onClick, title, sub }: { active: boolean; onClick: () => void; title: string; sub: string }) {
  return (
    <button
      onClick={onClick}
      className={`text-left rounded-2xl border p-4 transition ${
        active
          ? 'bg-white text-ink-900 border-white shadow-glow'
          : 'bg-ink-700/60 border-ink-500/40 text-white active:scale-[.98]'
      }`}
    >
      <div className="font-bold text-base">{title}</div>
      <div className={`text-xs mt-1 ${active ? 'text-ink-700' : 'text-white/55'}`}>{sub}</div>
    </button>
  );
}
