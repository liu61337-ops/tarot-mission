import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Banner, Body, Button } from '@/components/ui';
import { Colors, Column, Fonts, Spacing } from '@/constants/theme';
import { useStore } from '@/context/app-store';
import { useT } from '@/i18n';
import { failDeckOnce, setDevFlag, useDevFlags, type DevFlag } from '@/lib/dev-flags';

const ORDER: DevFlag[] = ['offline', 'apiError', 'slow', 'locationDenied', 'cameraDenied'];

/** Development-only panel for faking failures. Not reachable in production builds. */
export default function DevScreen() {
  const { t } = useT();
  const flags = useDevFlags();
  const { reloadCards, reloadFromScratch, cardsStatus } = useStore();
  const [notice, setNotice] = useState<string>();

  if (!__DEV__) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Body muted>{t.devIntro}</Body>
      <Button
        label={t.devDemo}
        onPress={async () => {
          ORDER.forEach((k) => setDevFlag(k, false));
          failDeckOnce();
          await reloadFromScratch();
          router.dismissTo('/deck');
        }}
      />
      <Text style={styles.desc}>{t.devDemoHint}</Text>
      {ORDER.map((k) => {
        const [title, desc] = t.devFlags[k];
        return (
          <View key={k} style={styles.row}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.desc}>{desc}</Text>
            </View>
            <Switch
              value={flags[k]}
              onValueChange={(v) => setDevFlag(k, v)}
              trackColor={{ false: Colors.border, true: Colors.danger }}
              thumbColor={Colors.text}
              accessibilityLabel={title}
            />
          </View>
        );
      })}
      <Text style={styles.status}>Deck status: {cardsStatus}</Text>
      <Button label={t.devReload} variant="ghost" onPress={reloadCards} />
      <Button
        label={t.devClearCache}
        variant="danger"
        onPress={async () => {
          await AsyncStorage.removeItem('tarot:cards-cache');
          setNotice(t.devClearedCache);
        }}
      />
      {notice ? <Banner text={notice} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { ...Column, padding: Spacing.four, gap: Spacing.three, paddingBottom: 60 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: { fontFamily: Fonts?.serif, fontSize: 18, fontWeight: '700', color: Colors.text },
  desc: { fontSize: 13, lineHeight: 18, color: Colors.muted },
  status: { fontSize: 12, color: Colors.muted, textAlign: 'center' },
});
