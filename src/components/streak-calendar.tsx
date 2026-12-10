import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, Spacing } from '@/constants/theme';
import type { Entry } from '@/context/app-store';
import { localeOf, useT } from '@/i18n';
import { monthLabel, prettyDate, todayKey } from '@/lib/dates';
import { getAchievements, getStreaks } from '@/lib/progress';

/** Three stats: current streak, longest streak, achievements (taps through to the Achievements screen). */
export function StreakSummary({ entries }: { entries: Entry[] }) {
  const { t } = useT();
  const streaks = getStreaks(entries);
  const ach = getAchievements(entries);
  const unlocked = ach.filter((a) => a.unlocked).length;
  return (
    <View style={styles.summary}>
      <Stat label={t.streakCurrent} value={t.days(streaks.current)} highlight={streaks.current > 1} />
      <View style={styles.divider} />
      <Stat label={t.streakLongest} value={t.days(streaks.longest)} />
      <View style={styles.divider} />
      <Pressable
        style={({ pressed }) => [styles.stat, pressed && { opacity: 0.6 }]}
        onPress={() => router.push('/achievements')}
        accessibilityRole="button"
        accessibilityHint={t.a11y.achievementsHint}
        accessibilityLabel={`${t.achievementsShort}: ${t.unlockedCount(unlocked, ach.length)}`}>
        <Text style={styles.statValue}>
          {unlocked}/{ach.length} ›
        </Text>
        <Text style={styles.statLabel}>{t.achievementsShort}</Text>
      </Pressable>
    </View>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[styles.statValue, highlight && { color: Colors.gold }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** Month calendar: outlined = drawn, filled gold = mission stamped. Tap a day to open its entry. */
export function StreakCalendar({ entries }: { entries: Entry[] }) {
  const { t, lang } = useT();
  const locale = localeOf(lang);
  const today = todayKey();
  const [month, setMonth] = useState(() => today.slice(0, 7)); // YYYY-MM

  const byDate = useMemo(() => {
    const map = new Map<string, Entry>();
    for (const e of entries) if (!map.has(e.date)) map.set(e.date, e);
    return map;
  }, [entries]);

  const [y, m] = month.split('-').map(Number);
  const firstWeekday = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);

  const shift = (n: number) => {
    const d = new Date(y, m - 1 + n, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const isCurrentMonth = month === today.slice(0, 7);

  return (
    <View style={styles.calendar}>
      <View style={styles.calHeader}>
        <Pressable onPress={() => shift(-1)} hitSlop={10} accessibilityRole="button" accessibilityLabel={t.prevMonth} style={styles.navBtn}>
          <Text style={styles.nav}>‹</Text>
        </Pressable>
        <Text style={styles.monthTitle}>{monthLabel(`${month}-01`, locale)}</Text>
        <Pressable
          onPress={() => shift(1)}
          disabled={isCurrentMonth}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t.nextMonth}
          style={[styles.navBtn, isCurrentMonth && { opacity: 0.3 }]}>
          <Text style={styles.nav}>›</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        {t.weekdays.map((w, i) => (
          <Text key={i} style={[styles.cell, styles.weekday]}>
            {w}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((day, i) => {
          if (!day) return <View key={i} style={styles.dayCell} />;
          const key = `${month}-${String(day).padStart(2, '0')}`;
          const entry = byDate.get(key);
          const stamped = !!entry?.completedAt;
          const isToday = key === today;
          const status = entry ? (stamped ? t.legendStamped : t.legendDrawn) : '';
          return (
            <Pressable
              key={i}
              style={styles.dayCell}
              disabled={!entry}
              accessibilityHint={entry ? t.a11y.dayHint : undefined}
              onPress={() => entry && router.push({ pathname: '/entry/[id]', params: { id: entry.id } })}
              accessibilityRole={entry ? 'button' : 'text'}
              accessibilityLabel={t.dayA11y(prettyDate(key, locale), status)}>
              <View
                style={[
                  styles.dot,
                  entry && styles.dotDrawn,
                  stamped && styles.dotStamped,
                  isToday && !entry && styles.dotToday,
                ]}>
                <Text maxFontSizeMultiplier={1.4} style={[styles.dayNum, stamped && { color: Colors.background, fontWeight: '700' }, !entry && !isToday && { color: Colors.muted }]}>
                  {day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.legend}>
        <View style={[styles.legendDot, styles.dotDrawn]} />
        <Text style={styles.legendText}>{t.legendDrawn}</Text>
        <View style={[styles.legendDot, styles.dotStamped, { marginLeft: Spacing.three }]} />
        <Text style={styles.legendText}>{t.legendStamped}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.three,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2, minHeight: 44, justifyContent: 'center' },
  statValue: { fontFamily: Fonts?.serif, fontSize: 22, fontWeight: '700', color: Colors.text },
  statLabel: { fontSize: 11, color: Colors.muted },
  divider: { width: 1, alignSelf: 'stretch', backgroundColor: Colors.border },
  calendar: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  calHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  nav: { color: Colors.gold, fontSize: 24, lineHeight: 28 },
  monthTitle: { fontFamily: Fonts?.serif, fontSize: 20, fontWeight: '700', color: Colors.text },
  row: { flexDirection: 'row' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.2857%', alignItems: 'center', justifyContent: 'center', paddingVertical: 3 },
  dayCell: { width: '14.2857%', minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  weekday: { color: Colors.muted, fontSize: 11, textAlign: 'center' },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  dotDrawn: { borderColor: Colors.gold },
  dotStamped: { backgroundColor: Colors.gold, borderColor: Colors.gold },
  dotToday: { borderColor: Colors.muted, borderStyle: 'dashed' },
  dayNum: { color: Colors.text, fontSize: 13 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  legendDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1 },
  legendText: { color: Colors.muted, fontSize: 12 },
});
