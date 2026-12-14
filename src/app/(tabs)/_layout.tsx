import { Tabs } from 'expo-router';
import { Platform, Text, View } from 'react-native';

import { LangToggle } from '@/components/lang-toggle';
import { SoundToggle } from '@/components/sound-toggle';
import { Colors, Fonts } from '@/constants/theme';
import { SIDEBAR_WIDTH, useLayout } from '@/hooks/use-layout';
import { useT } from '@/i18n';

function TabIcon({ glyph, color }: { glyph: string; color: string }) {
  // Decorative: the tab's own label is what screen readers read. Capped so it can't outgrow the tab bar.
  return (
    <Text style={{ color, fontSize: 20 }} maxFontSizeMultiplier={1.2} accessibilityElementsHidden importantForAccessibility="no">
      {glyph}
    </Text>
  );
}

export default function TabLayout() {
  const { t } = useT();
  const { sidebar } = useLayout();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTitleStyle: { fontFamily: Fonts?.serif, color: Colors.text },
        headerShadowVisible: false,
        // Phones and small tablets: tab bar at the bottom. Wide screens: the same tabs down the left side.
        tabBarPosition: sidebar ? 'left' : 'bottom',
        tabBarVariant: sidebar ? 'material' : 'uikit',
        tabBarLabelPosition: sidebar ? 'below-icon' : undefined,
        tabBarStyle: sidebar
          ? { backgroundColor: Colors.surface, borderRightColor: Colors.border, width: SIDEBAR_WIDTH, minWidth: SIDEBAR_WIDTH }
          : {
              backgroundColor: Colors.surface,
              borderTopColor: Colors.border,
              // The web's default bar is too short and cuts off the labels.
              ...(Platform.OS === 'web' ? { height: 62, paddingBottom: 6 } : null),
            },
        tabBarActiveTintColor: Colors.gold,
        tabBarInactiveTintColor: Colors.muted,
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 16 }}>
            <SoundToggle />
            <LangToggle />
          </View>
        ),
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: t.tabToday, tabBarAccessibilityLabel: t.tabToday, tabBarIcon: ({ color }) => <TabIcon glyph="✦" color={String(color)} /> }}
      />
      <Tabs.Screen
        name="collection"
        options={{ title: t.tabCollection, tabBarAccessibilityLabel: t.tabCollection, tabBarIcon: ({ color }) => <TabIcon glyph="▦" color={String(color)} /> }}
      />
      <Tabs.Screen
        name="deck"
        options={{ title: t.tabDeck, tabBarAccessibilityLabel: t.tabDeck, tabBarIcon: ({ color }) => <TabIcon glyph="☾" color={String(color)} /> }}
      />
    </Tabs>
  );
}
