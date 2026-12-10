import { Pressable, StyleSheet, Text } from 'react-native';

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
      hitSlop={8}
      style={({ pressed }) => [styles.button, !soundOn && styles.off, pressed && { opacity: 0.6 }]}>
      <Text style={[styles.text, !soundOn && styles.textOff]}>♪</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 30,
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
