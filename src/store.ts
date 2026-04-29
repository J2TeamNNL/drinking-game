import { create } from 'zustand';
import type { Deck } from './types';
import { bulkPutDecks, deleteDeckById, ensureSeeded, getAllDecks, putDeck } from './lib/db';

interface DeckStore {
  decks: Deck[];
  loaded: boolean;
  toast: string | null;
  load: () => Promise<void>;
  upsert: (deck: Deck) => Promise<void>;
  remove: (id: string) => Promise<void>;
  archive: (id: string) => Promise<void>;
  restore: (id: string) => Promise<void>;
  importMany: (decks: Deck[]) => Promise<{ added: number; replaced: number }>;
  setToast: (t: string | null) => void;
}

export const useDeckStore = create<DeckStore>((set, get) => ({
  decks: [],
  loaded: false,
  toast: null,
  async load() {
    await ensureSeeded();
    const decks = await getAllDecks();
    set({ decks, loaded: true });
  },
  async upsert(deck) {
    await putDeck(deck);
    set((s) => {
      const i = s.decks.findIndex((d) => d.id === deck.id);
      const next = s.decks.slice();
      if (i >= 0) next[i] = { ...deck, updatedAt: Date.now() };
      else next.unshift({ ...deck, updatedAt: Date.now() });
      return { decks: next };
    });
  },
  async remove(id) {
    await deleteDeckById(id);
    set((s) => ({ decks: s.decks.filter((d) => d.id !== id) }));
  },
  async archive(id) {
    const deck = get().decks.find((d) => d.id === id);
    if (!deck) return;
    await get().upsert({ ...deck, archived: true });
  },
  async restore(id) {
    const deck = get().decks.find((d) => d.id === id);
    if (!deck) return;
    await get().upsert({ ...deck, archived: false });
  },
  async importMany(incoming) {
    const cur = get().decks;
    const map = new Map(cur.map((d) => [d.id, d]));
    let added = 0;
    let replaced = 0;
    incoming.forEach((d) => {
      if (map.has(d.id)) replaced++;
      else added++;
      map.set(d.id, d);
    });
    const next = Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
    await bulkPutDecks(next);
    set({ decks: next });
    return { added, replaced };
  },
  setToast(t) {
    set({ toast: t });
    if (t) {
      window.setTimeout(() => {
        if (get().toast === t) set({ toast: null });
      }, 2000);
    }
  },
}));
