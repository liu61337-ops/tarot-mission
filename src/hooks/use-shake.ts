import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { haptics } from '@/lib/haptics';
import { sound } from '@/lib/sound';

/** How far (in g) acceleration must move from resting 1 g to count as a shake. */
const THRESHOLD_G = 0.9;
const DEBOUNCE_MS = 250;
/** Shakes needed within the window to "shuffle". */
export const SHAKES_NEEDED = 3;
const WINDOW_MS = 1500;

/**
 * Listens for shakes while `enabled` is true, and calls `onShake` after a few quick shakes.
 * Shake needs no permission on most phones; the Draw button is always the fallback.
 */
export function useShake(enabled: boolean, onShake: () => void) {
  const [available, setAvailable] = useState<boolean | null>(Platform.OS === 'web' ? false : null);
  const [progress, setProgress] = useState(0);
  const onShakeRef = useRef(onShake);
  useEffect(() => {
    onShakeRef.current = onShake;
  }, [onShake]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    Accelerometer.isAvailableAsync()
      .then(setAvailable)
      .catch(() => setAvailable(false));
  }, []);

  useEffect(() => {
    if (!enabled || !available) return;
    let hits: number[] = [];
    let last = 0;
    let appActive = AppState.currentState === 'active';

    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      if (!appActive) return;
      const delta = Math.abs(Math.sqrt(x * x + y * y + z * z) - 1);
      const now = Date.now();
      if (delta < THRESHOLD_G || now - last < DEBOUNCE_MS) return;
      last = now;
      hits = [...hits.filter((t) => now - t < WINDOW_MS), now];
      setProgress(hits.length);
      haptics.shake(hits.length);
      sound.shake();
      if (hits.length >= SHAKES_NEEDED) {
        hits = [];
        setProgress(0);
        onShakeRef.current();
      }
    });
    const appSub = AppState.addEventListener('change', (s) => (appActive = s === 'active'));
    return () => {
      sub.remove();
      appSub.remove();
      setProgress(0);
    };
  }, [enabled, available]);

  return { available, progress };
}
