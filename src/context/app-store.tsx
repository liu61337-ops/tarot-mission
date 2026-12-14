import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { deviceLang, type Lang } from '@/i18n/strings';
import { todayKey } from '@/lib/dates';
import { loadDevFlags, useDevFlags } from '@/lib/dev-flags';
import { preloadSounds, setSoundEnabled } from '@/lib/sound';
import { errorCode, type NetErrorCode } from '@/lib/net';
import { deletePhoto } from '@/lib/photos';
import { clearCachedCards, fetchAllCards, loadCachedCards, suitOf, type Card, type Suit } from '@/lib/tarot-api';
import type { Weather } from '@/lib/weather';

export type Mode = 'mission' | 'draw-only';

/** One day's draw. Completing the mission fills in photo/note/completedAt. */
export type Entry = {
  id: string;
  date: string; // YYYY-MM-DD local
  cardId: string;
  cardName: string;
  suit: Suit;
  reversed: boolean;
  mode: Mode;
  mission?: string;
  swapIndex?: number;
  weather?: Weather;
  weatherNote?: string;
  photoUri?: string;
  note?: string;
  completedAt?: string;
  /** Photo and note not saved yet, kept so they survive leaving the screen or closing the app. */
  draft?: { note: string; photoUri?: string };
};

export type CardsStatus = 'loading' | 'ready' | 'cached' | 'error';

type Store = {
  hydrated: boolean;
  mode: Mode;
  setMode: (m: Mode) => void;
  entries: Entry[];
  todayEntry?: Entry;
  addEntry: (e: Entry) => void;
  updateEntry: (id: string, patch: Partial<Entry>) => void;
  deleteEntry: (id: string) => void;
  cards: Card[];
  cardsStatus: CardsStatus;
  /** Why the deck failed to load (shown as a translated message). */
  cardsError?: NetErrorCode;
  isOffline: boolean;
  reloadCards: () => void;
  /** Dev panel only: forget the deck and load it again, like a first launch. Saved entries are kept. */
  reloadFromScratch: () => Promise<void>;
  cardById: (id: string) => Card | undefined;
  makeEntryFor: (card: Card, reversed: boolean) => Entry;
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Achievement ids the user has already been shown, so the unlock banner appears once. */
  seenAchievements: string[];
  markAchievementsSeen: (ids: string[]) => void;
  soundOn: boolean;
  setSoundOn: (on: boolean) => void;
};

const StoreContext = createContext<Store | null>(null);

type CardsResult = { cards: Card[]; status: CardsStatus; error?: NetErrorCode };

async function loadCards(): Promise<CardsResult> {
  try {
    return { cards: await fetchAllCards(), status: 'ready' };
  } catch (e) {
    const error = errorCode(e);
    const cached = await loadCachedCards().catch(() => null);
    return cached?.length ? { cards: cached, status: 'cached', error } : { cards: [], status: 'error', error };
  }
}

const ENTRIES_KEY = 'tarot:entries';
const MODE_KEY = 'tarot:mode';
const LANG_KEY = 'tarot:lang';
const SEEN_KEY = 'tarot:seen-achievements';
const SOUND_KEY = 'tarot:sound';

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [mode, setModeState] = useState<Mode>('mission');
  const [lang, setLangState] = useState<Lang>(deviceLang);
  const [seenAchievements, setSeenAchievements] = useState<string[]>([]);
  const [soundOn, setSoundOnState] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [cardsStatus, setCardsStatus] = useState<CardsStatus>('loading');
  const [cardsError, setCardsError] = useState<NetErrorCode>();
  const [netOffline, setNetOffline] = useState(false);
  const devFlags = useDevFlags();
  const isOffline = netOffline || devFlags.offline;
  const [today, setToday] = useState(todayKey());

  // Load saved data once on launch (and get the sound effects ready).
  useEffect(() => {
    preloadSounds();
    (async () => {
      try {
        const [rawEntries, rawMode, rawLang, rawSeen, rawSound] = await Promise.all([
          AsyncStorage.getItem(ENTRIES_KEY),
          AsyncStorage.getItem(MODE_KEY),
          AsyncStorage.getItem(LANG_KEY),
          AsyncStorage.getItem(SEEN_KEY),
          AsyncStorage.getItem(SOUND_KEY),
        ]);
        if (rawEntries) setEntries(JSON.parse(rawEntries));
        if (rawMode === 'mission' || rawMode === 'draw-only') setModeState(rawMode);
        if (rawLang === 'en' || rawLang === 'zh') setLangState(rawLang);
        if (rawSeen) setSeenAchievements(JSON.parse(rawSeen));
        if (rawSound === 'off') {
          setSoundOnState(false);
          setSoundEnabled(false);
        }
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  // Save whenever entries change (after the first load).
  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries)).catch(() => {});
  }, [entries, hydrated]);

  // Roll "today" over at midnight while the app is open.
  useEffect(() => {
    const t = setInterval(() => setToday(todayKey()), 60_000);
    return () => clearInterval(t);
  }, []);



  /** Fetch the deck; on failure fall back to the last cached copy. */
  const applyCards = useCallback((r: CardsResult) => {
    setCards(r.cards);
    setCardsError(r.error);
    setCardsStatus(r.status);
  }, []);

  const reloadCards = useCallback(() => {
    setCardsStatus('loading');
    loadCards().then(applyCards);
  }, [applyCards]);

  const reloadFromScratch = useCallback(async () => {
    await clearCachedCards();
    setCards([]);
    reloadCards();
  }, [reloadCards]);

  // Initial load (status already starts as 'loading'). Dev test switches load first so "offline at launch" can be simulated.
  useEffect(() => {
    loadDevFlags()
      .then(loadCards)
      .then(applyCards);
  }, [applyCards]);

  // Watch the connection. When it comes back and the deck never loaded (or is the offline copy), reload it automatically.
  const statusRef = useRef<CardsStatus>('loading');
  useEffect(() => {
    statusRef.current = cardsStatus;
  }, [cardsStatus]);
  const wasOffline = useRef(false);
  useEffect(
    () =>
      NetInfo.addEventListener((s) => {
        const offline = s.isConnected === false;
        setNetOffline(offline);
        if (wasOffline.current && !offline && statusRef.current !== 'ready' && statusRef.current !== 'loading') {
          loadCards().then(applyCards);
        }
        wasOffline.current = offline;
      }),
    [applyCards],
  );

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    AsyncStorage.setItem(MODE_KEY, m).catch(() => {});
  }, []);

  const setSoundOn = useCallback((on: boolean) => {
    setSoundOnState(on);
    setSoundEnabled(on);
    AsyncStorage.setItem(SOUND_KEY, on ? 'on' : 'off').catch(() => {});
  }, []);

  const markAchievementsSeen = useCallback((ids: string[]) => {
    setSeenAchievements((prev) => {
      const next = [...new Set([...prev, ...ids])];
      if (next.length === prev.length) return prev;
      AsyncStorage.setItem(SEEN_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(LANG_KEY, l).catch(() => {});
  }, []);

  const addEntry = useCallback((e: Entry) => setEntries((prev) => [e, ...prev]), []);

  const updateEntry = useCallback(
    (id: string, patch: Partial<Entry>) =>
      setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e))),
    [],
  );

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => {
      const target = prev.find((e) => e.id === id);
      deletePhoto(target?.photoUri);
      if (target?.draft?.photoUri !== target?.photoUri) deletePhoto(target?.draft?.photoUri);
      return prev.filter((e) => e.id !== id);
    });
  }, []);

  const cardById = useCallback((id: string) => cards.find((c) => c.name_short === id), [cards]);

  const makeEntryFor = useCallback(
    (card: Card, reversed: boolean): Entry => ({
      id: `${Date.now()}`,
      date: todayKey(),
      cardId: card.name_short,
      cardName: card.name,
      suit: suitOf(card),
      reversed,
      mode,
    }),
    [mode],
  );

  const todayEntry = entries.find((e) => e.date === today);

  const value = useMemo<Store>(
    () => ({
      hydrated,
      mode,
      setMode,
      entries,
      todayEntry,
      addEntry,
      updateEntry,
      deleteEntry,
      cards,
      cardsStatus,
      cardsError,
      isOffline,
      reloadCards,
      reloadFromScratch,
      cardById,
      makeEntryFor,
      lang,
      setLang,
      seenAchievements,
      markAchievementsSeen,
      soundOn,
      setSoundOn,
    }),
    [hydrated, mode, setMode, entries, todayEntry, addEntry, updateEntry, deleteEntry, cards, cardsStatus, cardsError, isOffline, reloadCards, reloadFromScratch, cardById, makeEntryFor, lang, setLang, seenAchievements, markAchievementsSeen, soundOn, setSoundOn],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore must be used inside AppStoreProvider');
  return s;
}
