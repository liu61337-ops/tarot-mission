import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';

import { LangToggle } from '@/components/lang-toggle';
import { SoundToggle } from '@/components/sound-toggle';
import { Colors, Fonts } from '@/constants/theme';
import { useT } from '@/i18n';

function TabIcon({ glyph, color }: { glyph: string; color: string }) {
  return <Text style={{ color, fontSize: 20 }}>{glyph}</Text>;
}

export default function TabLayout() {
  const { t } = useT();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTitleStyle: { fontFamily: Fonts?.serif, color: Colors.text },
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border },
        tabBarActiveTintColor: Colors.gold,
        tabBarInactiveTintColor: Colors.muted,
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 16 }}>
            <SoundToggle />
            <LangToggle />
          </View>
        ),
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: t.tabToday, tabBarIcon: ({ color }) => <TabIcon glyph="✦" color={String(color)} /> }}
      />
      <Tabs.Screen
        name="collection"
        options={{ title: t.tabCollection, tabBarIcon: ({ color }) => <TabIcon glyph="▦" color={String(color)} /> }}
      />
      <Tabs.Screen
        name="deck"
        options={{ title: t.tabDeck, tabBarIcon: ({ color }) => <TabIcon glyph="☾" color={String(color)} /> }}
      />
    </Tabs>
  );
}
