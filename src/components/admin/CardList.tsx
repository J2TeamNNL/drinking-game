import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Card, Deck } from '@/types';
import { TopBar } from '@/components/TopBar';
import {
  IconBack, IconDuplicate, IconEdit, IconPlus, IconSearch, IconTrash,
} from '@/components/icons';
import { findDuplicates, uid } from '@/lib/utils';
import { useDeckStore } from '@/store';

interface Props {
  deck: Deck;
  onBack: () => void;
}

export function CardList({ deck, onBack }: Props) {
  const upsert = useDeckStore((s) => s.upsert);
  const setToast = useDeckStore((s) => s.setToast);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Card | null>(null);

  const dupes = useMemo(() => findDuplicates(deck.cards), [deck.cards]);
  const filtered = useMemo(() => {
    if (!q) return deck.cards;
    const needle = q.toLowerCase();
    return deck.cards.filter(
      (c) => c.content.toLowerCase().includes(needle) || c.category.toLowerCase().includes(needle),
    );
  }, [deck.cards, q]);
  const dupCount = Object.keys(dupes).length;

  async function saveCard(card: Card) {
    const idx = deck.cards.findIndex((x) => x.id === card.id);
    const cards = idx >= 0
      ? deck.cards.map((x, i) => (i === idx ? card : x))
      : [...deck.cards, card];
    await upsert({ ...deck, cards });
    setEditing(null);
  }

  async function deleteCard(id: string) {
    await upsert({ ...deck, cards: deck.cards.filter((c) => c.id !== id) });
    setEditing(null);
    setToast('Đã xóa thẻ');
  }

  async function duplicate(c: Card) {
    const copy: Card = { ...c, id: uid('c'), content: c.content + ' (bản sao)' };
    await upsert({ ...deck, cards: [...deck.cards, copy] });
    setToast('Đã nhân bản');
  }

  function openNew() {
    setEditing({
      id: uid('c'),
      content: '',
      category: '',
      punishment: '',
      altPunishment: '',
      source: deck.source,
    });
  }

  return (
    <div className="min-h-full pb-24">
      <TopBar
        left={<button className="icon-btn" onClick={onBack}><IconBack /></button>}
        sub={deck.name}
        title={`${deck.cards.length} thẻ`}
        right={<button className="icon-btn" onClick={openNew} aria-label="Thêm thẻ"><IconPlus /></button>}
      />

      <div className="px-4 pt-4">
        <div className="flex items-center gap-2 px-3 h-11 rounded-xl bg-ink-700 border border-ink-500/60 mb-3">
          <IconSearch width={16} height={16} className="text-white/50" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm thẻ…"
            className="flex-1 bg-transparent border-0 p-0 outline-none text-sm"
            style={{ background: 'transparent', borderColor: 'transparent' }}
          />
        </div>

        {dupCount > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs text-amber-200 mb-3">
            ⚠ {dupCount} thẻ bị đánh dấu trùng lặp trong bộ này.
          </div>
        )}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ink-500/50 p-6 text-center text-sm text-white/40">
            {q ? 'Không tìm thấy kết quả.' : 'Chưa có thẻ nào. Bấm + để thêm mới.'}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="flex items-start gap-2 p-3 rounded-2xl bg-ink-700/60 border border-ink-500/40"
            >
              <button
                className="flex-1 text-left min-w-0"
                onClick={() => setEditing(c)}
              >
                <div className="text-sm leading-snug">{c.content}</div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {c.category && <span className="tag">{c.category}</span>}
                  {c.punishment && <span className="tag accent">{c.punishment}</span>}
                  {dupes[c.id] && <span className="tag warn">trùng lặp</span>}
                </div>
              </button>
              <button className="icon-btn shrink-0" onClick={() => duplicate(c)} aria-label="Nhân bản">
                <IconDuplicate width={14} height={14} />
              </button>
              <button className="icon-btn shrink-0" onClick={() => setEditing(c)} aria-label="Sửa">
                <IconEdit width={14} height={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {editing && (
          <CardEditor
            card={editing}
            onSave={saveCard}
            onDelete={deleteCard}
            onCancel={() => setEditing(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CardEditor({
  card,
  onSave,
  onCancel,
  onDelete,
}: {
  card: Card;
  onSave: (c: Card) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}) {
  const [draft, setDraft] = useState<Card>(card);
  const isNew = !card.content;
  function set<K extends keyof Card>(k: K, v: Card[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-ink-900/85 backdrop-blur flex items-end sm:items-center justify-center"
      onClick={onCancel}
    >
      <motion.div
        initial={{ y: 60 }}
        animate={{ y: 0 }}
        exit={{ y: 60 }}
        transition={{ type: 'spring', stiffness: 240, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-ink-700 border-t sm:border border-ink-500/50 p-6 pb-8"
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5 sm:hidden" />
        <h2 className="text-xl font-extrabold mb-4">{isNew ? 'Thẻ mới' : 'Sửa thẻ'}</h2>

        <div className="flex flex-col gap-3">
          <div className="field">
            <label>Nội dung</label>
            <textarea
              autoFocus
              value={draft.content}
              onChange={(e) => set('content', e.target.value)}
              placeholder="Nhập câu hỏi/thử thách."
              style={{ minHeight: 110 }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="field">
              <label>Danh mục</label>
              <input value={draft.category} onChange={(e) => set('category', e.target.value)} placeholder="thật, thách…" />
            </div>
            <div className="field">
              <label>Nguồn</label>
              <input value={draft.source} onChange={(e) => set('source', e.target.value)} placeholder="Tự tạo" />
            </div>
          </div>
          <div className="field">
            <label>Hình phạt có uống</label>
            <input value={draft.punishment} onChange={(e) => set('punishment', e.target.value)} placeholder="Uống 2 ngụm" />
          </div>
          <div className="field">
            <label>Phạt thay thế (không uống)</label>
            <input value={draft.altPunishment || ''} onChange={(e) => set('altPunishment', e.target.value)} placeholder="20 cái jumping jack" />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            className="btn primary"
            onClick={() => {
              if (!draft.content.trim()) return;
              onSave(draft);
            }}
          >
            Lưu thẻ
          </button>
          {!isNew && (
            <button className="btn danger" onClick={() => { if (confirm('Xóa thẻ này?')) onDelete(draft.id); }}>
              <IconTrash width={14} height={14} /> Xóa
            </button>
          )}
          <button className="btn" onClick={onCancel}>Hủy</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
