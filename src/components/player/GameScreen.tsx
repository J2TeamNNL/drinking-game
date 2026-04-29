import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Deck } from '@/types';
import { shuffle } from '@/lib/utils';
import { IconClose, IconUndo, IconNext } from '@/components/icons';

interface Props {
  deck: Deck;
  onExit: () => void;
  onChangeMode: () => void;
}

export function GameScreen({ deck, onExit, onChangeMode }: Props) {
  const [order, setOrder] = useState(() => shuffle(deck.cards));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const animatingRef = useRef(false);

  const total = order.length;
  const card = order[idx];

  useEffect(() => {
    if (idx >= total && !done) setDone(true);
  }, [idx, total, done]);

  function handleTap() {
    if (animatingRef.current || done) return;
    if (!flipped) {
      setFlipped(true);
      return;
    }
    advance();
  }

  function advance() {
    animatingRef.current = true;
    setDirection(1);
    setHistory((h) => [...h, idx]);
    const nextIdx = idx + 1;
    window.setTimeout(() => {
      animatingRef.current = false;
      if (nextIdx >= total) {
        setDone(true);
      } else {
        setIdx(nextIdx);
        setFlipped(false);
      }
    }, 280);
  }

  function rollback() {
    if (animatingRef.current || history.length === 0) return;
    animatingRef.current = true;
    setDirection(-1);
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    window.setTimeout(() => {
      animatingRef.current = false;
      setIdx(prev);
      setFlipped(false);
      if (done) setDone(false);
    }, 220);
  }

  function reshuffle() {
    setOrder(shuffle(deck.cards));
    setIdx(0);
    setFlipped(false);
    setHistory([]);
    setDone(false);
  }

  const progress = Math.min(((idx + (flipped ? 1 : 0)) / total) * 100, 100);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink-900 select-none">
      <div
        className="flex items-center gap-3 px-4 py-3"
        style={{ paddingTop: 'calc(var(--safe-top, 0px) + 12px)' }}
      >
        <button className="icon-btn" onClick={onExit} aria-label="Thoát"><IconClose /></button>
        <div className="flex-1 h-1.5 bg-ink-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-accent"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>
        <div className="text-[11px] font-bold tabular-nums tracking-wider text-white/70 min-w-[3.5rem] text-right">
          {Math.min(idx + 1, total)}/{total}
        </div>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center px-6"
        onClick={handleTap}
      >
        {/* ghost stack */}
        <div className="absolute inset-x-10 top-1/2 -translate-y-1/2 pointer-events-none">
          {idx + 2 < total && (
            <div className="absolute inset-0 rounded-3xl bg-ink-700/40 border border-ink-500/20"
                 style={{ transform: 'translateY(20px) scale(.92)' }} />
          )}
          {idx + 1 < total && (
            <div className="absolute inset-0 rounded-3xl bg-ink-700/60 border border-ink-500/30"
                 style={{ transform: 'translateY(10px) scale(.96)' }} />
          )}
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          {card && !done && (
            <motion.div
              key={`${card.id}_${idx}`}
              custom={direction}
              initial={{
                x: direction === 1 ? 280 : -280,
                rotate: direction === 1 ? 12 : -12,
                opacity: 0,
              }}
              animate={{ x: 0, rotate: 0, opacity: 1 }}
              exit={{
                x: direction === 1 ? -280 : 280,
                rotate: direction === 1 ? -10 : 10,
                opacity: 0,
              }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className="relative w-full max-w-sm aspect-[3/4.4]"
              style={{ transformStyle: 'preserve-3d', perspective: 1200 }}
            >
              <FlipCard deck={deck} flipped={flipped} card={card} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div
        className="px-5 pt-3 pb-5 flex items-center gap-3"
        style={{ paddingBottom: 'calc(var(--safe-bottom, 0px) + 20px)' }}
      >
        <button
          className="btn"
          onClick={(e) => { e.stopPropagation(); rollback(); }}
          disabled={history.length === 0}
          style={{ opacity: history.length === 0 ? 0.4 : 1 }}
        >
          <IconUndo width={14} height={14} /> Quay lại
        </button>
        <button
          className="cta"
          onClick={(e) => { e.stopPropagation(); handleTap(); }}
        >
          {flipped ? 'Thẻ tiếp theo' : 'Lật thẻ'} <IconNext width={14} height={14} />
        </button>
      </div>

      <AnimatePresence>
        {done && <DoneModal total={total} onReshuffle={reshuffle} onChangeDeck={onExit} onChangeMode={onChangeMode} />}
      </AnimatePresence>
    </div>
  );
}

function FlipCard({
  deck,
  card,
  flipped,
}: {
  deck: Deck;
  card: Deck['cards'][number];
  flipped: boolean;
}) {
  const punishment = getRandomPunishment(card, deck);
  const contentLen = card.content.length;
  const fontSize = contentLen > 180 ? 'text-base' : contentLen > 110 ? 'text-lg' : 'text-2xl';

  return (
    <motion.div
      animate={{ rotateY: flipped ? 180 : 0 }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.25, 1] }}
      className="absolute inset-0"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* back */}
      <div
        className="absolute inset-0 rounded-3xl shadow-card overflow-hidden flex items-center justify-center"
        style={{
          backfaceVisibility: 'hidden',
          background: `linear-gradient(135deg, ${deck.color}, #1a1a22 80%)`,
        }}
      >
        <div className="absolute inset-3 rounded-2xl border border-white/10" />
        <div
          className="font-display text-[80px] tracking-[.1em] text-white/15"
          style={{ textShadow: '0 0 40px rgba(255,255,255,.1)' }}
        >
          {deck.glyph || deck.name[0]}
        </div>
        <div className="absolute bottom-5 inset-x-0 text-center text-[10px] uppercase tracking-[.3em] text-white/40">
          Chạm để lật
        </div>
        <div className="absolute top-4 right-4 text-[9px] uppercase tracking-widest text-white/30 text-right max-w-[40%] leading-tight truncate">
          {deck.name}
        </div>
      </div>

      {/* front */}
      <div
        className="absolute inset-0 rounded-3xl bg-white text-ink-900 shadow-card p-6 flex flex-col"
        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
      >
        {card.category && (
          <div className="text-[10px] uppercase tracking-[.25em] font-bold text-accent mb-2">
            {card.category}
          </div>
        )}
        <div className={`flex-1 flex items-center font-extrabold leading-tight ${fontSize}`}>
          {card.content}
        </div>
        {punishment && (
          <div className="mt-4 rounded-xl bg-ink-900/5 border border-ink-900/10 px-3 py-2.5">
            <div className="text-[9px] uppercase tracking-[.25em] text-ink-900/50 font-bold">
              Hình phạt
            </div>
            <div className="text-sm font-semibold mt-0.5">{punishment}</div>
          </div>
        )}
        <div className="absolute bottom-3 right-4 text-[9px] uppercase tracking-widest text-ink-900/40 text-right leading-tight">
          {deck.name}
          {card.source && card.source !== deck.source && (
            <span> · {card.source}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function getRandomPunishment(card: Deck['cards'][number], deck: Deck): string {
  const options = [card.punishment, card.altPunishment, deck.punishmentStyle, deck.altPunishmentStyle]
    .filter((v): v is string => Boolean(v && v.trim()));
  if (options.length === 0) return '';
  // Stable pseudo-random by card id so each card has varied but consistent punishment.
  const hash = card.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return options[hash % options.length];
}

function DoneModal({
  total,
  onReshuffle,
  onChangeDeck,
  onChangeMode,
}: {
  total: number;
  onReshuffle: () => void;
  onChangeDeck: () => void;
  onChangeMode: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-ink-900/85 backdrop-blur flex items-end sm:items-center justify-center"
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 28 }}
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-ink-700 border-t sm:border border-ink-500/50 p-6 pb-8"
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5 sm:hidden" />
        <h2 className="text-2xl font-extrabold">Đã chơi hết bộ</h2>
        <p className="text-white/60 mt-1 text-sm">
          Đã chơi {total} thẻ. Chơi lại hoặc chọn bộ mới.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <button className="cta" onClick={onReshuffle}>Xáo lại bộ này</button>
          <button className="cta secondary" onClick={onChangeDeck}>Đổi bộ khác</button>
          <button className="btn" onClick={onChangeMode}>Đổi mode khác</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
