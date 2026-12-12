import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import type { School } from '@/data';
import { FONT, initials } from '@/lib/theme';

// Generated "broadcast" artwork in a school's colors, used where there's no photo or video yet:
// clips without video, school and player headers, thumbnails. Field grid, a faint X's-and-O's play,
// a big outlined number or monogram, HUD corners and a slow scan line.
type Props = { school: School; big?: string; tag?: string; variant?: 'full' | 'compact' | 'hero'; animate?: boolean; seed?: number };

const PLAYS = [
  'M20 128 C20 100 30 90 52 80 M50 128 V96 L74 74 M80 128 C80 110 70 100 58 92',
  'M18 128 L18 92 L40 70 M50 128 C54 104 70 96 86 92 M82 128 V84',
  'M24 128 C40 116 44 96 30 78 M50 128 V70 M76 128 C64 112 62 96 74 80',
];

export const TeamArt = ({ school, big, tag, variant = 'full', animate = false, seed = 0 }: Props) => {
  const reduced = useReducedMotion();
  const scan = useSharedValue(0);
  const [c1, c2] = school.colors;
  const compact = variant === 'compact';
  const mark = big ?? initials(school.name);

  useEffect(() => {
    if (!animate || reduced) return;
    scan.set(withRepeat(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [animate, reduced, scan]);
  const scanStyle = useAnimatedStyle(() => ({ top: `${8 + scan.value * 80}%` }));

  const play = PLAYS[(seed + school.id.length) % PLAYS.length];
  const fontSize = compact ? (mark.length > 2 ? 34 : 46) : mark.length > 2 ? 52 : 78;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={[c1, '#070a14', '#020306']} locations={[0, 0.62, 1]} start={{ x: 0.1, y: 0 }} end={{ x: 0.7, y: 1 }} style={StyleSheet.absoluteFill} />
      <Svg width="100%" height="100%" viewBox="0 0 100 160" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        {/* diagonal team-color stripes */}
        <G opacity={0.16}>
          {[-60, -40, -20, 0, 20, 40, 60, 80, 100].map((x) => (
            <Path key={x} d={`M${x} 0 L${x + 70} 160`} stroke={c2} strokeWidth={4} />
          ))}
        </G>
        {/* yard lines + hash marks */}
        <G opacity={0.14}>
          {[20, 40, 60, 80, 100, 120, 140].map((y) => (
            <G key={y}>
              <Path d={`M0 ${y} H100`} stroke="#fff" strokeWidth={0.5} />
              <Path d={`M30 ${y - 10} h4 M66 ${y - 10} h4`} stroke="#fff" strokeWidth={0.6} />
            </G>
          ))}
        </G>
        {/* faint play diagram */}
        {!compact ? (
          <G opacity={0.28} stroke="#fff" strokeWidth={0.9} fill="none" strokeLinecap="round">
            <Path d={play} strokeDasharray="2 2" />
            {[20, 35, 50, 65, 80].map((x) => (
              <Circle key={x} cx={x} cy={132} r={2.4} />
            ))}
            {[26, 44, 58, 74].map((x) => (
              <Path key={x} d={`M${x - 2} 116 l4 4 m0 -4 l-4 4`} />
            ))}
          </G>
        ) : null}
        {/* outlined monogram / number */}
        <SvgText
          x="50"
          y={compact ? 98 : variant === 'hero' ? 88 : 96}
          textAnchor="middle"
          fontSize={fontSize}
          fontWeight="900"
          fontStyle="italic"
          fill={c1}
          fillOpacity={0.18}
          stroke="#ffffff"
          strokeOpacity={0.32}
          strokeWidth={0.7}>
          {mark}
        </SvgText>
        {/* HUD corners */}
        <G stroke="#ffffff" strokeOpacity={0.5} strokeWidth={0.8} fill="none">
          <Path d="M6 14 V6 H14 M86 6 H94 V14 M94 146 V154 H86 M14 154 H6 V146" />
        </G>
      </Svg>
      {variant === 'full' ? (
        <View style={styles.hud}>
          <View style={[styles.dot, { backgroundColor: c2 === '#ffffff' ? '#ff4d1a' : c2 }]} />
          <Text style={styles.hudText} numberOfLines={1}>
            {tag ?? `GRIDLINE // ${school.name.toUpperCase()}`}
          </Text>
        </View>
      ) : null}
      {animate ? <Animated.View style={[styles.scan, scanStyle]} /> : null}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={[StyleSheet.absoluteFill, { top: compact ? '40%' : '50%' }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  hud: { position: 'absolute', top: '13%', left: '9%', right: '9%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  hudText: { color: 'rgba(255,255,255,0.7)', fontFamily: FONT.mono, fontSize: 10, letterSpacing: 1.5 },
  scan: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.25)', boxShadow: '0 0 12px rgba(120,160,255,0.8)' },
});
