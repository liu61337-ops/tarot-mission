import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import Animated, { ZoomIn } from 'react-native-reanimated';

import { CardWheel } from '@/components/card-wheel';
import { TarotCard } from '@/components/tarot-card';
import { Banner, Body, Button, Chip, StateMessage, Title } from '@/components/ui';
import { missionFor, missionText } from '@/constants/missions';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useStore, type Entry, type Mode } from '@/context/app-store';
import { cardKeywordsZh, cardName, useT, weatherLabel, weatherNoteText } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { sound } from '@/lib/sound';
import { getAchievements, getStreaks } from '@/lib/progress';
import { setDevFlag, useDevFlags, type DevFlag } from '@/lib/dev-flags';
import { useLayout } from '@/hooks/use-layout';
import { useShake } from '@/hooks/use-shake';
import { shortMeaning } from '@/lib/tarot-api';
import { getTodayWeather, WEATHER_ICON } from '@/lib/weather';

const DECK_SIZE = 78;

/** A fresh random order of the 78 cards (Fisher–Yates). */
function shuffledOrder() {
  const a = Array.from({ length: DECK_SIZE }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function TodayScreen() {
  const store = useStore();
  const { wide, contentWidth } = useLayout();
  const { hydrated, mode, setMode, todayEntry, cards, cardsStatus, cardsError, isOffline } = store;
  const { t, lang } = useT();
  const devFlags = useDevFlags();
  const activeDevFlags = __DEV__ ? (Object.keys(devFlags) as DevFlag[]).filter((k) => devFlags[k]) : [];
  const [drawing, setDrawing] = useState(false);
  /** Which fan card was chosen (by tap or by shake), and whether the big card is on screen. */
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [revealing, setRevealing] = useState(false);
  /** The face-down deck on the wheel, as a shuffled order of card indexes. */
  const [order, setOrder] = useState(shuffledOrder);
  const [shuffleKey, setShuffleKey] = useState(0);

  const canDraw = hydrated && !todayEntry && !drawing && cards.length > 0;
  const choosing = canDraw && pickedIndex === null && !revealing;

  /** Add weather + mission to an entry (Mission mode only). */
  const withMission = useCallback(async (entry: Entry): Promise<Entry> => {
    const result = await getTodayWeather();
    return {
      ...entry,
      mode: 'mission',
      weather: result.weather,
      weatherNote: result.status === 'ok' ? undefined : result.status,
      mission: missionFor(entry.cardId, result.weather.kind, entry.reversed),
      swapIndex: 0,
    };
  }, []);

  const draw = useCallback(async (slot?: number) => {
    if (!canDraw) return;
    setDrawing(true);
    try {
      // The wheel is a shuffled deck: the slot you tap is the card you get.
      const card = slot != null ? cards[order[slot] % cards.length] : cards[Math.floor(Math.random() * cards.length)];
      const reversed = Math.random() < 0.25;
      let entry = store.makeEntryFor(card, reversed);
      if (mode === 'mission') entry = await withMission(entry);
      store.addEntry(entry);
      haptics.reveal();
      sound.reveal();
      // The card flips without moving focus, so tell screen-reader users which card they drew.
      AccessibilityInfo.announceForAccessibility(t.a11y.revealed(cardName(card.name_short, card.name, lang), reversed));
    } finally {
      setDrawing(false);
      setRevealing(false);
      setPickedIndex(null);
    }
  }, [canDraw, cards, order, mode, store, withMission, t, lang]);

  /** Tap a card, or shake to let a random one fall out. Either way the same card animation plays. */
  const pick = useCallback(
    (index: number) => {
      if (!choosing) return;
      haptics.pick();
      sound.pick();
      setPickedIndex(index);
      // Plain JS timers drive the reveal, so it always happens even if an animation is interrupted:
      // the card rises (~0.5s), then shows big and face-down, then flips.
      setTimeout(() => {
        setRevealing(true);
        setTimeout(() => draw(index), 450);
      }, 500);
    },
    [choosing, draw],
  );
  const pickRandom = useCallback(() => pick(Math.floor(Math.random() * DECK_SIZE)), [pick]);

  /**
   * A shake (or the Shuffle button): new random order + the gather-and-deal animation.
   * Keep shaking and it keeps shuffling (at most every ~0.9s so the animation can play).
   * Shuffling never picks a card: you always choose by hand.
   */
  const lastShuffle = useRef(0);
  const shuffleDeck = useCallback(() => {
    if (!choosing) return;
    const now = Date.now();
    if (now - lastShuffle.current < 900) return;
    lastShuffle.current = now;
    setOrder(shuffledOrder());
    setShuffleKey((k) => k + 1);
  }, [choosing]);

  /** Every shake: the rustle keeps going (and the deck keeps shuffling) for as long as you shake. */
  const onShake = useCallback(() => {
    if (!choosing) return;
    sound.shaking();
    haptics.shake(2);
    shuffleDeck();
  }, [choosing, shuffleDeck]);
  const onShufflePress = useCallback(() => {
    if (!choosing) return;
    sound.shaking(900);
    haptics.shake(2);
    shuffleDeck();
  }, [choosing, shuffleDeck]);

  const shake = useShake(choosing, onShake);

  const changeMode = async (m: Mode) => {
    setMode(m);
    // Switching to Mission after a draw-only draw: generate today's mission now.
    if (m === 'mission' && todayEntry && !todayEntry.mission) {
      setDrawing(true);
      const updated = await withMission(todayEntry);
      store.updateEntry(todayEntry.id, updated);
      setDrawing(false);
    }
  };

  const swap = () => {
    if (!todayEntry?.mission) return;
    const next = (todayEntry.swapIndex ?? 0) + 1;
    haptics.touch();
    store.updateEntry(todayEntry.id, {
      swapIndex: next,
      mission: missionFor(todayEntry.cardId, todayEntry.weather?.kind ?? 'neutral', todayEntry.reversed, next),
    });
  };

  const resetToday = () => {
    if (!todayEntry) return;
    if (Platform.OS === 'web') {
      store.deleteEntry(todayEntry.id);
      return;
    }
    Alert.alert(t.resetTitle, t.resetMessage, [
      { text: t.cancel, style: 'cancel' },
      { text: t.reset, style: 'destructive', onPress: () => store.deleteEntry(todayEntry.id) },
    ]);
  };

  if (!hydrated || (cardsStatus === 'loading' && !todayEntry)) {
    return <StateMessage loading title={t.shuffling} />;
  }

  const devLink = __DEV__ ? (
    <Pressable onPress={() => router.push('/dev')} style={styles.devReset} accessibilityRole="button" accessibilityLabel={t.devLink}>
      <Text style={styles.devResetText}>{t.devLink}</Text>
    </Pressable>
  ) : null;
  const devBanner = activeDevFlags.length ? (
    <View style={styles.devBanner}>
      <Text style={styles.devBannerText}>{t.devActive(activeDevFlags.map((k) => t.devFlags[k][0]).join(', '))}</Text>
      <Pressable onPress={() => activeDevFlags.forEach((k) => setDevFlag(k, false))} accessibilityRole="button" hitSlop={8}>
        <Text style={styles.devBannerAction}>{t.devAllOff}</Text>
      </Pressable>
    </View>
  ) : null;

  if (cardsStatus === 'error' && !todayEntry) {
    const code = isOffline ? 'offline' : (cardsError ?? 'server');
    return (
      <ScrollView contentContainerStyle={[styles.container, { flexGrow: 1, justifyContent: 'center' }]}>
        {devBanner}
        <StateMessage
          icon="☁︎"
          title={code === 'offline' ? t.offlineTitle : code === 'timeout' ? t.timeoutTitle : t.deckErrorTitle}
          message={t.netErrors[code]}
          action={{ label: t.tryAgain, onPress: store.reloadCards, hint: t.a11y.tryAgainHint }}
        />
        {devLink}
      </ScrollView>
    );
  }

  const card = todayEntry ? store.cardById(todayEntry.cardId) : undefined;
  const meaningEn = card ? (todayEntry?.reversed ? card.meaning_rev : card.meaning_up) : undefined;
  const meaning =
    todayEntry && lang === 'zh'
      ? cardKeywordsZh(todayEntry.cardId, todayEntry.reversed)
      : meaningEn
        ? shortMeaning(meaningEn).replace(/([^…])$/, '$1.')
        : undefined;
  const displayName = todayEntry ? cardName(todayEntry.cardId, todayEntry.cardName, lang) : undefined;
  const mission = todayEntry ? missionText(todayEntry, lang) : undefined;
  const showMission = mode === 'mission' && todayEntry;
  // Newly unlocked achievements (not yet seen) and today's streak, shown after the card is drawn.
  const newAch = todayEntry
    ? getAchievements(store.entries).filter((a) => a.unlocked && !store.seenAchievements.includes(a.id))
    : [];
  const streak = getStreaks(store.entries).current;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {devBanner}
      <View style={styles.modeRow} accessibilityRole="radiogroup">
        <Chip label={t.modeMission} selected={mode === 'mission'} onPress={() => changeMode('mission')} hint={t.a11y.modeHint} />
        <Chip label={t.modeDrawOnly} selected={mode === 'draw-only'} onPress={() => changeMode('draw-only')} hint={t.a11y.modeHint} />
      </View>

      {cardsStatus === 'cached' ? <Banner text={isOffline || cardsError === 'offline' ? t.offlineBanner : t.serverBanner} /> : null}

      {!todayEntry && !revealing ? (
        <>
          <View style={styles.center}>
            <Title style={styles.centerText}>{t.chooseTitle}</Title>
            <Body muted style={styles.centerText}>
              {shake.available ? t.chooseHintShake : t.chooseHint}
            </Body>
          </View>
          <CardWheel
            count={DECK_SIZE}
            width={contentWidth}
            picked={pickedIndex}
            onSelect={pick}
            shuffleKey={shuffleKey}
            disabled={!choosing}
          />
          <View style={styles.wheelActions}>
            <Pressable
              onPress={onShufflePress}
              disabled={!choosing}
              style={styles.pickForMe}
              accessibilityRole="button"
              accessibilityLabel={t.shuffle}
              accessibilityHint={t.a11y.shuffleHint}>
              <Text style={styles.link}>{t.shuffle}</Text>
            </Pressable>
            <Text style={styles.linkDivider} accessibilityElementsHidden importantForAccessibility="no">
              ·
            </Text>
            <Pressable
              onPress={pickRandom}
              disabled={!choosing}
              style={styles.pickForMe}
              accessibilityRole="button"
              accessibilityLabel={t.pickForMe}
              accessibilityHint={t.a11y.pickForMeHint}>
              <Text style={styles.link}>{t.pickForMe}</Text>
            </Pressable>
          </View>
        </>
      ) : (
        // Phone: card on top, details below. Wide screens: side by side.
        <View style={[styles.result, wide && styles.resultWide]}>
          <Animated.View entering={revealing ? ZoomIn.duration(400) : undefined}>
            <TarotCard
              cardId={todayEntry?.cardId}
              name={displayName}
              reversed={todayEntry?.reversed}
              faceUp={!!todayEntry}
              width={wide ? 280 : 210}
            />
          </Animated.View>
          <View style={[styles.details, wide && styles.detailsWide]}>
            {!todayEntry ? (
              revealing ? (
                <Body muted style={styles.centerText}>
                  {mode === 'mission' ? t.readingSky : t.revealing}
                </Body>
              ) : null
            ) : (
              <View style={styles.center}>
                <Title style={styles.centerText}>{displayName}</Title>
                {todayEntry.reversed ? <Text style={styles.reversedTag}>{t.reversed}</Text> : null}
                {meaning ? <Body style={styles.centerText}>{meaning}</Body> : null}
                <Pressable
                  onPress={() => router.push({ pathname: '/card/[id]', params: { id: todayEntry.cardId } })}
                  style={styles.linkTarget}
                  accessibilityRole="link"
                  accessibilityLabel={t.readFull.replace(' ›', '')}
                  accessibilityHint={t.a11y.readMeaningHint}>
                  <Text style={styles.link}>{t.readFull}</Text>
                </Pressable>
              </View>
            )}

            {newAch.length ? (
              <View style={styles.achBanner} accessibilityRole="summary">
                <View style={styles.achBadge}>
                  <Text style={styles.achBadgeText} numberOfLines={1} maxFontSizeMultiplier={1.2} accessibilityElementsHidden importantForAccessibility="no">
                    {newAch[0].mark}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.achLabel} numberOfLines={1}>
                    {t.unlockedBanner.toUpperCase()}
                  </Text>
                  <Text style={styles.achTitle}>
                    {t.ach[newAch[0].id][0]}
                    {newAch.length > 1 ? ` · ${t.moreUnlocked(newAch.length - 1)}` : ''}
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push('/achievements')}
                  accessibilityRole="button"
                  accessibilityHint={t.a11y.achievementsHint}
                  style={styles.achAction}>
                  <Text style={styles.link}>{t.view}</Text>
                </Pressable>
                <Pressable
                  onPress={() => store.markAchievementsSeen(newAch.map((a) => a.id))}
                  accessibilityRole="button"
                  accessibilityLabel={t.dismiss}
                  hitSlop={10}
                  style={styles.achAction}>
                  <Text style={styles.achClose}>×</Text>
                </Pressable>
              </View>
            ) : null}

            {showMission ? (
              <View style={styles.missionBox}>
                <View style={styles.missionHeader}>
                  <Text style={styles.missionLabel}>{t.todaysMission}</Text>
                  {todayEntry.weather ? (
                    <Text style={styles.weather}>
                      {WEATHER_ICON[todayEntry.weather.kind]} {weatherLabel(todayEntry.weather, t)}
                    </Text>
                  ) : null}
                </View>
                {todayEntry.mission ? (
                  <Text style={styles.missionText}>{mission}</Text>
                ) : drawing ? (
                  <Body muted>{t.checkingWeather}</Body>
                ) : (
                  // Drawn in Draw-only mode: offer to make today's mission now.
                  <Button label={t.getMission} onPress={() => changeMode('mission')} hint={t.a11y.getMissionHint} />
                )}
                {todayEntry.weatherNote ? <Banner text={weatherNoteText(todayEntry.weatherNote, t) ?? ''} /> : null}

                {todayEntry.completedAt ? (
                  <Pressable
                    style={styles.stamped}
                    onPress={() => router.push({ pathname: '/entry/[id]', params: { id: todayEntry.id } })}
                    accessibilityRole="button"
                    accessibilityLabel={`${t.missionStamped.replace('✓ ', '')}${todayEntry.note ? `. ${todayEntry.note}` : ''}`}
                    accessibilityHint={t.a11y.openEntryHint}>
                    {todayEntry.photoUri ? <Image source={{ uri: todayEntry.photoUri }} style={styles.thumb} /> : null}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.stampText}>{t.missionStamped}</Text>
                      {todayEntry.note ? <Body muted>“{todayEntry.note}”</Body> : null}
                    </View>
                  </Pressable>
                ) : todayEntry.mission ? (
                  <View style={styles.missionActions}>
                    <Button
                      label={t.complete}
                      hint={t.a11y.completeHint}
                      onPress={() => router.push({ pathname: '/complete', params: { id: todayEntry.id } })}
                      style={{ flex: 1 }}
                    />
                    <Button label={t.swap} variant="ghost" onPress={swap} hint={t.a11y.swapHint} />
                  </View>
                ) : null}
              </View>
            ) : null}

            {todayEntry ? <Text style={styles.streak}>{t.streakDay(streak)}</Text> : null}
            {todayEntry ? <Body muted style={styles.centerText}>{t.comeBack}</Body> : null}
          </View>
        </View>
      )}

      {__DEV__ && todayEntry ? (
        <Pressable onPress={resetToday} style={styles.devReset} accessibilityRole="button" accessibilityLabel={t.devReset}>
          <Text style={styles.devResetText}>{t.devReset}</Text>
        </Pressable>
      ) : null}
      {devLink}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.four, gap: Spacing.four, alignItems: 'center', paddingBottom: 60 },
  modeRow: { flexDirection: 'row', gap: Spacing.two },
  result: { width: '100%', maxWidth: 560, alignItems: 'center', gap: Spacing.four },
  resultWide: { flexDirection: 'row', maxWidth: 900, alignItems: 'flex-start', justifyContent: 'center', gap: 48, paddingTop: Spacing.four },
  details: { width: '100%', alignItems: 'center', gap: Spacing.four },
  detailsWide: { flex: 1, width: undefined, minHeight: 280 * 1.72, justifyContent: 'center' },
  center: { alignItems: 'center', gap: Spacing.two, width: '100%' },
  centerText: { textAlign: 'center' },
  wheelActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  linkDivider: { color: Colors.muted, fontSize: 14 },
  pickForMe: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.two },
  linkTarget: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.two },
  reversedTag: { color: Colors.danger, letterSpacing: 2, fontSize: 12, fontWeight: '700' },
  link: { color: Colors.gold, fontSize: 14, paddingVertical: 6 },
  missionBox: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  missionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  missionLabel: { color: Colors.gold, fontSize: 12, letterSpacing: 2, fontWeight: '700' },
  weather: { color: Colors.muted, fontSize: 13 },
  missionText: { fontFamily: Fonts?.serif, fontSize: 20, lineHeight: 28, color: Colors.text },
  missionActions: { flexDirection: 'row', gap: Spacing.two },
  stamped: { flexDirection: 'row', gap: Spacing.three, alignItems: 'center' },
  thumb: { width: 56, height: 56, borderRadius: 8 },
  stampText: { color: Colors.success, fontWeight: '700', fontSize: 15 },
  streak: { color: Colors.gold, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  achBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: 16,
    backgroundColor: Colors.surfaceHigh,
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  achBadge: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.gold, alignItems: 'center', justifyContent: 'center' },
  achBadgeText: { fontFamily: Fonts?.serif, fontSize: 17, fontWeight: '700', color: Colors.background },
  achLabel: { color: Colors.gold, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  achTitle: { fontFamily: Fonts?.serif, fontSize: 18, fontWeight: '700', color: Colors.text },
  achAction: { minHeight: 44, minWidth: 36, alignItems: 'center', justifyContent: 'center' },
  achClose: { color: Colors.muted, fontSize: 22 },
  devBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  devBannerText: { flex: 1, color: Colors.danger, fontSize: 12 },
  devBannerAction: { color: Colors.danger, fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  devReset: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.two },
  devResetText: { color: Colors.muted, fontSize: 12, textDecorationLine: 'underline' },
});
