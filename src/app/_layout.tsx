import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Colors, Fonts } from '@/constants/theme';
import { AppStoreProvider } from '@/context/app-store';
import { useT } from '@/i18n';

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    primary: Colors.gold,
    border: Colors.border,
  },
};

// Opening a detail page directly (a web refresh or a shared link) still gets a back button to the tabs.
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppStoreProvider>
        <ThemeProvider value={theme}>
          <StatusBar style="light" />
          <RootStack />
        </ThemeProvider>
      </AppStoreProvider>
    </GestureHandlerRootView>
  );
}

/** Inside the provider so screen titles can follow the chosen language. */
function RootStack() {
  const { t } = useT();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.gold,
        headerTitleStyle: { fontFamily: Fonts?.serif, color: Colors.text },
        contentStyle: { backgroundColor: Colors.background },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="complete" options={{ title: t.titleComplete, presentation: 'modal' }} />
      <Stack.Screen name="card/[id]" options={{ title: t.titleCard }} />
      <Stack.Screen name="entry/[id]" options={{ title: t.titleEntry }} />
      <Stack.Screen name="achievements" options={{ title: t.titleAchievements }} />
      <Stack.Screen name="dev" options={{ title: t.titleDev }} />
    </Stack>
  );
}
