import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { TarotCard } from '@/components/tarot-card';
import { Body, Button, StateMessage, Title } from '@/components/ui';
import { Colors, Column, Fonts, Spacing } from '@/constants/theme';
import { useStore } from '@/context/app-store';
import { prettyDate } from '@/lib/dates';
import { missionText } from '@/constants/missions';
import { cardName, localeOf, useT, weatherLabel } from '@/i18n';
import { WEATHER_ICON } from '@/lib/weather';

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { entries, deleteEntry } = useStore();
  const { t, lang } = useT();
  const entry = entries.find((e) => e.id === id);

  if (!entry) return <StateMessage icon="?" title={t.entryDeleted} />;

  const name = cardName(entry.cardId, entry.cardName, lang);
  const mission = missionText(entry, lang);

  const remove = () => {
    const doDelete = () => {
      deleteEntry(entry.id);
      router.back();
    };
    if (Platform.OS === 'web') {
      if (window.confirm(t.deleteConfirmWeb)) doDelete();
      return;
    }
    Alert.alert(t.deleteTitle, t.deleteMessage, [
      { text: t.cancel, style: 'cancel' },
      { text: t.delete, style: 'destructive', onPress: doDelete },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {entry.photoUri ? (
        <Image source={{ uri: entry.photoUri }} style={styles.photo} contentFit="cover" accessibilityLabel={t.photoA11y} />
      ) : null}

      <View style={styles.header}>
        <TarotCard cardId={entry.cardId} name={name} reversed={entry.reversed} width={90} />
        <View style={{ flex: 1, gap: 4 }}>
          <Title style={{ fontSize: 22 }}>{name}</Title>
          <Text style={styles.meta}>
            {prettyDate(entry.date, localeOf(lang))}
            {entry.reversed ? t.reversedSuffix : ''}
          </Text>
          {entry.weather ? (
            <Text style={styles.meta}>
              {WEATHER_ICON[entry.weather.kind]} {weatherLabel(entry.weather, t)}
            </Text>
          ) : null}
          <Text style={[styles.meta, entry.completedAt && { color: Colors.success }]}>
            {entry.completedAt ? t.missionStamped : entry.mission ? t.missionNotDone : t.readingOnlyFull}
          </Text>
        </View>
      </View>

      {mission ? (
        <View style={{ gap: 4 }}>
          <Text style={styles.label}>{t.missionLabel}</Text>
          <Text style={styles.mission}>{mission}</Text>
        </View>
      ) : null}

      {entry.note ? (
        <View style={{ gap: 4 }}>
          <Text style={styles.label}>{t.noteLabel}</Text>
          <Body>“{entry.note}”</Body>
        </View>
      ) : null}

      <View style={{ gap: Spacing.two, marginTop: Spacing.three }}>
        {entry.mission ? (
          <Button
            label={entry.completedAt ? t.editPhotoNote : t.completeMission}
            hint={t.a11y.completeHint}
            variant={entry.completedAt ? 'ghost' : 'primary'}
            onPress={() =>
              router.push({ pathname: '/complete', params: { id: entry.id, edit: entry.completedAt ? '1' : undefined } })
            }
          />
        ) : null}
        <Button
          label={t.viewMeaning}
          hint={t.a11y.openCardHint}
          variant="ghost"
          onPress={() => router.push({ pathname: '/card/[id]', params: { id: entry.cardId } })}
        />
        <Button label={t.deleteEntry} hint={t.a11y.deleteHint} variant="danger" onPress={remove} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { ...Column, padding: Spacing.four, gap: Spacing.four, paddingBottom: 60 },
  photo: { width: '100%', maxWidth: 420, alignSelf: 'center', aspectRatio: 1, borderRadius: 16 },
  header: { flexDirection: 'row', gap: Spacing.three, alignItems: 'center' },
  meta: { color: Colors.muted, fontSize: 13 },
  label: { color: Colors.gold, letterSpacing: 2, fontSize: 12, fontWeight: '700' },
  mission: { fontFamily: Fonts?.serif, color: Colors.text, fontSize: 18, lineHeight: 26 },
});
