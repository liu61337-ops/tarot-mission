import { useStore } from '@/context/app-store';
import type { Card } from '@/lib/tarot-api';
import type { Weather } from '@/lib/weather';

import { CARDS_ZH } from './cards-zh';
import { STRINGS, type Lang, type Strings } from './strings';

export { deviceLang, STRINGS, type Lang, type Strings } from './strings';

/** Current language and its strings. */
export function useT(): { t: Strings; lang: Lang } {
  const { lang } = useStore();
  return { t: STRINGS[lang], lang };
}

/** Card name in the current language (falls back to the English name). */
export function cardName(id: string, english: string, lang: Lang) {
  return lang === 'zh' ? (CARDS_ZH[id]?.[0] ?? english) : english;
}

/** Short Chinese keywords for a card (zh only). */
export function cardKeywordsZh(id: string, reversed: boolean): string | undefined {
  const row = CARDS_ZH[id];
  return row ? row[reversed ? 2 : 1] : undefined;
}

/** Display name for a card from the API, in the current language. */
export function nameOf(card: Pick<Card, 'name_short' | 'name'>, lang: Lang) {
  return cardName(card.name_short, card.name, lang);
}

/** "Clear · 52°F" / "晴朗 · 52°F". Older saved entries without a condition keep their saved label. */
export function weatherLabel(w: Weather, t: Strings) {
  if (w.kind === 'neutral') return t.weatherUnknown;
  if (!w.condition) return w.label;
  return `${t.conditions[w.condition]}${w.tempF != null ? ` · ${w.tempF}°F` : ''}`;
}

/** Weather notes are saved as a status code ('denied' / 'error'); older entries saved English text. */
export function weatherNoteText(note: string | undefined, t: Strings) {
  if (!note) return undefined;
  if (note === 'denied') return t.weatherDenied;
  if (note === 'error') return t.weatherError;
  return note;
}

export function localeOf(lang: Lang) {
  return lang === 'zh' ? 'zh-TW' : 'en-US';
}
