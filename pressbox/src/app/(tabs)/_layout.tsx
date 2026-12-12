import { router, Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass';
import { Icon, Press, thud } from '@/components/ui';
import { C } from '@/lib/theme';

// Icon-only bar (Instagram style) with a create button in the middle (TikTok style).
const LEFT: [string, string, string][] = [
  ['index', 'house', 'house.fill'],
  ['rankings', 'list.number', 'list.number'],
];
const RIGHT: [string, string, string][] = [
  ['recruits', 'star', 'star.fill'],
  ['board', 'bookmark', 'bookmark.fill'],
];

const TabIcon = ({ name, icon, on }: { name: string; icon: string; on: boolean }) => (
  <Press onPress={() => router.navigate((name === 'index' ? '/' : `/${name}`) as never)} style={st.tab} scaleTo={0.88}>
    <Icon name={icon as never} size={24} color={on ? C.text : 'rgba(242,243,245,0.42)'} weight={on ? 'bold' : 'regular'} />
    <View style={[st.dot, { opacity: on ? 1 : 0 }]} />
  </Press>
);

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}
      tabBar={({ state }) => {
        const current = state.routes[state.index]?.name;
        return (
          <View style={[st.wrap, { paddingBottom: Math.max(insets.bottom - 6, 10) }]}>
            <Glass style={StyleSheet.absoluteFill} />
            <View style={st.hair} />
            <View style={st.row}>
              {LEFT.map(([n, i, f]) => <TabIcon key={n} name={n} icon={current === n ? f : i} on={current === n} />)}
              <Press onPress={() => { thud(); router.push('/create'); }} style={st.createWrap} scaleTo={0.9}>
                <View style={st.create}>
                  <Icon name="plus" size={20} color="#000" weight="bold" />
                </View>
              </Press>
              {RIGHT.map(([n, i, f]) => <TabIcon key={n} name={n} icon={current === n ? f : i} on={current === n} />)}
            </View>
          </View>
        );
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="rankings" />
      <Tabs.Screen name="recruits" />
      <Tabs.Screen name="board" />
      <Tabs.Screen name="search" />
    </Tabs>
  );
}

const st = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 8, backgroundColor: 'rgba(5,6,7,0.82)' },
  hair: { position: 'absolute', top: 0, left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.09)' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 8 },
  tab: { width: 56, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.gold, marginTop: 4 },
  createWrap: { width: 54, height: 34, alignItems: 'center', justifyContent: 'center' },
  create: { width: 44, height: 32, borderRadius: 9, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
});
