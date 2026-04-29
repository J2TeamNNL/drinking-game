export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function classNames(...xs: Array<string | false | null | undefined>): string {
  return xs.filter(Boolean).join(' ');
}

export function normalizeContent(s: string): string {
  return (s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,!?;:'"()[\]{}]/g, '');
}

/** Fuzzy match: returns map of cardId -> ids matching the same normalized content. */
export function findDuplicates(cards: { id: string; content: string }[]): Record<string, string[]> {
  const buckets: Record<string, string[]> = {};
  for (const c of cards) {
    const k = normalizeContent(c.content);
    if (!k) continue;
    (buckets[k] ||= []).push(c.id);
  }
  const out: Record<string, string[]> = {};
  for (const ids of Object.values(buckets)) {
    if (ids.length > 1) {
      for (const id of ids) out[id] = ids.filter((x) => x !== id);
    }
  }
  return out;
}
