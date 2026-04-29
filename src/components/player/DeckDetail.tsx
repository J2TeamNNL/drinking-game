import { motion } from 'framer-motion';
import type { Deck } from '@/types';
import { TopBar } from '@/components/TopBar';
import { IconBack, IconPlay, IconWarn } from '@/components/icons';
import { ModeIcon } from '@/components/ModeIcon';
import { LogoMark } from '@/components/LogoMark';

interface Props {
  deck: Deck;
  onBack: () => void;
  onStart: () => void;
}

export function DeckDetail({ deck, onBack, onStart }: Props) {
  return (
    <div className="min-h-full pb-32">
      <TopBar
        left={<button className="icon-btn" onClick={onBack} aria-label="Quay lại"><IconBack /></button>}
        sub="Drinking Game"
        right={<LogoMark size={28} />}
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="px-5 pt-6"
      >
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <ModeIcon mode={deck.mode} color={deck.color} size={72} />
          </div>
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

        <div className="mt-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 flex items-start gap-3 text-amber-200/90">
          <IconWarn width={16} height={16} className="mt-0.5 shrink-0" />
          <div className="text-xs leading-relaxed">
            <strong className="font-bold">Khuyến nghị từ {deck.minAge}+ tuổi.</strong>{' '}
            Hãy đảm bảo mọi người đều thoải mái với câu hỏi, có thể từ chối, và tôn trọng lựa chọn uống hoặc không uống của từng người.
          </div>
        </div>
      </motion.div>

      <div
        className="fixed bottom-0 inset-x-0 px-5 pt-4 pb-6 bg-gradient-to-t from-ink-900 via-ink-900/95 to-transparent"
        style={{ paddingBottom: 'calc(var(--safe-bottom, 0px) + 20px)' }}
      >
        <button className="cta" onClick={onStart}>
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

