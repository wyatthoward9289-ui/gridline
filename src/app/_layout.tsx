import { BarlowCondensed_800ExtraBold_Italic, BarlowCondensed_900Black_Italic, useFonts } from '@expo-google-fonts/barlow-condensed';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { StoreProvider, useStore } from '@/lib/store';
import { BRAND } from '@/lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const RootStack = () => {
  const { ready, onboarded } = useStore();
  const scheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({ BarlowCondensed_900Black_Italic, BarlowCondensed_800ExtraBold_Italic });
  const loaded = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, primary: BRAND.blue, background: scheme === 'dark' ? '#0b0d13' : '#f2f3f7' } };
  const sheet = { presentation: 'formSheet' as const, sheetGrabberVisible: true, sheetAllowedDetents: [0.6, 1], headerShown: false };

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerTintColor: BRAND.blue }}>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
          <Stack.Screen name="school/[id]" options={{ headerTransparent: true, title: '', headerTintColor: '#fff' }} />
          <Stack.Screen name="player/[id]" options={{ headerTransparent: true, title: '', headerTintColor: '#fff' }} />
          <Stack.Screen name="game/[id]" options={{ title: 'Game' }} />
          <Stack.Screen name="news/[id]" options={{ title: 'News' }} />
          <Stack.Screen name="quiz/[kind]" options={{ title: 'Quiz' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="comments/[id]" options={sheet} />
          <Stack.Screen name="notifications" options={sheet} />
          <Stack.Screen name="compose" options={{ presentation: 'modal', title: 'New clip' }} />
          <Stack.Screen name="paywall" options={{ presentation: 'modal', headerShown: false }} />
          <Stack.Screen name="arcade" options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false }} />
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
        <RootStack />
      </StoreProvider>
    </GestureHandlerRootView>
  );
}
