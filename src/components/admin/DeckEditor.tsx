import { useState } from 'react';
import type { Audience, Deck } from '@/types';
import { AUDIENCE_LABELS, MODE_OPTIONS } from '@/types';
import { TopBar } from '@/components/TopBar';
import { IconArchive, IconBack, IconLayers, IconRestore, IconTrash } from '@/components/icons';
import { uid } from '@/lib/utils';
import { useDeckStore } from '@/store';

interface Props {
  deck: Deck | null;
  onBack: () => void;
  onOpenCards: (id: string) => void;
}

const AUDIENCES: Audience[] = ['friends', 'company', 'couple'];

function makeBlank(): Deck {
  return {
    id: uid('deck'),
    name: '',
    description: '',
    mode: 'truth-or-dare',
    audience: ['friends'],
    minAge: 18,
    suggestedPlayerCount: '4–8',
    rules: '',
    punishmentStyle: 'Uống 2 ngụm',
    altPunishmentStyle: '20 cái jumping jack',
    source: 'Tự tạo',
    archived: false,
    color: '#ff2e63',
    glyph: '',
    createdAt: Date.now(),
    cards: [],
  };
}

export function DeckEditor({ deck, onBack, onOpenCards }: Props) {
  const upsert = useDeckStore((s) => s.upsert);
  const archive = useDeckStore((s) => s.archive);
  const restore = useDeckStore((s) => s.restore);
  const remove = useDeckStore((s) => s.remove);
  const setToast = useDeckStore((s) => s.setToast);

  const [draft, setDraft] = useState<Deck>(() => deck ? { ...deck } : makeBlank());
  const isNew = !deck;

  function set<K extends keyof Deck>(key: K, value: Deck[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function toggleAudience(a: Audience) {
    setDraft((d) => ({
      ...d,
      audience: d.audience.includes(a) ? d.audience.filter((x) => x !== a) : [...d.audience, a],
    }));
  }

  async function save() {
    if (!draft.name.trim()) {
      setToast('Vui lòng nhập tên bộ');
      return;
    }
    await upsert(draft);
    setToast(isNew ? 'Đã tạo bộ mới' : 'Đã lưu');
    onBack();
  }

  async function saveAndOpenCards() {
    if (!draft.name.trim()) {
      setToast('Vui lòng nhập tên bộ');
      return;
    }
    await upsert(draft);
    onOpenCards(draft.id);
  }

  async function handleDelete() {
    if (!confirm('Xóa vĩnh viễn bộ này cùng toàn bộ thẻ?')) return;
    await remove(draft.id);
    setToast('Đã xóa bộ');
    onBack();
  }

  return (
    <div className="min-h-full pb-24">
      <TopBar
        left={<button className="icon-btn" onClick={onBack}><IconBack /></button>}
        sub={isNew ? 'Bộ mới' : 'Sửa bộ'}
        title={draft.name || 'Chưa đặt tên'}
      />

      <div className="px-4 pt-5 flex flex-col gap-4">
        <Field label="Tên bộ">
          <input value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="Tối Thứ Sáu Cực Gắt" />
        </Field>
        <Field label="Mô tả">
          <textarea value={draft.description} onChange={(e) => set('description', e.target.value)} placeholder="Một câu mô tả ngắn hiển thị ở trang chủ." />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Chế độ">
            <select value={draft.mode} onChange={(e) => set('mode', e.target.value as Deck['mode'])}>
              {MODE_OPTIONS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </Field>
          <Field label="Màu">
            <input type="color" value={draft.color} onChange={(e) => set('color', e.target.value)} className="h-12 p-1" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Số người chơi">
            <input value={draft.suggestedPlayerCount} onChange={(e) => set('suggestedPlayerCount', e.target.value)} placeholder="4–8" />
          </Field>
          <Field label="Tuổi tối thiểu">
            <input type="number" value={draft.minAge} onChange={(e) => set('minAge', Number(e.target.value) || 0)} />
          </Field>
        </div>

        <Field label="Đối tượng">
          <div className="flex gap-2">
            {AUDIENCES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => toggleAudience(a)}
                className={`pill ${draft.audience.includes(a) ? 'active' : ''}`}
              >
                {AUDIENCE_LABELS[a]}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Ký hiệu">
            <input value={draft.glyph} onChange={(e) => set('glyph', e.target.value.slice(0, 4))} placeholder="T?D" />
          </Field>
          <Field label="Nguồn">
            <input value={draft.source} onChange={(e) => set('source', e.target.value)} placeholder="Tự tạo" />
          </Field>
        </div>

        <Field label="Luật chơi">
          <textarea value={draft.rules} onChange={(e) => set('rules', e.target.value)} placeholder="Mô tả cách chơi của bộ này." />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Hình phạt có uống">
            <input value={draft.punishmentStyle} onChange={(e) => set('punishmentStyle', e.target.value)} placeholder="Uống 2 ngụm" />
          </Field>
          <Field label="Phạt thay thế (không uống)">
            <input value={draft.altPunishmentStyle || ''} onChange={(e) => set('altPunishmentStyle', e.target.value)} placeholder="20 cái jumping jack" />
          </Field>
        </div>

        <button
          type="button"
          onClick={saveAndOpenCards}
          className="flex items-center gap-3 p-4 rounded-2xl bg-ink-700/60 border border-ink-500/40 active:bg-ink-600 transition text-left"
        >
          <IconLayers className="text-accent" />
          <div className="flex-1">
            <div className="font-semibold">Thẻ</div>
            <div className="text-xs text-white/50">{draft.cards.length} thẻ</div>
          </div>
          <div className="text-white/30">›</div>
        </button>

        <div className="flex gap-2 pt-2">
          <button className="btn primary flex-1" onClick={save}>Lưu</button>
          {!isNew && (
            draft.archived ? (
              <button className="btn" onClick={async () => { await restore(draft.id); set('archived', false); setToast('Đã khôi phục'); }}>
                <IconRestore width={14} height={14} /> Khôi phục
              </button>
            ) : (
              <button className="btn" onClick={async () => { await archive(draft.id); set('archived', true); setToast('Đã lưu trữ'); }}>
                <IconArchive width={14} height={14} /> Lưu trữ
              </button>
            )
          )}
        </div>
        {!isNew && (
          <button className="btn danger" onClick={handleDelete}>
            <IconTrash width={14} height={14} /> Xóa bộ
          </button>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}
