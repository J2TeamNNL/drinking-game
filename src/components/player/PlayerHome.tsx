import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Deck } from '@/types';
import { AUDIENCE_LABELS, MODE_LABELS } from '@/types';
import { TopBar } from '@/components/TopBar';
import { IconAge, IconCards, IconHeart, IconSettings, IconUsers } from '@/components/icons';

interface Props {
  decks: Deck[];
  onOpen: (id: string) => void;
  onAdmin: () => void;
}

const FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'Tất cả bộ' },
  { id: 'friends', label: 'Bạn bè' },
  { id: 'couple', label: 'Cặp đôi' },
  { id: 'company', label: 'Công ty' },
  { id: 'truth-or-dare', label: 'Thật/Thách' },
  { id: 'never-have-i-ever', label: 'Chưa bao giờ' },
  { id: 'most-likely-to', label: 'Ai khả năng cao nhất' },
];

export function PlayerHome({ decks, onOpen, onAdmin }: Props) {
  const [filter, setFilter] = useState('all');

  const visible = useMemo(() => {
    return decks.filter((d) => !d.archived).filter((d) => {
      if (filter === 'all') return true;
      if (filter === 'friends' || filter === 'company' || filter === 'couple') {
        return d.audience.includes(filter);
      }
      return d.mode === filter;
    });
  }, [decks, filter]);

  return (
    <div className="min-h-full">
      <TopBar
        left={<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-orange-500 shadow-glow" />}
        right={
          <button className="icon-btn" onClick={onAdmin} aria-label="Quản trị">
            <IconSettings />
          </button>
        }
        sub="Trò Chơi Nhậu"
        title="Chọn bộ câu hỏi"
      />

      <div className="px-4 pt-4 pb-24">
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1 mb-5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`pill flex-shrink-0 ${filter === f.id ? 'active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="text-center py-16 text-white/50">
            <div className="text-4xl mb-3">🃏</div>
            <div className="font-semibold">Chưa có bộ nào ở đây.</div>
            <div className="text-xs mt-1">Thử bộ lọc khác hoặc tạo mới trong Quản trị.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visible.map((d, i) => (
              <DeckTile key={d.id} deck={d} onOpen={() => onOpen(d.id)} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DeckTile({ deck, onOpen, index }: { deck: Deck; onOpen: () => void; index: number }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35, ease: [0.2, 0.8, 0.25, 1] }}
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      className="text-left relative overflow-hidden rounded-3xl p-5 bg-ink-700/70 border border-ink-500/40 active:bg-ink-600 transition shadow-card"
      style={{
        backgroundImage: `radial-gradient(120% 80% at 0% 0%, ${deck.color}28, transparent 60%), radial-gradient(120% 80% at 100% 100%, ${deck.color}10, transparent 60%)`,
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div
          className="font-display text-3xl tracking-wider leading-none"
          style={{ color: deck.color, textShadow: `0 0 30px ${deck.color}55` }}
        >
          {deck.glyph || deck.name[0]}
        </div>
        <span
          className="text-[10px] uppercase tracking-[.18em] px-2 py-1 rounded-full font-bold"
          style={{ color: deck.color, background: deck.color + '15', border: `1px solid ${deck.color}55` }}
        >
          {MODE_LABELS[deck.mode]}
        </span>
      </div>
      <div className="font-bold text-lg leading-tight">{deck.name}</div>
      <p className="text-sm text-white/60 mt-1 line-clamp-2">{deck.description}</p>
      <div className="flex flex-wrap gap-1.5 mt-4">
        <span className="chip"><IconUsers width={11} height={11} /> {deck.suggestedPlayerCount}</span>
        <span className="chip"><IconAge width={11} height={11} /> {deck.minAge}+</span>
        <span className="chip"><IconCards width={11} height={11} /> {deck.cards.length}</span>
        {deck.audience.map((a) => (
          <span key={a} className="chip">
            {a === 'couple' ? <IconHeart width={11} height={11} /> : <IconUsers width={11} height={11} />}
            {AUDIENCE_LABELS[a]}
          </span>
        ))}
      </div>
      {deck.source && <div className="text-[10px] uppercase tracking-widest text-white/30 mt-3">nguồn: {deck.source}</div>}
    </motion.button>
  );
}
