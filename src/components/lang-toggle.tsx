import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { useStore } from '@/context/app-store';
import { useT } from '@/i18n';
import { haptics } from '@/lib/haptics';

/** Small header button that switches between English and Traditional Chinese. */
export function LangToggle() {
  const { setLang } = useStore();
  const { t, lang } = useT();
  return (
    <Pressable
      onPress={() => {
        haptics.touch();
        setLang(lang === 'en' ? 'zh' : 'en');
      }}
      accessibilityRole="button"
      accessibilityLabel={t.langToggleLabel}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}>
      <Text style={styles.text}>{t.langToggle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    marginHorizontal: Spacing.three,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold,
    minWidth: 44,
    alignItems: 'center',
  },
  text: { color: Colors.gold, fontSize: 13, fontWeight: '600' },
});
