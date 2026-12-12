import { router, Tabs } from 'expo-router';
import { Text, View } from 'react-native';

import { Press } from '@/components/ui';
import { C } from '@/lib/theme';

// Web preview only: a floating bar shaped like the iPhone's Liquid Glass tab bar.
const TABS: [string, string, string][] = [
  ['index', 'Today', 'sportscourt.fill'],
  ['rankings', 'Rankings', 'list.number'],
  ['recruits', 'Recruits', 'star.fill'],
  ['board', 'My Board', 'bookmark.fill'],
  ['search', 'Search', 'magnifyingglass'],
];
const GLYPH: Record<string, string> = { index: '◉', rankings: '#', recruits: '★', board: '▮', search: '⌕' };

export default function WebTabs() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}
      tabBar={({ state }) => (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 22, alignItems: 'center' }} pointerEvents="box-none">
          <View style={{ flexDirection: 'row', backgroundColor: 'rgba(32,34,40,0.82)', borderRadius: 32, padding: 5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(18px)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' } as never}>
            {TABS.map(([name, label]) => {
              const on = state.routes[state.index]?.name === name;
              return (
                <Press key={name} onPress={() => router.navigate((name === 'index' ? '/' : `/${name}`) as never)} style={{ width: 68, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? 'rgba(255,255,255,0.12)' : 'transparent' }}>
                  <Text style={{ color: on ? C.gold : C.sub, fontSize: 17, fontWeight: '900', lineHeight: 20 }}>{GLYPH[name]}</Text>
                  <Text style={{ color: on ? C.gold : C.sub, fontSize: 10, fontWeight: '700', marginTop: 2 }}>{label}</Text>
                </Press>
              );
            })}
          </View>
        </View>
      )}
    >
      {TABS.map(([name]) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  );
}
