import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Small vibration helpers. They do nothing on web and never throw. */
const run = (fn: () => Promise<void>) => {
  if (Platform.OS === 'web') return;
  fn().catch(() => {});
};

const SHAKE_STYLES = [
  Haptics.ImpactFeedbackStyle.Light,
  Haptics.ImpactFeedbackStyle.Medium,
  Haptics.ImpactFeedbackStyle.Heavy,
];

export const haptics = {
  /** Each counted shake buzzes a little harder (1st light, 2nd medium, 3rd+ heavy). */
  shake: (count: number) => run(() => Haptics.impactAsync(SHAKE_STYLES[Math.min(count, 3) - 1] ?? SHAKE_STYLES[0])),
  /** Finger lands on a card in the fan. */
  touch: () => run(() => Haptics.selectionAsync()),
  /** A card is chosen and rises out of the fan. */
  pick: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  /** Today's card flips face up. */
  reveal: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};
