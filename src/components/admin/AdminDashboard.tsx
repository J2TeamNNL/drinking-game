import { useRef, useState } from 'react';
import type { Deck } from '@/types';
import { MODE_LABELS } from '@/types';
import { TopBar } from '@/components/TopBar';
import {
  IconPlus, IconDownload, IconUpload, IconBack,
} from '@/components/icons';
import { exportDecksAsFile, parseImportFile } from '@/lib/io';
import { useDeckStore } from '@/store';
import { ImportConflictModal } from './ImportConflictModal';

interface Props {
  onPickDeck: (id: string) => void;
  onNewDeck: () => void;
  onPlayer: () => void;
}

export function AdminDashboard({ onPickDeck, onNewDeck, onPlayer }: Props) {
  const decks = useDeckStore((s) => s.decks);
  const importMany = useDeckStore((s) => s.importMany);
  const setToast = useDeckStore((s) => s.setToast);

  const live = decks.filter((d) => !d.archived);
  const archived = decks.filter((d) => d.archived);
  const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);

  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<{ decks: Deck[]; conflicts: Deck[] } | null>(null);

  function handleExport() {
    if (decks.length === 0) {
      setToast('Không có dữ liệu để xuất');
      return;
    }
    exportDecksAsFile(decks);
    setToast('Đã xuất dữ liệu');
  }

  async function handleFile(file: File) {
    try {
      const { decks: parsed } = await parseImportFile(file);
      const existingIds = new Set(decks.map((d) => d.id));
      const conflicts = parsed.filter((d) => existingIds.has(d.id));
      if (conflicts.length > 0) {
        setPendingImport({ decks: parsed, conflicts });
      } else {
        const { added } = await importMany(parsed);
        setToast(`Đã nhập ${added} bộ`);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      alert('Nhập dữ liệu thất bại: ' + msg);
    }
  }

  async function confirmImport(replace: boolean) {
    if (!pendingImport) return;
    const decksToImport = replace
      ? pendingImport.decks
      : pendingImport.decks.filter((d) => !pendingImport.conflicts.some((c) => c.id === d.id));
    const { added, replaced } = await importMany(decksToImport);
    setPendingImport(null);
    setToast(`Đã nhập ${added}, ghi đè ${replaced}`);
  }

  return (
    <div className="min-h-full pb-32">
      <TopBar
        left={<button className="icon-btn" onClick={onPlayer} aria-label="Người chơi"><IconBack /></button>}
        sub="Drinking Game"
        title="Quản trị"
        right={
          <button
            className="text-[11px] font-bold tracking-widest text-white/70 px-2"
            onClick={onPlayer}
          >
            CHƠI
          </button>
        }
      />

      <div className="px-4 pt-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          <Stat label="Bộ đang dùng" value={live.length} accent />
          <Stat label="Tổng số thẻ" value={totalCards} />
          <Stat label="Lưu trữ" value={archived.length} />
          <Stat label="Chế độ" value={new Set(decks.map((d) => d.mode)).size} />
        </div>

        <Section title="Bộ câu hỏi">
          {live.length === 0 ? (
            <Empty>Chưa có bộ nào. Bấm + để tạo mới.</Empty>
          ) : (
            <div className="flex flex-col gap-1.5">
              {live.map((d) => (
                <DeckRow key={d.id} deck={d} onClick={() => onPickDeck(d.id)} />
              ))}
            </div>
          )}
        </Section>

        {archived.length > 0 && (
          <Section title="Đã lưu trữ">
            <div className="flex flex-col gap-1.5">
              {archived.map((d) => (
                <DeckRow key={d.id} deck={d} onClick={() => onPickDeck(d.id)} archived />
              ))}
            </div>
          </Section>
        )}

        <Section title="Dữ liệu">
          <div className="flex gap-2">
            <button className="btn flex-1" onClick={handleExport}>
              <IconDownload width={14} height={14} /> Xuất JSON
            </button>
            <button className="btn flex-1" onClick={() => fileRef.current?.click()}>
              <IconUpload width={14} height={14} /> Nhập JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = '';
              }}
            />
          </div>
          <p className="text-xs text-white/40 mt-2 leading-relaxed">
            Xuất sẽ tạo file JSON mang theo toàn bộ bộ câu hỏi. Nhập sẽ kiểm tra file và cảnh báo khi trùng ID.
          </p>
        </Section>
      </div>

      <button
        className="fixed bottom-6 right-5 z-30 w-14 h-14 rounded-full bg-accent text-white shadow-glow flex items-center justify-center active:scale-95 transition"
        style={{ bottom: 'calc(var(--safe-bottom, 0px) + 24px)' }}
        onClick={onNewDeck}
        aria-label="Bộ mới"
      >
        <IconPlus width={22} height={22} />
      </button>

      {pendingImport && (
        <ImportConflictModal
          conflicts={pendingImport.conflicts}
          totalIncoming={pendingImport.decks.length}
          onCancel={() => setPendingImport(null)}
          onSkip={() => confirmImport(false)}
          onReplace={() => confirmImport(true)}
        />
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-3 border ${accent ? 'bg-accent/10 border-accent/30' : 'bg-ink-700/60 border-ink-500/40'}`}>
      <div className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">{label}</div>
      <div className="text-2xl font-extrabold mt-1 tabular-nums">{value}</div>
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

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-ink-500/50 p-6 text-center text-sm text-white/40">{children}</div>;
}

function DeckRow({ deck, onClick, archived }: { deck: Deck; onClick: () => void; archived?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-2xl bg-ink-700/60 border border-ink-500/40 active:bg-ink-600 transition text-left ${archived ? 'opacity-60' : ''}`}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs text-white tracking-wider shrink-0"
        style={{ background: deck.color }}
      >
        {(deck.glyph || deck.name[0]).slice(0, 3)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">{deck.name}</div>
        <div className="text-xs text-white/50">{MODE_LABELS[deck.mode]} · {deck.cards.length} thẻ</div>
      </div>
      <div className="text-white/30 text-xs">›</div>
    </button>
  );
}
