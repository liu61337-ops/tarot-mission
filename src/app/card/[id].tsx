import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { TarotCard } from '@/components/tarot-card';
import { Body, StateMessage, Title } from '@/components/ui';
import { Colors, Column, Spacing } from '@/constants/theme';
import { useStore } from '@/context/app-store';
import { prettyDate } from '@/lib/dates';
import { cardKeywordsZh, localeOf, nameOf, useT } from '@/i18n';
import { DESC_ZH } from '@/i18n/desc-zh';
import { suitOf } from '@/lib/tarot-api';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cardById, entries, cardsStatus } = useStore();
  const { t, lang } = useT();
  const locale = localeOf(lang);
  const card = cardById(id);
  const past = entries.filter((e) => e.cardId === id);

  if (!card) {
    return cardsStatus === 'loading' ? (
      <StateMessage loading title={t.loadingCard} />
    ) : (
      <StateMessage icon="?" title={t.cardNotFound} />
    );
  }

  const name = nameOf(card, lang);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: name }} />
      <TarotCard cardId={card.name_short} name={name} width={200} style={{ alignSelf: 'center' }} />
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Title>{name}</Title>
        <Text style={styles.suit}>
          {lang === 'zh' ? `${card.name} · ` : ''}
          {t.suits[suitOf(card)]}
        </Text>
      </View>

      {lang === 'zh' ? (
        <>
          <Section label={t.keywordsUp} text={cardKeywordsZh(card.name_short, false) ?? ''} />
          <Section label={t.keywordsRev} text={cardKeywordsZh(card.name_short, true) ?? ''} />
          <Section label={t.theImage} text={DESC_ZH[card.name_short] ?? card.desc} />
          <Section
            label={t.originalText}
            text={`Upright: ${card.meaning_up}\n\nReversed: ${card.meaning_rev}\n\nThe image: ${card.desc}`}
            muted
          />
        </>
      ) : (
        <>
          <Section label={t.upright} text={card.meaning_up} />
          <Section label={t.reversedLabel} text={card.meaning_rev} />
          <Section label={t.theImage} text={card.desc} />
        </>
      )}

      <View style={{ gap: Spacing.two }}>
        <Text style={styles.label}>{t.yourDraws}</Text>
        {past.length === 0 ? (
          <Body muted>{t.notDrawnYet}</Body>
        ) : (
          past.map((e) => (
            <Pressable
              key={e.id}
              style={styles.row}
              onPress={() => router.push({ pathname: '/entry/[id]', params: { id: e.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${prettyDate(e.date, locale)}${e.reversed ? t.reversedSuffix : ''}, ${e.completedAt ? t.stampedShort.replace('✓ ', '') : t.drawnShort}`}
              accessibilityHint={t.a11y.openEntryHint}>
              <Text style={styles.rowText}>
                {prettyDate(e.date, locale)}
                {e.reversed ? t.reversedSuffix : ''}
              </Text>
              <Text style={styles.rowMeta}>{e.completedAt ? t.stampedShort : t.drawnShort} ›</Text>
            </Pressable>
          ))
        )}
      </View>
      <Text style={styles.credit}>{t.credit}</Text>
    </ScrollView>
  );
}

function Section({ label, text, muted }: { label: string; text: string; muted?: boolean }) {
  return (
    <View style={{ gap: Spacing.one }}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <Body muted={muted}>{text}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...Column, padding: Spacing.four, gap: Spacing.four, paddingBottom: 60 },
  suit: { color: Colors.muted, fontSize: 14 },
  label: { color: Colors.gold, letterSpacing: 2, fontSize: 12, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    padding: Spacing.three,
    borderRadius: 12,
  },
  rowText: { color: Colors.text },
  rowMeta: { color: Colors.muted },
  credit: { color: Colors.muted, fontSize: 11, lineHeight: 16 },
});
