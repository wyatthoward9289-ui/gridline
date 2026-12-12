import { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import type { School } from '@/data';

// Three crest shapes, so a list of schools doesn't look like one stamp repeated.
const SHAPES = [
  // Classic shield
  'M32 2.5 58.5 11v21.5C58.5 48 47 57.5 32 62 17 57.5 5.5 48 5.5 32.5V11Z',
  // Pointed varsity crest
  'M8 4h48l2.5 6v22c0 13.5-10 24-26.5 30C15.5 56 5.5 45.5 5.5 32V10Z',
  // Rounded badge with a notched top
  'M32 2.5c6 3.5 13 5 20.5 5L58.5 9v24c0 15-11.5 24.5-26.5 29C17 57.5 5.5 48 5.5 33V9l6-1.5C19 7.5 26 6 32 2.5Z',
];
const INNER_SCALE = 0.8;

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const lum = (hex: string) => {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// Letters for the crest: "Allen" → A, "North Crowley" → NC, "St. Thomas Aquinas" → STA.
const SKIP = /^(high|school|hs|the|of|and|&|academy|prep|preparatory)$/i;
export const monogram = (name: string) => {
  const words = name.split(/[\s.\-/]+/).filter((w) => /^[A-Za-z]/.test(w) && !SKIP.test(w));
  if (!words.length) return name.slice(0, 1).toUpperCase();
  return words.map((w) => w[0].toUpperCase()).join('').slice(0, 3);
};

// Generated crest in the school's colors. Not the official logo: real logos need each school's permission.
export const SchoolShield = ({ school, size = 44, animate = true }: { school: School; size?: number; animate?: boolean }) => {
  const reduced = useReducedMotion();
  const lift = useSharedValue(0);
  const [c1, c2raw] = school.colors;
  // Trim must stand out from the main color; fall back to white or near-black.
  const c2 = contrast(c1, c2raw) >= 1.6 ? c2raw : lum(c1) > 0.4 ? '#111111' : '#ffffff';
  const ink = contrast(c1, '#ffffff') >= 2.4 ? '#ffffff' : '#111111';
  const outline = contrast(ink, c2) >= 1.6 ? c2 : ink === '#ffffff' ? '#111111' : '#ffffff';
  const shape = SHAPES[hash(school.id) % SHAPES.length];
  const letters = monogram(school.name);
  const fs = letters.length === 1 ? 30 : letters.length === 2 ? 23 : 17;
  const detail = size >= 30;
  const id = `cr-${school.id}`;

  useEffect(() => {
    if (!animate || reduced) return;
    lift.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [animate, reduced, lift]);
  const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.value * size * 0.03 }, { scale: 1 + lift.value * 0.03 }] }));

  return (
    <Animated.View style={[{ width: size, height: size }, liftStyle]} accessibilityElementsHidden importantForAccessibility="no">
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id={`${id}-body`} x1="0" y1="0" x2="0.35" y2="1">
            <Stop offset="0" stopColor={c1} />
            <Stop offset="1" stopColor={c1} stopOpacity={0.78} />
          </LinearGradient>
          <LinearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={0.34} />
            <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </LinearGradient>
          <ClipPath id={`${id}-clip`}>
            <Path d={shape} transform={`translate(${32 * (1 - INNER_SCALE)} ${33 * (1 - INNER_SCALE)}) scale(${INNER_SCALE})`} />
          </ClipPath>
        </Defs>
        {/* Dark keyline, then trim, then the main field */}
        <Path d={shape} fill="#000" opacity={0.35} transform="translate(0 1.5)" />
        <Path d={shape} fill={c2} stroke="#0b0d14" strokeOpacity={0.55} strokeWidth={1.2} />
        <G clipPath={`url(#${id}-clip)`}>
          <Rect x="0" y="0" width="64" height="64" fill={`url(#${id}-body)`} />
          {detail ? (
            <>
              {/* Varsity chevron band */}
              <Path d="M0 40 32 26l32 14v6L32 32 0 46Z" fill={c2} opacity={0.9} />
              <Path d="M0 49 32 35l32 14v2.5L32 37.5 0 51.5Z" fill={c2} opacity={0.45} />
            </>
          ) : null}
          {/* Gloss on the top half */}
          <Rect x="0" y="0" width="64" height="30" fill={`url(#${id}-gloss)`} />
        </G>
        {/* Monogram with an outline in the trim color */}
        <SvgText x="32" y={letters.length === 3 ? 33 : 34.5} fontSize={fs} fontWeight="900" fontStyle="italic" textAnchor="middle" fill="none" stroke={outline} strokeWidth={detail ? 3.2 : 2.2} strokeLinejoin="round">
          {letters}
        </SvgText>
        <SvgText x="32" y={letters.length === 3 ? 33 : 34.5} fontSize={fs} fontWeight="900" fontStyle="italic" textAnchor="middle" fill={ink}>
          {letters}
        </SvgText>
        {detail ? <Path d="M20 8.5h24" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={1.2} strokeLinecap="round" /> : null}
      </Svg>
    </Animated.View>
  );
};
