import { BarlowCondensed_800ExtraBold_Italic, BarlowCondensed_900Black_Italic, useFonts } from '@expo-google-fonts/barlow-condensed';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Appearance, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { CloudProvider } from '@/lib/cloud';
import { LiveProvider } from '@/lib/live';
import { StoreProvider, useStore } from '@/lib/store';
import { applyAccent, BRAND, ThemeCtx, useScheme } from '@/lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const RootStack = () => {
  const { ready, onboarded, appearance, accent } = useStore();
  applyAccent(accent);
  return (
    <ThemeCtx.Provider value={{ appearance, accent }}>
      <RootStackInner ready={ready} onboarded={onboarded} />
    </ThemeCtx.Provider>
  );
};

const RootStackInner = ({ ready, onboarded }: { ready: boolean; onboarded: boolean }) => {
  const { appearance, accent } = useStore();
  const scheme = useScheme();
  useEffect(() => {
    if (Platform.OS !== 'web') Appearance.setColorScheme(appearance === 'system' ? 'unspecified' : appearance);
  }, [appearance]);
  // Changing the accent rebuilds the screens with the new colors, then reopens Settings.
  const lastAccent = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    const prev = lastAccent.current;
    lastAccent.current = accent;
    if (prev === null || prev === accent) return;
    const t = setTimeout(() => router.push('/settings'), 50);
    return () => clearTimeout(t);
  }, [accent, ready]);
  const [fontsLoaded, fontError] = useFonts({ BarlowCondensed_900Black_Italic, BarlowCondensed_800ExtraBold_Italic });
  const loaded = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, primary: BRAND.blue, background: scheme === 'dark' ? '#05070d' : '#f2f3f7', card: scheme === 'dark' ? '#05070d' : base.colors.card } };
  const sheet = { presentation: 'formSheet' as const, sheetGrabberVisible: true, sheetAllowedDetents: [0.6, 1], headerShown: false };

  return (
    <ThemeProvider value={theme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack key={accent} screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerTintColor: BRAND.blue }}>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
          <Stack.Screen name="school/[id]" options={{ headerTransparent: true, title: '', headerTintColor: '#fff' }} />
          <Stack.Screen name="player/[id]" options={{ headerTransparent: true, title: '', headerTintColor: '#fff' }} />
          <Stack.Screen name="game/[id]" options={{ title: 'Game' }} />
          <Stack.Screen name="playoff/[id]" options={{ title: 'Playoff game' }} />
          <Stack.Screen name="account" options={{ title: 'Account' }} />
          <Stack.Screen name="coach" options={{ title: 'Coach tools' }} />
          <Stack.Screen name="news/[id]" options={{ title: 'News' }} />
          <Stack.Screen name="quiz/[kind]" options={{ title: 'Quiz' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="rankings" options={{ title: 'Rankings' }} />
          <Stack.Screen name="play" options={{ title: 'Play' }} />
          <Stack.Screen name="compare" options={{ title: 'Compare' }} />
          <Stack.Screen name="playoffs" options={{ title: 'Playoffs' }} />
          <Stack.Screen name="camps" options={{ title: 'Camps & showcases' }} />
          <Stack.Screen name="recruiting-calendar" options={{ title: 'Recruiting calendar' }} />
          <Stack.Screen name="recruits" options={{ title: 'Top recruits' }} />
          <Stack.Screen name="stadiums" options={{ title: 'Stadium guide' }} />
          <Stack.Screen name="rivalries" options={{ title: 'Rivalries' }} />
          <Stack.Screen name="report/[id]" options={{ title: 'Scouting report' }} />
          <Stack.Screen name="comments/[id]" options={sheet} />
          <Stack.Screen name="notifications" options={sheet} />
          <Stack.Screen name="compose" options={{ presentation: 'modal', title: 'New clip' }} />
        </Stack.Protected>
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StoreProvider>
        <CloudProvider>
          <LiveProvider>
            <RootStack />
          </LiveProvider>
        </CloudProvider>
      </StoreProvider>
    </GestureHandlerRootView>
  );
}
