import { AnimatePresence, motion } from 'framer-motion';
import { useDeckStore } from '@/store';

export function Toast() {
  const toast = useDeckStore((s) => s.toast);
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 30, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed left-1/2 -translate-x-1/2 bottom-6 z-50 px-4 py-2.5 rounded-full bg-white text-ink-900 font-semibold text-sm shadow-card"
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
