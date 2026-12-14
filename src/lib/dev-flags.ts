import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/**
 * Development-only switches that fake failures, so every error / offline / denied state
 * can be tested (and filmed for the demo) without turning off Wi-Fi or changing phone settings.
 * In a production build `devFlag()` always returns false.
 */
export type DevFlag = 'offline' | 'apiError' | 'slow' | 'locationDenied' | 'cameraDenied';
export type DevFlags = Record<DevFlag, boolean>;

const KEY = 'tarot:dev-flags';
let flags: DevFlags = { offline: false, apiError: false, slow: false, locationDenied: false, cameraDenied: false };
const listeners = new Set<() => void>();

export async function loadDevFlags() {
  if (!__DEV__) return;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) flags = { ...flags, ...JSON.parse(raw) };
    listeners.forEach((l) => l());
  } catch {}
}

export function devFlag(k: DevFlag) {
  return __DEV__ && flags[k];
}

export function setDevFlag(k: DevFlag, value: boolean) {
  flags = { ...flags, [k]: value };
  AsyncStorage.setItem(KEY, JSON.stringify(flags)).catch(() => {});
  listeners.forEach((l) => l());
}

let failNextDeckLoad = false;
/** Make only the next deck request fail, so "Try again" then succeeds (for filming the error state). */
export function failDeckOnce() {
  failNextDeckLoad = __DEV__;
}
export function takeDeckFailure() {
  const fail = failNextDeckLoad;
  failNextDeckLoad = false;
  return fail;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Current flags; re-renders when one changes. */
export function useDevFlags(): DevFlags {
  return useSyncExternalStore(subscribe, () => flags, () => flags);
}
