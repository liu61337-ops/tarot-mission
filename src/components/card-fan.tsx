import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { CardBack } from '@/components/tarot-card';
import { Colors } from '@/constants/theme';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';

const COUNT = 9;
const CARD_W = 74;
const CARD_H = CARD_W * 1.72;
const SPREAD_DEG = 6; // angle between neighbouring cards
const PIVOT = 260; // fan rotates around a point this far below each card's centre

type Props = {
  /** Index of the chosen card, or null while the user is still choosing. */
  picked: number | null;
  /** Called when the user taps a card. */
  onSelect: (index: number) => void;
  /** Changes on every detected shake, which makes the fan wobble. */
  shakeTick: number;
  /** 0–1: how close the shake is to choosing a card. Makes the fan glow. */
  shakeLevel: number;
  disabled?: boolean;
};

export const FAN_SIZE = COUNT;

/** A fan of face-down cards. Tap one to choose it, or shake the phone to let one fall out. */
export function CardFan({ picked, onSelect, shakeTick, shakeLevel, disabled }: Props) {
  const glow = useSharedValue(0);

  useEffect(() => {
    glow.set(withTiming(shakeLevel, { duration: 200 }));
  }, [shakeLevel, glow]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.get(),
    transform: [{ scale: 0.8 + glow.get() * 0.4 }],
  }));

  return (
    <View style={styles.fan} accessibilityRole="adjustable" accessibilityLabel="Fan of face-down tarot cards">
      <Animated.View style={[styles.glow, glowStyle]} pointerEvents="none" />
      {Array.from({ length: COUNT }, (_, i) => (
        <FanCard
          key={i}
          index={i}
          picked={picked}
          onSelect={onSelect}
          shakeTick={shakeTick}
          disabled={disabled || picked !== null}
        />
      ))}
    </View>
  );
}

function FanCard({
  index,
  picked,
  onSelect,
  shakeTick,
  disabled,
}: {
  index: number;
  picked: number | null;
  onSelect: (i: number) => void;
  shakeTick: number;
  disabled?: boolean;
}) {
  const { t } = useT();
  const baseAngle = (index - (COUNT - 1) / 2) * SPREAD_DEG;
  const angle = useSharedValue(0);
  const lift = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);
  const wiggle = useSharedValue(0);
  // Latest `picked`, so a late finger-lift never drops the chosen card back into the fan.
  const pickedRef = useRef(picked);
  useEffect(() => {
    pickedRef.current = picked;
  }, [picked]);

  // Fan opens out when it first appears.
  useEffect(() => {
    opacity.set(withDelay(index * 40, withTiming(1, { duration: 250 })));
    angle.set(withDelay(150, withSpring(baseAngle, { damping: 14, stiffness: 120 })));
  }, [angle, opacity, baseAngle, index]);

  // Each shake makes the fan wobble, odd and even cards in opposite directions.
  useEffect(() => {
    if (shakeTick === 0) return;
    wiggle.set(withSequence(
      withTiming(1, { duration: 70 }),
      withTiming(-1, { duration: 140 }),
      withTiming(0, { duration: 90 }),
    ));
    lift.set(withSequence(withTiming(-6 - Math.random() * 10, { duration: 90 }), withTiming(0, { duration: 160 })));
  }, [shakeTick, wiggle, lift]);

  // The chosen card straightens up and rises; the rest drop away.
  // This is only the look: the Today screen moves on with its own timer, not an animation callback.
  useEffect(() => {
    if (picked === null) return;
    if (picked === index) {
      angle.set(withTiming(0, { duration: 450 }));
      scale.set(withTiming(1.35, { duration: 450 }));
      lift.set(withTiming(-70, { duration: 450 }));
    } else {
      opacity.set(withTiming(0, { duration: 300 }));
      lift.set(withTiming(60, { duration: 350 }));
    }
  }, [picked, index, angle, scale, lift, opacity]);

  const style = useAnimatedStyle(() => {
    const dir = index % 2 === 0 ? 1 : -1;
    return {
      opacity: opacity.get(),
      zIndex: picked === index ? 100 : index,
      transform: [
        { translateY: PIVOT },
        { rotate: `${angle.get() + wiggle.get() * 4 * dir}deg` },
        { translateY: -PIVOT + lift.get() },
        { scale: scale.get() },
      ],
    };
  });

  return (
    <Animated.View style={[styles.card, style]}>
      <Pressable
        style={StyleSheet.absoluteFill}
        disabled={disabled}
        onPress={() => onSelect(index)}
        onPressIn={() => {
          if (!disabled) haptics.touch();
          if (!disabled) lift.set(withTiming(-16, { duration: 120 }));
        }}
        onPressOut={() => {
          if (!disabled && pickedRef.current === null) lift.set(withTiming(0, { duration: 160 }));
        }}
        accessibilityRole="button"
        accessibilityLabel={t.a11y.chooseCard(index + 1, COUNT)}
        accessibilityHint={t.a11y.chooseCardHint}>
        <View style={styles.cardInner}>
          <CardBack size={CARD_W} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fan: {
    width: 330,
    height: CARD_H + 110,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },
  glow: {
    position: 'absolute',
    bottom: 40 + CARD_H / 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(217,180,90,0.6)',
    boxShadow: '0 0 90px 70px rgba(217,180,90,0.45)',
  },

  card: {
    position: 'absolute',
    bottom: 40,
    width: CARD_W,
    height: CARD_H,
  },
  cardInner: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.goldSoft,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
});
