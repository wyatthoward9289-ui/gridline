import { Tabs } from 'expo-router';
import { Text } from 'react-native';

import { BRAND, usePalette } from '@/lib/theme';

// Web version (for trying Gridline in a phone browser): a bottom tab bar like the iPhone app.
const ICONS: Record<string, string> = { index: '⌂', clips: '▶︎', scores: '🏟️', search: '🔍', recruiting: '⭐' };

export default function WebTabsLayout() {
  const p = usePalette();
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: BRAND.orange,
        tabBarInactiveTintColor: p.mute,
        tabBarStyle: { backgroundColor: p.card, borderTopColor: p.line },
        tabBarLabelStyle: { fontWeight: '700' },
        tabBarIcon: ({ focused }) => <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.55 }}>{ICONS[route.name] ?? '•'}</Text>,
      })}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="clips" options={{ title: 'Clips' }} />
      <Tabs.Screen name="scores" options={{ title: 'Scores' }} />
      <Tabs.Screen name="search" options={{ title: 'Explore' }} />
      <Tabs.Screen name="recruiting" options={{ title: 'Recruiting' }} />
    </Tabs>
  );
}
