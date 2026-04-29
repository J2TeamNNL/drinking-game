import Dexie, { type Table } from 'dexie';
import type { Deck } from '@/types';
import { SEED_DECKS } from './seed';

class DrinkGameDB extends Dexie {
  decks!: Table<Deck, string>;
  meta!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super('drinkgame');
    this.version(1).stores({
      decks: 'id, mode, archived, createdAt',
      meta: 'key',
    });
  }
}

export const db = new DrinkGameDB();

export async function ensureSeeded(): Promise<void> {
  const seededFlag = await db.meta.get('seeded');
  if (!seededFlag) {
    const count = await db.decks.count();
    if (count === 0) {
      await db.decks.bulkAdd(SEED_DECKS);
    }
    await db.meta.put({ key: 'seeded', value: true });
  }

  // Keep bundled seed decks synchronized with latest localized content.
  const seedVersion = await db.meta.get('seed_version');
  if (seedVersion?.value !== 2) {
    await db.decks.bulkPut(SEED_DECKS);
    await db.decks.delete('paranoia');
    await db.meta.put({ key: 'seed_version', value: 2 });
  }
}

export async function getAllDecks(): Promise<Deck[]> {
  return db.decks.orderBy('createdAt').reverse().toArray();
}

export async function putDeck(deck: Deck): Promise<void> {
  await db.decks.put({ ...deck, updatedAt: Date.now() });
}

export async function deleteDeckById(id: string): Promise<void> {
  await db.decks.delete(id);
}

export async function bulkPutDecks(decks: Deck[]): Promise<void> {
  await db.decks.bulkPut(decks);
}
