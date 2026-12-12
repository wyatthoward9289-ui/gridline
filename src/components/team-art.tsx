import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient as SvgGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { SchoolShield } from '@/components/school-shield';
import type { School } from '@/data';

// Generated sunny game-day stadium scene in a school's colors, used where there's no photo or video:
// clips without video, school and player headers, thumbnails. Light towers, a crowd in the stands,
// a striped field in perspective and the school's crest at midfield.
type Props = {
  school: School;
  big?: string;
  tag?: string;
  variant?: 'full' | 'compact' | 'hero';
  animate?: boolean;
  seed?: number;
};

const H0 = 84; // horizon (top of the field)
const H1 = 160; // bottom of the view
const fieldY = (t: number) => H0 + (H1 - H0) * t ** 1.55;
const fieldX = (t: number, side: -1 | 1) => 50 + side * (18 + 70 * t);

const rand = (seed: number) => {
  let s = seed % 2147483647 || 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export const TeamArt = ({ school, big, variant = 'full', animate = false, seed = 0 }: Props) => {
  const reduced = useReducedMotion();
  const glow = useSharedValue(0);
  const [c1, c2] = school.colors;
  const compact = variant === 'compact';
  const id = `ta-${school.id}-${variant}`;

  useEffect(() => {
    if (!animate || reduced) return;
    glow.set(withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [animate, reduced, glow]);
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + glow.value * 0.45,
  }));

  // Crowd: little dots in the stands, mostly team colors, fixed per school and clip.
  const crowd = useMemo(() => {
    const r = rand(hash(school.id) + seed * 7919);
    const colors = [c1, c2, '#ffffff', '#9aa6bd', c1, c2, '#ffb547'];
    return Array.from({ length: compact ? 160 : 320 }, () => ({
      x: r() * 100,
      y: 63 + r() * 15.5,
      c: colors[Math.floor(r() * colors.length)],
      s: 0.22 + r() * 0.3,
    }));
  }, [school.id, seed, c1, c2, compact]);

  const lines = Array.from({ length: 11 }, (_, i) => i / 10);
  const crest = compact ? 30 : variant === 'hero' ? 96 : 84;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 100 160" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#6fb2ff" />
            <Stop offset="0.7" stopColor="#cfe6ff" />
            <Stop offset="1" stopColor="#f3f8ff" />
          </SvgGradient>
          <SvgGradient id={`${id}-turf`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#5cc878" />
            <Stop offset="1" stopColor="#2f9a50" />
          </SvgGradient>
          <RadialGradient id={`${id}-pool`} cx="0.5" cy="0.4" r="0.6">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={0.18} />
            <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* Bright day sky with soft clouds */}
        <Rect x="0" y="0" width="100" height="90" fill={`url(#${id}-sky)`} />
        <G fill="#ffffff" opacity={0.85}>
          <Circle cx={22} cy={40} r={4} />
          <Circle cx={27} cy={38} r={5} />
          <Circle cx={32} cy={40.5} r={3.6} />
          <Rect x={20} y={40} width={14} height={4} rx={2} />
          <Circle cx={62} cy={48} r={3} />
          <Circle cx={66} cy={46.5} r={4} />
          <Circle cx={70} cy={48.5} r={2.8} />
          <Rect x={60} y={48} width={12} height={3} rx={1.5} />
        </G>

        {/* Light towers */}
        {[14, 86].map((x) => (
          <G key={x}>
            <Path d={`M${x} 26 L${x - 1.2} 70 M${x} 26 L${x + 1.2} 70`} stroke="#9aa6bd" strokeWidth={1.2} />
            <Rect x={x - 6} y={17} width={12} height={8} rx={1.5} fill="#7d89a3" />
            {[0, 1, 2].map((row) => [0, 1, 2, 3].map((col) => <Circle key={`${row}-${col}`} cx={x - 4.2 + col * 2.8} cy={19 + row * 2.4} r={0.9} fill="#eef3ff" />))}
          </G>
        ))}

        {/* Stands and crowd */}
        <Path d="M0 60 L100 60 L100 80 L0 80 Z" fill="#dfe5ef" />
        <G>
          {crowd.map((d, i) => (
            <Circle key={i} cx={d.x} cy={d.y} r={d.s} fill={d.c} opacity={0.8} />
          ))}
        </G>
        <Rect x="0" y="79" width="100" height="2.2" fill={c1} />
        <Rect x="0" y="81.2" width="100" height="1" fill={c2} opacity={0.9} />

        {/* Field in perspective: mowed stripes, yard lines, sidelines */}
        <Path d={`M${fieldX(0, -1)} ${H0} L${fieldX(0, 1)} ${H0} L${fieldX(1, 1)} ${H1} L${fieldX(1, -1)} ${H1} Z`} fill={`url(#${id}-turf)`} />
        {lines
          .slice(0, -1)
          .map((t, i) =>
            i % 2 === 0 ? (
              <Path
                key={`s${t}`}
                d={`M${fieldX(t, -1)} ${fieldY(t)} L${fieldX(t, 1)} ${fieldY(t)} L${fieldX(lines[i + 1], 1)} ${fieldY(lines[i + 1])} L${fieldX(lines[i + 1], -1)} ${fieldY(lines[i + 1])} Z`}
                fill="#ffffff"
                opacity={0.09}
              />
            ) : null,
          )}
        <G stroke="#ffffff" strokeOpacity={0.9}>
          {lines.map((t) => (
            <Path key={`y${t}`} d={`M${fieldX(t, -1)} ${fieldY(t)} L${fieldX(t, 1)} ${fieldY(t)}`} strokeWidth={0.25 + t * 0.6} />
          ))}
          <Path d={`M${fieldX(0, -1)} ${H0} L${fieldX(1, -1)} ${H1} M${fieldX(0, 1)} ${H0} L${fieldX(1, 1)} ${H1}`} strokeWidth={0.8} />
        </G>
        {/* End zone in team colors at the far end */}
        <Path d={`M${fieldX(0, -1)} ${H0} L${fieldX(0, 1)} ${H0} L${fieldX(0.06, 1)} ${fieldY(0.06)} L${fieldX(0.06, -1)} ${fieldY(0.06)} Z`} fill={c1} opacity={0.9} />

        {/* Light spilling onto the field */}
        <Rect x="0" y="70" width="100" height="90" fill={`url(#${id}-pool)`} />
      </Svg>

      {/* Sun glow (gently pulses when animated) */}
      <Animated.View style={[StyleSheet.absoluteFill, glowStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 160" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <RadialGradient id={`${id}-l2`} cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#fffdf2" stopOpacity={1} />
              <Stop offset="0.25" stopColor="#fff3c4" stopOpacity={0.7} />
              <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={50} cy={10} r={compact ? 22 : 26} fill={`url(#${id}-l2)`} />
        </Svg>
      </Animated.View>

      {/* Crest at midfield (headers draw their own) */}
      {variant === 'hero' ? null : (
        <View style={[styles.crest, { top: compact ? '42%' : '40%' }]}>
          <SchoolShield school={school} size={crest} animate={animate} />
        </View>
      )}

      {big && compact ? (
        <View style={[styles.chip, compact ? styles.chipSmall : null, { borderColor: c2 === '#ffffff' ? '#ffffff55' : `${c2}99` }]}>
          <Text style={[styles.chipText, compact ? { fontSize: 10 } : null]}>{big}</Text>
        </View>
      ) : null}
      <LinearGradient colors={['transparent', 'rgba(10,20,40,0.7)']} style={[StyleSheet.absoluteFill, { top: compact ? '62%' : '58%' }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  crest: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  chip: {
    position: 'absolute',
    top: 10,
    left: 10,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  chipSmall: { top: 6, left: 6, paddingHorizontal: 6, paddingVertical: 2 },
  chipText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
