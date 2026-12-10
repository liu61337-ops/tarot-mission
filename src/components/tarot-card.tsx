import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';
import { useDevFlags } from '@/lib/dev-flags';
import { cardImageUrl } from '@/lib/tarot-api';

type Props = {
  cardId?: string;
  name?: string;
  reversed?: boolean;
  /** When false, shows the card back. Changing it to true plays the flip. */
  faceUp?: boolean;
  width?: number;
  dim?: boolean;
  style?: ViewStyle;
};

const RATIO = 1.72; // RWS scans are roughly 7:12

export function TarotCard({ cardId, name, reversed, faceUp = true, width = 220, dim, style }: Props) {
  const height = width * RATIO;
  const flip = useSharedValue(faceUp ? 1 : 0);
  // If the art can't load (offline, first time seeing this card), show the card's name instead of a blank face.
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const devOffline = useDevFlags().offline;
  const showFallback = !!cardId && (failedFor === cardId || devOffline);

  useEffect(() => {
    flip.value = withTiming(faceUp ? 1 : 0, { duration: 700 });
  }, [faceUp, flip]);

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${interpolate(flip.value, [0, 1], [0, 180])}deg` }],
    opacity: flip.value < 0.5 ? 1 : 0,
  }));
  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${interpolate(flip.value, [0, 1], [-180, 0])}deg` }],
    opacity: flip.value >= 0.5 ? 1 : 0,
  }));

  return (
    <View
      style={[{ width, height }, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={faceUp && name ? `${name}${reversed ? ', reversed' : ''}` : 'Face-down tarot card'}>
      <Animated.View style={[styles.face, styles.back, backStyle]}>
        <CardBack size={width} />
      </Animated.View>
      <Animated.View style={[styles.face, styles.front, frontStyle]}>
        {showFallback ? (
          <View style={[styles.fallback, dim && styles.dim]}>
            <Text style={[styles.fallbackStar, { fontSize: width * 0.22 }]} maxFontSizeMultiplier={1}>
              ✦
            </Text>
            {width >= 60 ? (
              <Text style={[styles.fallbackName, { fontSize: Math.max(9, width * 0.09) }]} numberOfLines={3} maxFontSizeMultiplier={1.2}>
                {name ?? ''}
              </Text>
            ) : null}
          </View>
        ) : cardId ? (
          <Image
            onError={() => setFailedFor(cardId)}
            source={{ uri: cardImageUrl(cardId, Math.round(width * 2)) }}
            style={[styles.image, reversed && styles.reversed, dim && styles.dim]}
            contentFit="cover"
            transition={200}
            cachePolicy="disk"
          />
        ) : null}
        {dim ? <View style={styles.dimOverlay} /> : null}
      </Animated.View>
    </View>
  );
}

export function CardBack({ size }: { size: number }) {
  return (
    <View style={styles.backInner}>
      <View style={styles.backBorder}>
        <Text style={[styles.backStar, { fontSize: size * 0.28 }]} maxFontSizeMultiplier={1}>
          ✦
        </Text>
        <Text style={[styles.backMoon, { fontSize: size * 0.12 }]} maxFontSizeMultiplier={1}>
          ☾ ✧ ☽
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: {
    ...StyleSheet.absoluteFill,
    borderRadius: 14,
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
  },
  front: { backgroundColor: Colors.surfaceHigh, borderWidth: 1, borderColor: Colors.goldSoft },
  back: { backgroundColor: Colors.surfaceHigh },
  image: { width: '100%', height: '100%' },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 8, backgroundColor: Colors.text },
  fallbackStar: { color: Colors.goldSoft },
  fallbackName: { color: Colors.background, fontFamily: Fonts?.serif, fontWeight: '700', textAlign: 'center' },
  reversed: { transform: [{ rotate: '180deg' }] },
  dim: { opacity: 0.35 },
  dimOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,11,31,0.55)' },
  backInner: { flex: 1, padding: 10, backgroundColor: '#211A45' },
  backBorder: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  backStar: { color: Colors.gold, fontFamily: Fonts?.serif },
  backMoon: { color: Colors.goldSoft, letterSpacing: 4 },
});
