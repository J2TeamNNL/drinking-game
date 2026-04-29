import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Deck, DeckMode } from '@/types';
import { AUDIENCE_LABELS, MODE_LABELS } from '@/types';
import { TopBar } from '@/components/TopBar';
import { IconAge, IconBack, IconCards, IconHeart, IconSettings, IconUsers } from '@/components/icons';
import { LogoMark } from '@/components/LogoMark';
import { ModeIcon } from '@/components/ModeIcon';

interface Props {
  decks: Deck[];
  onOpen: (id: string, fromMode?: DeckMode) => void;
  onAdmin: () => void;
  initialMode?: DeckMode | null;
}


export function PlayerHome({ decks, onOpen, onAdmin, initialMode = null }: Props) {
  const live = useMemo(() => decks.filter((d) => !d.archived), [decks]);

  // group by mode — only modes that have at least 1 deck
  const modeGroups = useMemo(() => {
    const map = new Map<DeckMode, Deck[]>();
    for (const d of live) {
      const list = map.get(d.mode) ?? [];
      list.push(d);
      map.set(d.mode, list);
    }
    return Array.from(map.entries()); // [mode, decks[]]
  }, [live]);

  const [selectedMode, setSelectedMode] = useState<DeckMode | null>(initialMode);

  const decksInMode = useMemo(
    () => (selectedMode ? live.filter((d) => d.mode === selectedMode) : []),
    [live, selectedMode],
  );
  const selectedAccent = decksInMode[0]?.color ?? '#ff2e63';

  return (
    <div className="min-h-full">
      <TopBar
        left={
          selectedMode ? (
            <button className="icon-btn" onClick={() => setSelectedMode(null)} aria-label="Quay lại">
              <IconBack />
            </button>
          ) : (
            <LogoMark size={40} />
          )
        }
        right={
          <button className="icon-btn" onClick={onAdmin} aria-label="Quản trị">
            <IconSettings />
          </button>
        }
        sub="Drinking Game"
        title={selectedMode ? MODE_LABELS[selectedMode] : 'Chọn chế độ'}
      />

      <AnimatePresence mode="wait">
        {selectedMode === null ? (
          <motion.div
            key="modes"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="px-4 pt-4 pb-24"
          >
            {modeGroups.length === 0 ? (
              <div className="text-center py-16 text-white/50">
                <div className="text-4xl mb-3">🃏</div>
                <div className="font-semibold">Chưa có bộ nào.</div>
                <div className="text-xs mt-1">Tạo bộ mới trong Admin.</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 auto-rows-fr">
                {modeGroups.map(([mode, modeDecks], i) => (
                  <ModeTile
                    key={mode}
                    mode={mode}
                    decks={modeDecks}
                    index={i}
                    onSelect={() => {
                      if (modeDecks.length === 1) {
                        // shortcut: single deck → skip picker
                        onOpen(modeDecks[0].id, mode);
                      } else {
                        setSelectedMode(mode);
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key={`mode-${selectedMode}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.25 }}
            className="px-4 pt-4 pb-24"
          >
            {selectedMode && (
              <div
                className="rounded-3xl p-4 mb-4 bg-ink-700/70 border border-ink-500/40 flex items-center justify-between gap-3"
                style={{ backgroundImage: `radial-gradient(140% 100% at 0% 0%, ${selectedAccent}22, transparent 55%)` }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ModeIcon mode={selectedMode} color={selectedAccent} size={42} />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-widest text-white/45">Chế độ</div>
                    <div className="font-bold leading-tight">{MODE_LABELS[selectedMode]}</div>
                  </div>
                </div>
                <div className="text-[11px] px-2 py-1 rounded-full bg-white/10 border border-white/15 text-white/75">
                  {decksInMode.length} bộ
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 auto-rows-fr">
              {decksInMode.map((d, i) => (
                <DeckTile key={d.id} deck={d} onOpen={() => onOpen(d.id, selectedMode)} index={i} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ModeTile({
  mode,
  decks,
  index,
  onSelect,
}: {
  mode: DeckMode;
  decks: Deck[];
  index: number;
  onSelect: () => void;
}) {
  // pick accent color from first deck
  const accent = decks[0]?.color ?? '#ff2e63';

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35, ease: [0.2, 0.8, 0.25, 1] }}
      whileTap={{ scale: 0.97 }}
      onClick={onSelect}
      className="h-full text-left relative overflow-hidden rounded-3xl p-5 bg-ink-700/70 border border-ink-500/40 transition shadow-card flex flex-col"
      style={{
        backgroundImage: `radial-gradient(140% 100% at 0% 0%, ${accent}22, transparent 55%)`,
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <ModeIcon mode={mode} color={accent} size={48} />
        <span
          className="text-[10px] uppercase tracking-[.18em] px-2 py-1 rounded-full font-bold mt-1"
          style={{ color: accent, background: accent + '18', border: `1px solid ${accent}44` }}
        >
          {decks.length} bộ
        </span>
      </div>
      <div className="font-bold text-xl leading-tight">{MODE_LABELS[mode]}</div>
      <div className="flex gap-3 mt-3 text-[11px] text-white/50 flex-wrap">
        {decks.length > 1 && <span className="break-words">{decks.map((d) => d.name).join(', ')}</span>}
        {decks.length === 1 && (
          <span className="italic break-words">{decks[0].description}</span>
        )}
      </div>
    </motion.button>
  );
}

function DeckTile({ deck, onOpen, index }: { deck: Deck; onOpen: () => void; index: number }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35, ease: [0.2, 0.8, 0.25, 1] }}
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      className="h-full text-left relative overflow-hidden rounded-3xl p-5 bg-ink-700/70 border border-ink-500/40 transition shadow-card flex flex-col"
      style={{
        backgroundImage: `radial-gradient(120% 80% at 0% 0%, ${deck.color}28, transparent 60%), radial-gradient(120% 80% at 100% 100%, ${deck.color}10, transparent 60%)`,
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <ModeIcon mode={deck.mode} color={deck.color} size={40} />
        <div className="flex flex-wrap justify-end gap-1.5">
          {deck.audience.map((a) => (
            <span key={a} className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-full bg-white/10 text-white/70 border border-white/15">
              {AUDIENCE_LABELS[a]}
            </span>
          ))}
        </div>
      </div>
      <div className="font-bold text-lg leading-tight break-words whitespace-normal">{deck.name}</div>
      <p className="text-sm text-white/60 mt-1 break-words whitespace-normal">{deck.description}</p>
      {deck.source && <div className="text-xs text-white/45 mt-2">Nguồn: {deck.source}</div>}
      <div className="flex flex-wrap gap-1.5 mt-4 mt-auto">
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
    </motion.button>
  );
}
