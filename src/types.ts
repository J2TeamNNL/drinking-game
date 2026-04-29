export type Audience = 'friends' | 'company' | 'couple';

export type DeckMode =
  | 'truth-or-dare'
  | 'never-have-i-ever'
  | 'most-likely-to'
  | 'couples'
  | 'icebreaker'
  | 'paranoia'
  | 'custom';

export interface Card {
  id: string;
  content: string;
  category: string;
  punishment: string;
  altPunishment?: string;
  source: string;
  minAge?: number;
  suggestedPlayerCount?: string;
}

export interface Deck {
  id: string;
  name: string;
  description: string;
  mode: DeckMode;
  audience: Audience[];
  minAge: number;
  suggestedPlayerCount: string;
  rules: string;
  punishmentStyle: string;
  altPunishmentStyle?: string;
  source: string;
  archived: boolean;
  color: string;
  glyph: string;
  createdAt: number;
  updatedAt?: number;
  cards: Card[];
}

export const MODE_LABELS: Record<DeckMode, string> = {
  'truth-or-dare': 'Thật hay Thách',
  'never-have-i-ever': 'Tôi Chưa Bao Giờ',
  'most-likely-to': 'Ai Khả Năng Cao Nhất',
  couples: 'Cặp Đôi',
  icebreaker: 'Team Building',
  paranoia: 'Hoang Mang',
  custom: 'Tùy Chỉnh',
};

export const MODE_OPTIONS = (Object.entries(MODE_LABELS) as [DeckMode, string][]).map(
  ([value, label]) => ({ value, label }),
);

export const AUDIENCE_LABELS: Record<Audience, string> = {
  friends: 'Bạn Bè',
  company: 'Công Ty',
  couple: 'Cặp Đôi',
};
