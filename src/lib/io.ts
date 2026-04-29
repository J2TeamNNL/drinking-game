import { z } from 'zod';
import type { Deck } from '@/types';
import { uid } from './utils';

const cardSchema = z.object({
  id: z.string().optional(),
  content: z.string().min(1),
  category: z.string().optional().default(''),
  punishment: z.string().optional().default(''),
  altPunishment: z.string().optional(),
  source: z.string().optional().default(''),
  minAge: z.number().optional(),
  suggestedPlayerCount: z.string().optional(),
});

const deckSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  description: z.string().optional().default(''),
  mode: z.string().optional().default('custom'),
  audience: z.array(z.string()).optional().default([]),
  minAge: z.number().optional().default(18),
  suggestedPlayerCount: z.string().optional().default('2+'),
  rules: z.string().optional().default(''),
  punishmentStyle: z.string().optional().default(''),
  altPunishmentStyle: z.string().optional(),
  source: z.string().optional().default('Imported'),
  archived: z.boolean().optional().default(false),
  color: z.string().optional().default('#ff2e63'),
  glyph: z.string().optional().default(''),
  createdAt: z.number().optional(),
  cards: z.array(cardSchema).optional().default([]),
});

const importSchema = z.object({
  version: z.number().optional(),
  exportedAt: z.string().optional(),
  decks: z.array(deckSchema),
});

export interface ParsedImport {
  decks: Deck[];
}

export async function parseImportFile(file: File): Promise<ParsedImport> {
  const text = await file.text();
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON file.');
  }
  const parsed = importSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error('Invalid format: ' + parsed.error.errors.map((e) => e.path.join('.') + ' ' + e.message).join('; '));
  }
  const decks: Deck[] = parsed.data.decks.map((d) => ({
    id: d.id || uid('deck'),
    name: d.name,
    description: d.description,
    mode: (d.mode || 'custom') as Deck['mode'],
    audience: (d.audience || []).filter((a): a is Deck['audience'][number] =>
      a === 'friends' || a === 'company' || a === 'couple',
    ),
    minAge: d.minAge,
    suggestedPlayerCount: d.suggestedPlayerCount,
    rules: d.rules,
    punishmentStyle: d.punishmentStyle,
    altPunishmentStyle: d.altPunishmentStyle,
    source: d.source,
    archived: d.archived,
    color: d.color,
    glyph: d.glyph || d.name.slice(0, 3).toUpperCase(),
    createdAt: d.createdAt || Date.now(),
    cards: (d.cards || []).map((c) => ({
      id: c.id || uid('c'),
      content: c.content,
      category: c.category,
      punishment: c.punishment,
      altPunishment: c.altPunishment,
      source: c.source,
      minAge: c.minAge,
      suggestedPlayerCount: c.suggestedPlayerCount,
    })),
  }));
  return { decks };
}

export function exportDecksAsFile(decks: Deck[]): void {
  const payload = { version: 1, exportedAt: new Date().toISOString(), decks };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `drinkgame-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
