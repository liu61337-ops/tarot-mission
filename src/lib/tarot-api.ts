import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchJson, NetError } from '@/lib/net';

/** One card as returned by https://tarotapi.dev (docs: https://github.com/ekelen/tarot-api). */
export type Card = {
  name_short: string;
  name: string;
  type: 'major' | 'minor';
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  value_int: number;
  meaning_up: string;
  meaning_rev: string;
  desc: string;
};

export type Suit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';

const API_URL = 'https://tarotapi.dev/api/v1/cards';
const CACHE_KEY = 'tarot:cards-cache';

/** Fetch all 78 cards. Throws a readable error on HTTP or parse failure. */
export async function fetchAllCards(): Promise<Card[]> {
  // fetchJson checks the status before parsing (a bad request returns an HTML 404 page, not JSON) and times out after 10s.
  const data = await fetchJson<{ nhits: number; cards: Card[] }>(API_URL, { source: 'tarot' });
  if (!data?.cards?.length) throw new NetError('bad-data', 'Tarot API returned no cards');
  const cards = data.cards.map((c) => ({ ...c, value_int: Number(c.value_int) })).sort(sortCards);
  AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cards)).catch(() => {});
  return cards;
}

/** Last successful API response, so the deck still works offline. */
export async function loadCachedCards(): Promise<Card[] | null> {
  const raw = await AsyncStorage.getItem(CACHE_KEY);
  return raw ? (JSON.parse(raw) as Card[]) : null;
}

export const clearCachedCards = () => AsyncStorage.removeItem(CACHE_KEY);

const SUIT_ORDER: Suit[] = ['major', 'wands', 'cups', 'swords', 'pentacles'];

export function suitOf(card: Pick<Card, 'type' | 'suit'>): Suit {
  return card.type === 'major' ? 'major' : (card.suit ?? 'major');
}

function sortCards(a: Card, b: Card) {
  const s = SUIT_ORDER.indexOf(suitOf(a)) - SUIT_ORDER.indexOf(suitOf(b));
  return s !== 0 ? s : a.value_int - b.value_int;
}

export const SUIT_LABEL: Record<Suit, string> = {
  major: 'Major Arcana',
  wands: 'Wands',
  cups: 'Cups',
  swords: 'Swords',
  pentacles: 'Pentacles',
};

/** Meanings are long 1910 English; show the first clause as a short summary. */
export function shortMeaning(text: string, max = 110) {
  const first = text.split(/[;.]/)[0].trim();
  return first.length > max ? first.slice(0, max - 1).trimEnd() + '…' : first;
}

// ---- Public-domain Rider-Waite-Smith (1909) scans on Wikimedia Commons ----

const MAJOR_FILES = [
  'Fool', 'Magician', 'High_Priestess', 'Empress', 'Emperor', 'Hierophant', 'Lovers', 'Chariot',
  'Strength', 'Hermit', 'Wheel_of_Fortune', 'Justice', 'Hanged_Man', 'Death', 'Temperance',
  'Devil', 'Tower', 'Star', 'Moon', 'Sun', 'Judgement', 'World',
];
const SUIT_FILES: Record<string, string> = { wa: 'Wands', cu: 'Cups', sw: 'Swords', pe: 'Pents' };
const RANK_NUM: Record<string, number> = { ac: 1, pa: 11, kn: 12, qu: 13, ki: 14 };

/** Map an API card ID like "ar07" or "cuqu" to its Commons image URL. */
export function cardImageUrl(id: string, width = 400) {
  let file: string;
  if (id.startsWith('ar')) {
    const n = Number(id.slice(2));
    file = `RWS_Tarot_${String(n).padStart(2, '0')}_${MAJOR_FILES[n]}.jpg`;
  } else {
    const rank = id.slice(2);
    const n = RANK_NUM[rank] ?? Number(rank);
    file = `${SUIT_FILES[id.slice(0, 2)]}${String(n).padStart(2, '0')}.jpg`;
  }
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=${width}`;
}
