import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { glyphFor, MascotGlyph } from '@/components/mascot-glyph';
import type { School } from '@/data';
import { schoolLogo } from '@/lib/logos';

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
export const SchoolShield = ({ school, size = 44, animate = true }: { school: Pick<School, 'id' | 'name' | 'mascot' | 'colors'>; size?: number; animate?: boolean }) => {
  const reduced = useReducedMotion();
  const lift = useSharedValue(0);
  const [failed, setFailed] = useState(false);
  const logo = schoolLogo(school.id);
  const [c1, c2raw] = school.colors;
  // Trim must stand out from the main color; fall back to white or near-black.
  const c2 = contrast(c1, c2raw) >= 1.6 ? c2raw : lum(c1) > 0.4 ? '#111111' : '#ffffff';
  const shape = SHAPES[hash(school.id) % SHAPES.length];
  const letters = monogram(school.name);
  const glyph = glyphFor(school.mascot);
  const keyline = lum(c2) > 0.5 ? '#0b0d14' : '#ffffff';
  const ribbonInk = contrast(c2, c1) >= 2.4 ? c1 : lum(c2) > 0.4 ? '#111111' : '#ffffff';
  const detail = size >= 30;
  const ribbon = size >= 56;
  const id = `cr-${school.id}`;

  useEffect(() => {
    if (!animate || reduced) return;
    lift.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [animate, reduced, lift]);
  const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.value * size * 0.03 }, { scale: 1 + lift.value * 0.03 }] }));

  // Real logo while USE_REAL_LOGOS is on; the generated crest if there's none or it fails to load.
  if (logo && !failed) {
    return (
      <Animated.View style={[{ width: size, height: size }, liftStyle]} accessibilityElementsHidden importantForAccessibility="no">
        <Image source={{ uri: logo }} style={{ width: size, height: size }} contentFit="contain" onError={() => setFailed(true)} />
      </Animated.View>
    );
  }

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
              <Path d="M0 64 64 0v10L10 64Z" fill="#ffffff" opacity={0.06} />
            </>
          ) : null}
          {/* Gloss on the top half */}
          <Rect x="0" y="0" width="64" height="30" fill={`url(#${id}-gloss)`} />
        </G>
        {/* Mascot art, then the school's letters on a ribbon */}
        <G transform={ribbon ? 'translate(32 27) scale(0.7) translate(-32 -31)' : 'translate(32 32) scale(0.9) translate(-32 -31)'}>
          <MascotGlyph kind={glyph} fill={c2} line={keyline} />
        </G>
        {ribbon ? (
          <>
            <Path d="M11 42.5h42l-3 5 3 5H11l3-5Z" fill={c2} stroke="#0b0d14" strokeOpacity={0.5} strokeWidth={1} />
            <SvgText x="32" y="50.6" fontSize={letters.length === 3 ? 7.6 : 8.4} fontWeight="900" letterSpacing={0.8} textAnchor="middle" fill={ribbonInk}>
              {letters}
            </SvgText>
          </>
        ) : null}
        {detail ? <Path d="M20 8.5h24" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={1.2} strokeLinecap="round" /> : null}
      </Svg>
    </Animated.View>
  );
};
