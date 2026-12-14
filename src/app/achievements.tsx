import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors, Column, Fonts, Spacing } from '@/constants/theme';
import { useStore } from '@/context/app-store';
import { useT } from '@/i18n';
import { getAchievements, getStreaks } from '@/lib/progress';

export default function AchievementsScreen() {
  const { entries, markAchievementsSeen } = useStore();
  const { t } = useT();
  const list = getAchievements(entries);
  const unlocked = list.filter((a) => a.unlocked);
  const streaks = getStreaks(entries);
  const unlockedKey = unlocked.map((a) => a.id).join(',');

  // Opening this screen counts as seeing every unlocked achievement, so the Today banner goes away.
  useEffect(() => {
    if (unlockedKey) markAchievementsSeen(unlockedKey.split(','));
  }, [unlockedKey, markAchievementsSeen]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.count}>{t.unlockedCount(unlocked.length, list.length)}</Text>
        <Text style={styles.sub}>
          {t.streakCurrent}: {t.days(streaks.current)} · {t.streakLongest}: {t.days(streaks.longest)}
        </Text>
      </View>
      {list.map((a) => {
        const [title, desc] = t.ach[a.id];
        const pct = a.goal > 0 ? a.progress / a.goal : 0;
        return (
          <View
            key={a.id}
            style={[styles.row, a.unlocked && styles.rowUnlocked]}
            accessible
            accessibilityLabel={`${title}. ${desc} ${a.unlocked ? t.unlocked : `${t.locked}, ${a.progress}/${a.goal}`}`}>
            <View style={[styles.badge, a.unlocked ? styles.badgeOn : styles.badgeOff]}>
              <Text style={[styles.badgeText, a.unlocked && { color: Colors.background }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {a.mark}
              </Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[styles.title, !a.unlocked && { color: Colors.muted }]}>{title}</Text>
              <Text style={styles.desc}>{desc}</Text>
              {a.goal > 1 && !a.unlocked ? (
                <View style={styles.progressRow}>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${Math.round(pct * 100)}%` }]} />
                  </View>
                  <Text style={styles.progressText}>
                    {a.progress}/{a.goal}
                  </Text>
                </View>
              ) : null}
            </View>
            {a.unlocked ? <Text style={styles.check}>✓</Text> : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { ...Column, padding: Spacing.four, gap: Spacing.two, paddingBottom: 60 },
  header: { gap: 4, marginBottom: Spacing.two },
  count: { fontFamily: Fonts?.serif, fontSize: 26, fontWeight: '700', color: Colors.text },
  sub: { fontSize: 13, color: Colors.muted },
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
  rowUnlocked: { borderColor: Colors.goldSoft },
  badge: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  badgeOn: { backgroundColor: Colors.gold },
  badgeOff: { borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed' },
  badgeText: { fontFamily: Fonts?.serif, fontSize: 18, fontWeight: '700', color: Colors.muted },
  title: { fontFamily: Fonts?.serif, fontSize: 18, fontWeight: '700', color: Colors.text },
  desc: { fontSize: 13, lineHeight: 18, color: Colors.muted },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginTop: 2 },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: Colors.surfaceHigh, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: Colors.gold, borderRadius: 3 },
  progressText: { fontSize: 12, color: Colors.muted, minWidth: 40, textAlign: 'right' },
  check: { color: Colors.success, fontSize: 18, fontWeight: '700' },
});
