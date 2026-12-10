import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Colors, Fonts, Spacing } from '@/constants/theme';

export function Title({ children, style }: { children: ReactNode; style?: object }) {
  return (
    <Text style={[styles.title, style]} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: object }) {
  return <Text style={[styles.body, muted && { color: Colors.muted }, style]}>{children}</Text>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  style,
  hint,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
  style?: ViewStyle;
  /** What happens when pressed (read by VoiceOver / TalkBack). */
  hint?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.primary,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.dangerBtn,
        (pressed || disabled) && { opacity: 0.6 },
        style,
      ]}>
      <Text
        style={[
          styles.buttonText,
          variant === 'primary' && { color: Colors.background },
          variant === 'danger' && { color: Colors.danger },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, hint }: { label: string; selected?: boolean; onPress: () => void; hint?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && { color: Colors.background }]}>{label}</Text>
    </Pressable>
  );
}

/** Loading / error / empty message block with an optional action. */
export function StateMessage({
  icon,
  title,
  message,
  loading,
  action,
}: {
  icon?: string;
  title: string;
  message?: string;
  loading?: boolean;
  action?: { label: string; onPress: () => void; hint?: string };
}) {
  return (
    <View style={styles.state}>
      {loading ? <ActivityIndicator color={Colors.gold} /> : icon ? (
        <Text style={styles.stateIcon} accessibilityElementsHidden importantForAccessibility="no">
          {icon}
        </Text>
      ) : null}
      <Text style={styles.stateTitle}>{title}</Text>
      {message ? <Body muted style={{ textAlign: 'center' }}>{message}</Body> : null}
      {action ? <Button label={action.label} onPress={action.onPress} hint={action.hint} variant="ghost" /> : null}
    </View>
  );
}

export function Banner({ text, tone = 'info' }: { text: string; tone?: 'info' | 'warn' }) {
  return (
    <View style={[styles.banner, tone === 'warn' && { borderColor: Colors.danger }]}>
      <Text style={styles.bannerText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: Fonts?.serif, fontSize: 28, color: Colors.text, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, color: Colors.text },
  button: {
    paddingVertical: 14,
    paddingHorizontal: Spacing.four,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  primary: { backgroundColor: Colors.gold },
  ghost: { borderWidth: 1, borderColor: Colors.gold },
  dangerBtn: { borderWidth: 1, borderColor: Colors.danger },
  buttonText: { color: Colors.gold, fontSize: 16, fontWeight: '600' },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: Colors.gold, borderColor: Colors.gold },
  chipText: { color: Colors.text, fontSize: 13, fontWeight: '500' },
  state: { alignItems: 'center', gap: Spacing.two, padding: Spacing.five },
  stateIcon: { fontSize: 40, color: Colors.gold },
  stateTitle: { fontFamily: Fonts?.serif, fontSize: 20, color: Colors.text, textAlign: 'center' },
  banner: {
    borderWidth: 1,
    borderColor: Colors.goldSoft,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: Spacing.two + 2,
  },
  bannerText: { color: Colors.muted, fontSize: 13, lineHeight: 18 },
});
