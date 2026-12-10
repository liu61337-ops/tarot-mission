import { Pressable, StyleSheet, Text, View } from 'react-native';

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
      accessibilityHint={t.a11y.langHint}
      hitSlop={8}
      style={({ pressed }) => [styles.target, pressed && { opacity: 0.6 }]}>
      {/* 44pt touch area around a smaller pill */}
      <View style={styles.pill}>
        <Text style={styles.text}>{t.langToggle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: { marginRight: Spacing.two, minHeight: 44, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  pill: {
    paddingHorizontal: 10,
    minHeight: 32,
    minWidth: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: Colors.gold, fontSize: 13, fontWeight: '600' },
});
