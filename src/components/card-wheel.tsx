import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { CardBack } from '@/components/tarot-card';
import { Colors } from '@/constants/theme';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';

const CARD_W = 62;
const CARD_H = CARD_W * 1.72;
const RADIUS = 520; // the wheel's centre sits this far below each card's centre
const STEP = 2.7; // degrees between neighbouring cards
const TOP = 96; // room above the arc for the chosen card to rise
const HEIGHT = TOP + CARD_H + 90;
const CENTER_LIFT = 18; // how far the middle card rises above the arc
const CENTER_GROW = 0.12; // and how much bigger it gets
const VISIBLE_DEG = 48; // cards further round than this are off screen
const toDeg = 180 / Math.PI;

/** Rotation that puts the nearest card exactly in the middle. */
const snapRotation = (r: number, count: number) => {
  'worklet';
  const mid = (count - 1) / 2;
  const i = Math.max(0, Math.min(count - 1, Math.round(mid - r / STEP)));
  return (mid - i) * STEP;
};

/** How much a card at angle `a` counts as the middle one: 1 = exactly in the middle, 0 = a neighbour. */
const closeness = (a: number) => {
  'worklet';
  return Math.max(0, 1 - Math.abs(a) / (STEP * 0.9));
};

type Props = {
  /** Number of cards on the wheel (the whole deck). */
  count: number;
  /** Index of the chosen card, or null while choosing. */
  picked: number | null;
  onSelect: (index: number) => void;
  /** Changes when the deck is shuffled: plays the gather-and-deal animation. */
  shuffleKey: number;
  disabled?: boolean;
};

/** Small deterministic pseudo-random number in [0, 1) for card `i` (stable across renders). */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * All the face-down cards on a wide arc. Swipe left/right to turn it, tap a card to choose it.
 * A shake shuffle gathers the cards into a messy pile and deals them back out.
 */
export function CardWheel({ count, picked, onSelect, shuffleKey, disabled }: Props) {
  const { t } = useT();
  const { width } = useWindowDimensions();
  const maxRot = ((count - 1) / 2) * STEP;
  const rot = useSharedValue(snapRotation(0, count)); // wheel rotation in degrees
  const gather = useSharedValue(1); // 0 = spread on the arc, 1 = piled in the middle (starts piled, then deals out)
  const [center, setCenter] = useState(Math.round((count - 1) / 2));
  const lastTick = useRef(0);

  // Deal the cards out when the wheel first appears.
  useEffect(() => {
    gather.set(withDelay(150, withSpring(0, { damping: 16, stiffness: 90 })));
  }, [gather]);

  // Shuffle: pile up, toss, pile up again, then deal back out (and recentre).
  useEffect(() => {
    if (shuffleKey === 0) return;
    rot.set(withTiming(snapRotation(0, count), { duration: 500 }));
    gather.set(
      withSequence(
        withTiming(1, { duration: 280 }),
        withTiming(0.55, { duration: 160 }),
        withTiming(1, { duration: 200 }),
        withSpring(0, { damping: 15, stiffness: 95 }),
      ),
    );
  }, [shuffleKey, rot, gather, count]);

  // Track which card is in the middle: a light "click" as each one passes (like a picker),
  // and the screen reader reads the middle card's position.
  const onCenterChange = useCallback((idx: number) => {
    setCenter(idx);
    const now = Date.now();
    if (now - lastTick.current > 45) {
      lastTick.current = now;
      haptics.touch();
    }
  }, []);
  useAnimatedReaction(
    () => Math.min(count - 1, Math.max(0, Math.round(-rot.get() / STEP + (count - 1) / 2))),
    (idx, prev) => {
      if (prev !== null && idx !== prev) scheduleOnRN(onCenterChange, idx);
    },
  );

  const pan = usePanGesture({
    enabled: !disabled,
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    onUpdate: (e) => {
      'worklet';
      rot.set(Math.max(-maxRot, Math.min(maxRot, rot.get() + (e.changeX / RADIUS) * toDeg)));
    },
    onDeactivate: (e) => {
      'worklet';
      // Momentum: carry on in the flick direction, then settle with one card exactly in the middle.
      const v = (e.velocityX / RADIUS) * toDeg;
      const target = snapRotation(Math.max(-maxRot, Math.min(maxRot, rot.get() + v * 0.35)), count);
      rot.set(withSpring(target, { velocity: v, damping: 22, stiffness: 140 }));
    },
  });

  // Tap: work out which card is under the finger from its angle around the wheel's centre.
  // (One tap gesture for the whole wheel, competing with the swipe, so a swipe never counts as a tap.)
  const cx = width / 2;
  const pivotY = TOP + CARD_H / 2 + RADIUS;
  const mid = (count - 1) / 2;
  const tap = useTapGesture({
    enabled: !disabled && picked === null,
    maxDistance: 10,
    onActivate: (e) => {
      'worklet';
      const dx = e.x - cx;
      const dy = pivotY - e.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dx, dy) * toDeg;

      // Each card overlaps the one to its left, so go from right to left and take the first card
      // that is really under the finger (the middle one is a little bigger and higher).
      const from = Math.min(count - 1, Math.ceil((angle - rot.get()) / STEP + mid) + 2);
      for (let i = from; i >= Math.max(0, from - 6); i--) {
        const a = (i - mid) * STEP + rot.get();
        if (Math.abs(a) > VISIBLE_DEG) continue;
        const c = closeness(a);
        const half = (1 + CENTER_GROW * c) / 2;
        const x = dist * Math.sin((angle - a) / toDeg);
        const y = dist * Math.cos((angle - a) / toDeg) - RADIUS - CENTER_LIFT * c;
        if (Math.abs(x) <= CARD_W * half && Math.abs(y) <= CARD_H * half) {
          scheduleOnRN(onSelect, i);
          return;
        }
      }
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  const turn = (cards: number) => rot.set(withTiming(snapRotation(rot.get() - cards * STEP, count), { duration: 180 }));

  return (
    <View
      style={[styles.wheel, { width }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={t.a11y.wheelLabel(center + 1, count)}
      accessibilityHint={t.a11y.wheelHint}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate' }]}
      onAccessibilityAction={(e) => {
        if (disabled) return;
        if (e.nativeEvent.actionName === 'increment') turn(1);
        if (e.nativeEvent.actionName === 'decrement') turn(-1);
        if (e.nativeEvent.actionName === 'activate') onSelect(center);
      }}>
      <GestureDetector gesture={gesture}>
        <View style={StyleSheet.absoluteFill} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {Array.from({ length: count }, (_, i) => (
            <WheelCard
              key={i}
              index={i}
              count={count}
              left={width / 2 - CARD_W / 2}
              rot={rot}
              gather={gather}
              picked={picked}
            />
          ))}
        </View>
      </GestureDetector>
    </View>
  );
}

function WheelCard({
  index,
  count,
  left,
  rot,
  gather,
  picked,
}: {
  index: number;
  count: number;
  left: number;
  rot: SharedValue<number>;
  gather: SharedValue<number>;
  picked: number | null;
}) {
  const base = (index - (count - 1) / 2) * STEP;
  // Where this card lands in the shuffle pile (stable per card).
  const pileX = (rand(index, 1) - 0.5) * 150;
  const pileY = -30 - rand(index, 2) * 70;
  const pileAngle = (rand(index, 3) - 0.5) * 70;

  const lift = useSharedValue(0);
  const scale = useSharedValue(1);
  const straighten = useSharedValue(0);
  const fade = useSharedValue(1);

  // The chosen card rises and straightens; the rest drop away.
  useEffect(() => {
    if (picked === null) return;
    if (picked === index) {
      straighten.set(withTiming(1, { duration: 450 }));
      scale.set(withTiming(1.35, { duration: 450 }));
      lift.set(withTiming(-80, { duration: 450 }));
    } else {
      fade.set(withTiming(0, { duration: 300 }));
      lift.set(withTiming(60, { duration: 350 }));
    }
  }, [picked, index, lift, scale, straighten, fade]);

  const style = useAnimatedStyle(() => {
    const a = base + rot.get();
    const g = gather.get();
    const s = straighten.get();
    const onArc = Math.abs(a) < VISIBLE_DEG;
    // The middle card rises and grows a little, but stays tucked in its place in the deck.
    const c = closeness(a) * (1 - g) * (1 - s);
    const angle = (a * (1 - g) + pileAngle * g) * (1 - s);
    return {
      opacity: (onArc || g > 0.05 ? 1 : 0) * fade.get(),
      zIndex: picked === index ? 1000 : index,
      transform: [
        { translateX: pileX * g * (1 - s) },
        { translateY: RADIUS },
        { rotate: `${angle}deg` },
        { translateY: -RADIUS + pileY * g * (1 - s) - CENTER_LIFT * c + lift.get() },
        { scale: scale.get() + CENTER_GROW * c },
      ],
    };
  });

  // The gold light is part of the card itself, so it always moves with it and never shows alone.
  const lightStyle = useAnimatedStyle(() => {
    // Off while the cards are piled up; the small bounce as they settle doesn't make it flicker.
    const spread = Math.max(0, 1 - Math.max(0, gather.get() - 0.1) * 4);
    return { opacity: closeness(base + rot.get()) * spread * (1 - straighten.get()) };
  });

  return (
    <Animated.View style={[styles.card, { left }, style]} pointerEvents="none">
      <Animated.View style={[styles.halo, lightStyle]} />
      <View style={styles.cardInner}>
        <CardBack />
      </View>
      <Animated.View style={[styles.litEdge, lightStyle]} />
    </Animated.View>
  );
}

export const WHEEL_HEIGHT = HEIGHT;

const styles = StyleSheet.create({
  wheel: { height: HEIGHT, overflow: 'hidden', alignSelf: 'center' },
  card: { position: 'absolute', top: TOP, width: CARD_W, height: CARD_H },
  // Light behind the card...
  halo: {
    ...StyleSheet.absoluteFill,
    borderRadius: 7,
    boxShadow: '0 0 6px 2px rgba(242,223,166,0.8), 0 0 26px 8px rgba(217,180,90,0.6)',
  },
  // ...and a lit edge and soft sheen on the card, so it still reads as glowing under its neighbours.
  litEdge: {
    ...StyleSheet.absoluteFill,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#F2DFA6',
    backgroundColor: 'rgba(242,223,166,0.06)',
  },
  cardInner: {
    flex: 1,
    borderRadius: 7,
    overflow: 'hidden',
    // A dark edge separates overlapping cards; the gold frame is part of the picture.
    borderWidth: 1,
    borderColor: Colors.background,
    boxShadow: '0 3px 8px rgba(0,0,0,0.45)',
  },
});
