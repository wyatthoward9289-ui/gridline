import { router, Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass';
import { Icon, Press, thud } from '@/components/ui';
import { C, F, alpha } from '@/lib/theme';

// Floating glass capsule. The active tab grows into a pill with a mono label; gold + in the middle opens the Graphic Maker.
const TABS: [string, string, string, string][] = [
  ['index', 'house', 'house.fill', 'Today'],
  ['rankings', 'list.number', 'list.number', 'Ranks'],
  ['+', '', '', ''],
  ['recruits', 'star', 'star.fill', 'Recruits'],
  ['board', 'bookmark', 'bookmark.fill', 'Board'],
];
const spring = LinearTransition.springify().damping(18).stiffness(220);

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}
      tabBar={({ state }) => {
        const current = state.routes[state.index]?.name;
        return (
          <View pointerEvents="box-none" style={[st.wrap, { bottom: Math.max(insets.bottom - 4, 12) }]}>
            <View style={st.bar}>
              <Glass style={StyleSheet.absoluteFill} />
              <View style={st.tint} />
              {TABS.map(([name, icon, filled, label]) => {
                if (name === '+') {
                  return (
                    <Press key="+" onPress={() => { thud(); router.push('/create'); }} scaleTo={0.88} style={st.create}>
                      <Icon name="plus" size={20} color="#000" weight="bold" />
                    </Press>
                  );
                }
                const on = current === name;
                return (
                  <Animated.View key={name} layout={spring}>
                    <Press onPress={() => router.navigate((name === 'index' ? '/' : `/${name}`) as never)} scaleTo={0.9} style={[st.tab, on && st.tabOn]}>
                      <Icon name={(on ? filled : icon) as never} size={20} color={on ? C.gold : 'rgba(242,243,245,0.5)'} weight={on ? 'semibold' : 'regular'} />
                      {on ? <Animated.Text entering={FadeIn.duration(180)} style={st.label}>{label}</Animated.Text> : null}
                    </Press>
                  </Animated.View>
                );
              })}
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
  wrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 420, height: 62, paddingHorizontal: 8, borderRadius: 31, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.14)', boxShadow: '0 12px 32px rgba(0,0,0,0.55)' },
  tint: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(12,14,17,0.78)' },
  tab: { height: 44, minWidth: 44, paddingHorizontal: 11, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  tabOn: { backgroundColor: alpha(C.gold, 0.13), borderWidth: StyleSheet.hairlineWidth, borderColor: alpha(C.gold, 0.4), paddingHorizontal: 14 },
  label: { color: C.gold, fontFamily: F.monoBold, fontSize: 11.5, letterSpacing: 0.3 },
  create: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 18px ${alpha(C.gold, 0.45)}` },
});
