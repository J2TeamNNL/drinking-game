import { motion } from 'framer-motion';
import type { Deck } from '@/types';
import { IconWarn } from '@/components/icons';

interface Props {
  conflicts: Deck[];
  totalIncoming: number;
  onCancel: () => void;
  onSkip: () => void;
  onReplace: () => void;
}

export function ImportConflictModal({ conflicts, totalIncoming, onCancel, onSkip, onReplace }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-ink-900/85 backdrop-blur flex items-end sm:items-center justify-center"
      onClick={onCancel}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-ink-700 border-t sm:border border-ink-500/50 p-6 pb-8"
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5 sm:hidden" />
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
            <IconWarn width={18} height={18} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold leading-tight">Phát hiện xung đột</h2>
            <p className="text-sm text-white/60 mt-1">
              {conflicts.length}/{totalIncoming} bộ bị trùng ID với dữ liệu hiện có.
            </p>
          </div>
        </div>

        <div className="max-h-44 overflow-y-auto rounded-xl bg-ink-800/60 border border-ink-500/30 divide-y divide-ink-500/30 mt-2">
          {conflicts.map((d) => (
            <div key={d.id} className="px-3 py-2 text-sm">
              <div className="font-semibold truncate">{d.name}</div>
              <div className="text-[11px] text-white/40 truncate">{d.id}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button className="cta" onClick={onReplace}>Ghi đè dữ liệu hiện có</button>
          <button className="btn" onClick={onSkip}>Bỏ qua mục trùng, nhập phần còn lại</button>
          <button className="btn" onClick={onCancel}>Hủy</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
