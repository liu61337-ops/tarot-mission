import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useStore } from '@/context/app-store';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';

/** Header button that turns sound effects on or off (saved between launches). */
export function SoundToggle() {
  const { soundOn, setSoundOn } = useStore();
  const { t } = useT();
  return (
    <Pressable
      onPress={() => {
        haptics.touch();
        setSoundOn(!soundOn);
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: soundOn }}
      accessibilityLabel={soundOn ? t.soundOnLabel : t.soundOffLabel}
      accessibilityHint={t.a11y.soundHint}
      hitSlop={8}
      style={({ pressed }) => [styles.target, pressed && { opacity: 0.6 }]}>
      {/* 44pt touch area around a smaller pill */}
      <View style={[styles.button, !soundOn && styles.off]}>
        <Text style={[styles.text, !soundOn && styles.textOff]} maxFontSizeMultiplier={1.3}>
          ♪
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  button: {
    width: 40,
    height: 32,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { borderColor: Colors.border },
  text: { color: Colors.gold, fontSize: 15, fontWeight: '700' },
  textOff: { color: Colors.muted, textDecorationLine: 'line-through' },
});
