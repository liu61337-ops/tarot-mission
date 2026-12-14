import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { TarotCard } from '@/components/tarot-card';
import { Banner, StateMessage } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { useStore } from '@/context/app-store';
import { MAX_LIST_WIDTH, useLayout } from '@/hooks/use-layout';
import { nameOf, useT } from '@/i18n';


export default function DeckScreen() {
  const { cards, cardsStatus, cardsError, entries, isOffline, reloadCards } = useStore();
  const { bySize, tileWidth } = useLayout();
  const columns = bySize(4, 6, 8);
  const { t, lang } = useT();
  const cardWidth = tileWidth(columns, Spacing.two);

  const found = useMemo(() => new Set(entries.map((e) => e.cardId)), [entries]);

  if (cardsStatus === 'loading' && cards.length === 0) {
    return <StateMessage loading title={t.loadingDeck} />;
  }
  if (cardsStatus === 'error') {
    return (
      <StateMessage
        icon="☁︎"
        title={isOffline || cardsError === 'offline' ? t.offlineTitle : cardsError === 'timeout' ? t.timeoutTitle : t.deckLoadError}
        message={t.netErrors[isOffline ? 'offline' : (cardsError ?? 'server')]}
        action={{ label: t.tryAgain, onPress: reloadCards, hint: t.a11y.tryAgainHint }}
      />
    );
  }

  return (
    <FlatList
      data={cards}
      keyExtractor={(c) => c.name_short}
      key={columns} // a list can't change its column count in place
      numColumns={columns}
      columnWrapperStyle={{ gap: Spacing.two }}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={{ gap: Spacing.two, marginBottom: Spacing.two }}>
          <Text style={styles.summary}>
            {t.discovered(found.size, cards.length)}
          </Text>
          {cardsStatus === 'cached' ? <Banner text={isOffline || cardsError === 'offline' ? t.offlineDeckBanner : t.serverBanner} /> : null}
        </View>
      }
      renderItem={({ item }) => {
        const lit = found.has(item.name_short);
        const name = nameOf(item, lang);
        return (
          <Pressable
            onPress={() => router.push({ pathname: '/card/[id]', params: { id: item.name_short } })}
            accessibilityRole="button"
            accessibilityHint={t.a11y.openCardHint}
            accessibilityLabel={`${name}${lit ? t.drawnA11y : t.notDrawnA11y}`}
            style={{ width: cardWidth, gap: 4 }}>
            <TarotCard cardId={item.name_short} name={name} width={cardWidth} dim={!lit} />
            <Text style={[styles.name, lit && { color: Colors.gold }]} numberOfLines={1}>
              {lang === 'zh' ? name : name.replace(/^The /, '')}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { width: '100%', maxWidth: MAX_LIST_WIDTH, alignSelf: 'center', padding: Spacing.three, gap: Spacing.three },
  summary: { color: Colors.muted, fontSize: 13 },
  name: { color: Colors.muted, fontSize: 11, textAlign: 'center' },
});
