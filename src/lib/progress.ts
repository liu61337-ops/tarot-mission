import type { Entry } from '@/context/app-store';
import { todayKey } from '@/lib/dates';

/** Shift a YYYY-MM-DD key by whole days, in local time. */
export function addDays(key: string, n: number) {
  const [y, m, d] = key.split('-').map(Number);
  return todayKey(new Date(y, m - 1, d + n));
}

export type Streaks = {
  /** Days in a row ending today (or yesterday, if today isn't drawn yet, so the streak isn't "lost" in the morning). */
  current: number;
  longest: number;
  drawnToday: boolean;
};

export function getStreaks(entries: Entry[], today = todayKey()): Streaks {
  const days = new Set(entries.map((e) => e.date));
  const drawnToday = days.has(today);

  let current = 0;
  let d = drawnToday ? today : addDays(today, -1);
  while (days.has(d)) {
    current += 1;
    d = addDays(d, -1);
  }

  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of [...days].sort()) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = day;
  }
  return { current, longest, drawnToday };
}

export type AchievementId =
  | 'first-draw'
  | 'first-stamp'
  | 'streak-3'
  | 'streak-7'
  | 'streak-30'
  | 'reversed'
  | 'all-suits'
  | 'photos-10'
  | 'majors'
  | 'full-deck';

export type Achievement = {
  id: AchievementId;
  /** Short mark shown in the badge. */
  mark: string;
  progress: number;
  goal: number;
  unlocked: boolean;
};

/** Every achievement with its progress, worked out from the saved draws. */
export function getAchievements(entries: Entry[], today = todayKey()): Achievement[] {
  const stamped = entries.filter((e) => e.completedAt);
  const withPhoto = stamped.filter((e) => e.photoUri);
  const uniqueCards = new Set(entries.map((e) => e.cardId));
  const majors = [...uniqueCards].filter((id) => id.startsWith('ar')).length;
  const suits = new Set(entries.map((e) => e.suit)).size;
  const reversed = entries.filter((e) => e.reversed).length;
  const { longest } = getStreaks(entries, today);

  const list: [AchievementId, string, number, number][] = [
    ['first-draw', '✦', entries.length, 1],
    ['first-stamp', '✓', stamped.length, 1],
    ['streak-3', '3', longest, 3],
    ['streak-7', '7', longest, 7],
    ['streak-30', '30', longest, 30],
    ['reversed', '∿', reversed, 1],
    ['all-suits', '◆', suits, 5],
    ['photos-10', '▣', withPhoto.length, 10],
    ['majors', '22', majors, 22],
    ['full-deck', '78', uniqueCards.size, 78],
  ];
  return list.map(([id, mark, progress, goal]) => ({
    id,
    mark,
    progress: Math.min(progress, goal),
    goal,
    unlocked: progress >= goal,
  }));
}
