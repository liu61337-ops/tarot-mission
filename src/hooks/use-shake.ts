import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

/** How far (in g) acceleration must move from resting 1 g to count as a shake. */
const THRESHOLD_G = 0.9;
const DEBOUNCE_MS = 250;

/**
 * Listens for shakes while `enabled` is true and calls `onShake` for every shake it detects
 * (keep shaking and it keeps firing). Shake needs no permission on most phones.
 */
export function useShake(enabled: boolean, onShake: () => void) {
  const [available, setAvailable] = useState<boolean | null>(Platform.OS === 'web' ? false : null);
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
    let last = 0;
    let appActive = AppState.currentState === 'active';

    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      if (!appActive) return;
      const delta = Math.abs(Math.sqrt(x * x + y * y + z * z) - 1);
      const now = Date.now();
      if (delta < THRESHOLD_G || now - last < DEBOUNCE_MS) return;
      last = now;
      onShakeRef.current();
    });
    const appSub = AppState.addEventListener('change', (s) => (appActive = s === 'active'));
    return () => {
      sub.remove();
      appSub.remove();
    };
  }, [enabled, available]);

  return { available };
}
