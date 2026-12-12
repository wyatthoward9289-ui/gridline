import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { C, F, alpha } from '@/lib/theme';

export type TickerItem = { tag: string; text: string; strong?: boolean };

// Scrolling score strip, like a stadium ribbon board.
export const Ticker = ({ items }: { items: TickerItem[] }) => {
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (!w) return;
    x.value = 0;
    x.value = withRepeat(withTiming(-w, { duration: w * 22, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(x);
  }, [w, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const row = (key: string, measure?: boolean) => (
    <View key={key} style={st.row} onLayout={measure ? (e) => setW(e.nativeEvent.layout.width) : undefined}>
      {items.map((it, i) => (
        <View key={i} style={st.item}>
          <Text style={st.tag}>{it.tag}</Text>
          <Text style={[st.text, it.strong && { color: C.text }]}>{it.text}</Text>
          <View style={st.dot} />
        </View>
      ))}
    </View>
  );
  if (!items.length) return null;
  return (
    <View style={st.wrap}>
      <Animated.View style={[{ flexDirection: 'row' }, style]}>
        {row('a', true)}
        {row('b')}
      </Animated.View>
    </View>
  );
};

const st = StyleSheet.create({
  wrap: { height: 38, overflow: 'hidden', borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.line, backgroundColor: '#0B0C0F', justifyContent: 'center', marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', paddingLeft: 14 },
  tag: { color: C.gold, borderWidth: StyleSheet.hairlineWidth, borderColor: alpha(C.gold, 0.5), fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden', marginRight: 8 },
  text: { color: C.sub, fontFamily: F.mono, fontSize: 12.5, letterSpacing: 0.3 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.line, marginLeft: 14 },
});
