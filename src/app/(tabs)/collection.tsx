import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StreakCalendar, StreakSummary } from '@/components/streak-calendar';
import { TarotCard } from '@/components/tarot-card';
import { Chip, StateMessage } from '@/components/ui';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useStore, type Entry } from '@/context/app-store';
import { MAX_LIST_WIDTH, useLayout } from '@/hooks/use-layout';
import { monthLabel, prettyDate } from '@/lib/dates';
import { cardName, localeOf, useT } from '@/i18n';
import { type Suit } from '@/lib/tarot-api';

const SUITS: (Suit | 'all')[] = ['all', 'major', 'wands', 'cups', 'swords', 'pentacles'];

export default function CollectionScreen() {
  const { entries, hydrated } = useStore();
  const { t, lang } = useT();
  const locale = localeOf(lang);
  const { wide, bySize, tileWidth } = useLayout();
  const columns = bySize(2, 3, 4);
  const [suit, setSuit] = useState<Suit | 'all'>('all');
  const [month, setMonth] = useState<string | 'all'>('all');

  const months = useMemo(() => [...new Set(entries.map((e) => e.date.slice(0, 7)))], [entries]);
  const filtered = entries.filter(
    (e) => (suit === 'all' || e.suit === suit) && (month === 'all' || e.date.startsWith(month)),
  );
  const completed = entries.filter((e) => e.completedAt).length;

  if (!hydrated) return <StateMessage loading title={t.openingCollection} />;

  if (entries.length === 0) {
    return (
      <StateMessage
        icon="✧"
        title={t.emptyTitle}
        message={t.emptyMessage}
        action={{ label: t.goToday, onPress: () => router.navigate('/') }}
      />
    );
  }

  const filters = (
    <View style={{ gap: Spacing.two }}>
      <Text style={[styles.summary, { marginTop: Spacing.two }]}>{t.summary(entries.length, completed)}</Text>
      <ChipRow wrap={wide}>
        {SUITS.map((s) => (
          <Chip key={s} label={s === 'all' ? t.allSuits : t.suits[s]} selected={suit === s} onPress={() => setSuit(s)} hint={t.a11y.filterHint} />
        ))}
      </ChipRow>
      {months.length > 1 ? (
        <ChipRow wrap={wide}>
          <Chip label={t.allMonths} selected={month === 'all'} onPress={() => setMonth('all')} hint={t.a11y.filterHint} />
          {months.map((m) => (
            <Chip key={m} label={monthLabel(`${m}-01`, locale)} selected={month === m} onPress={() => setMonth(m)} hint={t.a11y.filterHint} />
          ))}
        </ChipRow>
      ) : null}
    </View>
  );

  return (
    <FlatList
      data={filtered}
      keyExtractor={(e) => e.id}
      key={columns} // a list can't change its column count in place
      numColumns={columns}
      columnWrapperStyle={{ gap: Spacing.three }}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        wide ? (
          // Wide screens: stats and filters beside the calendar.
          <View style={styles.wideHeader}>
            <View style={{ flex: 1, gap: Spacing.two }}>
              <StreakSummary entries={entries} />
              {filters}
            </View>
            <View style={styles.wideCalendar}>
              <StreakCalendar entries={entries} />
            </View>
          </View>
        ) : (
          <View style={{ gap: Spacing.two, marginBottom: Spacing.two }}>
            <StreakSummary entries={entries} />
            <StreakCalendar entries={entries} />
            {filters}
          </View>
        )
      }
      ListEmptyComponent={<StateMessage icon="☾" title={t.noMatchTitle} message={t.noMatchMessage} />}
      renderItem={({ item }) => <EntryTile entry={item} width={tileWidth(columns, Spacing.three)} />}
    />
  );
}

/** Filter chips: one scrolling row on phones, wrapped onto several lines where there's room. */
function ChipRow({ wrap, children }: { wrap: boolean; children: ReactNode }) {
  if (wrap) return <View style={[styles.chips, { flexDirection: 'row', flexWrap: 'wrap' }]}>{children}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {children}
    </ScrollView>
  );
}

function EntryTile({ entry, width }: { entry: Entry; width: number }) {
  const { t, lang } = useT();
  const locale = localeOf(lang);
  const name = cardName(entry.cardId, entry.cardName, lang);
  return (
    <Pressable
      style={[styles.tile, { width }]}
      onPress={() => router.push({ pathname: '/entry/[id]', params: { id: entry.id } })}
      accessibilityRole="button"
      accessibilityHint={t.a11y.openEntryHint}
      accessibilityLabel={`${name}, ${prettyDate(entry.date, locale)}${entry.completedAt ? t.missionDoneA11y : ''}`}>
      {entry.photoUri ? (
        <View>
          <Image source={{ uri: entry.photoUri }} style={styles.photo} contentFit="cover" />
          <TarotCard cardId={entry.cardId} reversed={entry.reversed} width={44} style={styles.miniCard} />
        </View>
      ) : (
        <View style={styles.cardWrap}>
          <TarotCard cardId={entry.cardId} name={name} reversed={entry.reversed} width={96} />
        </View>
      )}
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.meta}>
        {prettyDate(entry.date, locale)} {entry.completedAt ? '· ✓' : entry.mode === 'draw-only' ? `· ${t.readingOnly}` : ''}
      </Text>
      {entry.note ? (
        <Text style={styles.note} numberOfLines={2}>
          “{entry.note}”
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wideHeader: { flexDirection: 'row', gap: Spacing.four, alignItems: 'flex-start', marginBottom: Spacing.two },
  wideCalendar: { width: '44%', maxWidth: 440 },
  list: { width: '100%', maxWidth: MAX_LIST_WIDTH, alignSelf: 'center', padding: Spacing.three, gap: Spacing.three },
  summary: { color: Colors.muted, fontSize: 13 },
  chips: { gap: Spacing.two },
  tile: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: Spacing.two,
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  photo: { width: '100%', aspectRatio: 1, borderRadius: 10 },
  miniCard: { position: 'absolute', right: 6, bottom: 6 },
  cardWrap: { alignItems: 'center', paddingVertical: 6, aspectRatio: 1, justifyContent: 'center' },
  name: { fontFamily: Fonts?.serif, color: Colors.text, fontSize: 15, marginTop: 4 },
  meta: { color: Colors.muted, fontSize: 12 },
  note: { color: Colors.text, fontSize: 12, fontStyle: 'italic' },
});
