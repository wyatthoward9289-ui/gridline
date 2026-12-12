import type { SFSymbol } from 'expo-symbols';
import { useRouter, type Href } from 'expo-router';
import { useEffect } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GridlineMark, GridlineWordmark } from '@/components/gridline-mark';
import { LinearGradient } from 'expo-linear-gradient';

import { Icon } from '@/components/icon';
import { BRAND, FONT, usePalette } from '@/lib/theme';

// Local copies of the small tile and label, so this file doesn't import ui.tsx (which imports it).
const Tile = ({ icon, colors }: { icon: SFSymbol; colors?: [string, string] }) => (
  <LinearGradient colors={colors ?? [BRAND.blue, BRAND.blueDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
    <Icon name={icon} size={17} color="#fff" />
  </LinearGradient>
);
const Hud = ({ children, color }: { children: string; color: string }) => (
  <Text style={{ fontFamily: FONT.mono, fontSize: 10.5, letterSpacing: 1.4, color, textTransform: 'uppercase' }}>{children}</Text>
);

type Item = { label: string; sub: string; icon: SFSymbol; href: Href; colors?: [string, string] };
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: 'Live now',
    items: [
      { label: 'Playoffs', sub: 'Texas UIL brackets and bracket challenge', icon: 'trophy.fill', href: '/playoffs', colors: ['#ff4d1a', '#b3260a'] },
      { label: 'Scores', sub: 'Real playoff results and sample games', icon: 'sportscourt.fill', href: '/scores' },
      { label: 'Rivalries', sub: 'Massillon-McKinley, Winnersville, Battle of the Lakes', icon: 'flame.fill', href: '/rivalries', colors: ['#ff4d1a', '#b3260a'] },
      { label: 'Stadium guide', sub: 'AT&T Stadium and Texas playoff sites', icon: 'building.columns.fill', href: '/stadiums' },
    ],
  },
  {
    title: 'Rankings',
    items: [
      { label: 'Top recruits', sub: 'Real class of 2027 top 100, national and by state', icon: 'star.fill', href: '/recruits', colors: ['#2f6bff', '#1d4ed8'] },
      { label: 'National Top 100', sub: 'HSFA 300 and SI Power 25', icon: 'chart.bar.fill', href: '/rankings?list=H300' },
      { label: 'State rankings', sub: 'Every state with ranked teams', icon: 'list.number', href: '/rankings?list=TX' },
      { label: 'Compare schools', sub: 'Side by side', icon: 'scalemass.fill', href: '/compare' },
    ],
  },
  {
    title: 'Recruiting',
    items: [
      { label: 'Recruiting calendar', sub: 'NCAA periods, signing days, top classes', icon: 'calendar', href: '/recruiting-calendar', colors: ['#17b26a', '#0a6b3e'] },
      { label: 'Camps and showcases', sub: '2027 dates and locations', icon: 'mappin.and.ellipse', href: '/camps', colors: ['#17b26a', '#0a6b3e'] },
      { label: 'Recruiting', sub: 'Scout board and NIL rules', icon: 'star.fill', href: '/recruiting', colors: ['#17b26a', '#0a6b3e'] },
    ],
  },
  {
    title: 'More',
    items: [
      { label: 'Quizzes', sub: 'Know your schools, read the play', icon: 'brain.head.profile', href: '/play' },
      { label: 'Settings', sub: 'Profile, colors, alerts', icon: 'gearshape.fill', href: '/settings' },
    ],
  },
];

const W = 300;

export const SideMenu = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const x = useSharedValue(-W);
  useEffect(() => {
    x.set(withTiming(open ? 0 : -W, { duration: 240, easing: Easing.out(Easing.cubic) }));
  }, [open, x]);
  const panel = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const shade = useAnimatedStyle(() => ({ opacity: (x.value + W) / W }));

  const go = (href: Href) => {
    onClose();
    router.push(href);
  };

  return (
    <Modal visible={open} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(16,24,40,0.35)' }, shade]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close menu" />
      </Animated.View>
      <Animated.View style={[styles.panel, { backgroundColor: p.bg, borderRightColor: p.line, paddingTop: insets.top + 12 }, panel]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, marginBottom: 8 }}>
          <GridlineMark size={34} />
          <GridlineWordmark size={22} color={p.ink} />
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
          {GROUPS.map((g) => (
            <View key={g.title} style={{ marginTop: 14 }}>
              <View style={{ paddingHorizontal: 18, marginBottom: 4 }}>
                <Hud color={BRAND.orange}>{g.title}</Hud>
              </View>
              {g.items.map((it) => (
                <Pressable key={it.label} onPress={() => go(it.href)} style={({ pressed }) => [styles.row, pressed ? { backgroundColor: p.card } : null]} accessibilityRole="link" accessibilityLabel={it.label}>
                  <Tile icon={it.icon} colors={it.colors} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }}>{it.label}</Text>
                    <Text style={{ color: p.mute, fontSize: 12 }} numberOfLines={1}>
                      {it.sub}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  panel: { position: 'absolute', top: 0, bottom: 0, left: 0, width: W, borderRightWidth: StyleSheet.hairlineWidth, borderTopRightRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden', boxShadow: '8px 0 30px rgba(16,24,40,0.15)' },
  tile: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 9 },
});
