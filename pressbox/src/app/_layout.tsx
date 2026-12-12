import { Geist_600SemiBold, Geist_700Bold, Geist_800ExtraBold, useFonts } from '@expo-google-fonts/geist';
import { GeistMono_500Medium, GeistMono_700Bold } from '@expo-google-fonts/geist-mono';
import { DarkTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router/stack';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { C } from '@/lib/theme';
import { StoreProvider, useStore } from '@/lib/store';

SplashScreen.preventAutoHideAsync().catch(() => {});
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: C.bg, card: C.bg, text: C.text, border: C.line, primary: C.gold } };

const Root = () => {
  const [fonts] = useFonts({ Geist_600SemiBold, Geist_700Bold, Geist_800ExtraBold, GeistMono_500Medium, GeistMono_700Bold });
  const { ready } = useStore();
  useEffect(() => {
    if (fonts && ready) SplashScreen.hideAsync().catch(() => {});
  }, [fonts, ready]);
  if (!fonts || !ready) return null;
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: C.bg },
        headerStyle: { backgroundColor: C.bg },
        headerTintColor: C.text,
        headerTitleStyle: { color: C.text, fontWeight: '700' },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="school/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="college/[name]" options={{ headerShown: false }} />
      <Stack.Screen name="rivalry/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="recruit/[id]" options={{ presentation: 'formSheet', headerShown: false, sheetGrabberVisible: true, sheetAllowedDetents: [0.72, 1], sheetCornerRadius: 28, contentStyle: { backgroundColor: C.surface } }} />
      <Stack.Screen name="story/[id]" options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'fade', contentStyle: { backgroundColor: '#000' } }} />
      <Stack.Screen name="onboarding" options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="playoffs" options={{ title: 'Texas Playoffs' }} />
      <Stack.Screen name="calendar" options={{ title: 'Recruiting Calendar' }} />
      <Stack.Screen name="compare" options={{ title: 'Head to Head' }} />
      <Stack.Screen name="heisman" options={{ title: 'Heisman Watch' }} />
      <Stack.Screen name="stadiums" options={{ title: 'Stadium Guide' }} />
      <Stack.Screen name="create" options={{ title: 'Graphic Maker' }} />
      <Stack.Screen name="seven" options={{ title: '7on7' }} />
      <Stack.Screen name="awards" options={{ title: 'Awards' }} />
      <Stack.Screen name="nil" options={{ title: 'NIL' }} />
      <Stack.Screen name="combine" options={{ title: 'Combine' }} />
      <Stack.Screen name="grades" options={{ title: 'Scout grades' }} />
      <Stack.Screen name="eligibility" options={{ title: 'Eligibility' }} />
      <Stack.Screen name="card" options={{ title: 'Player card' }} />
      <Stack.Screen name="emails" options={{ title: 'Coach emails' }} />
      <Stack.Screen name="fit" options={{ title: 'College fit' }} />
      <Stack.Screen name="league" options={{ title: "Pick'em" }} />
      <Stack.Screen name="collection" options={{ title: 'Collection' }} />
    </Stack>
  );
};

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.bg }}>
      <ThemeProvider value={theme}>
        <StoreProvider>
          <StatusBar style="light" />
          <Root />
        </StoreProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
