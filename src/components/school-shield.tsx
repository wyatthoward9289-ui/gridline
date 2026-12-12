import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import { initials } from '@/lib/theme';
import type { School } from '@/data';

const SHIELD = 'M32 3 58 12v20c0 15-11 25-26 30C17 57 6 47 6 32V12Z';

// Generated animated shield in the school's colors. Not the official logo:
// using real school logos needs each school's permission.
export const SchoolShield = ({ school, size = 44, animate = true }: { school: School; size?: number; animate?: boolean }) => {
  const reduced = useReducedMotion();
  const shine = useSharedValue(-1);
  const bob = useSharedValue(0);
  const [c1, c2] = school.colors;
  const gid = `sh-${school.id}`;

  useEffect(() => {
    if (!animate || reduced) return;
    shine.set(withRepeat(withSequence(withTiming(-1, { duration: 1800 }), withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) })), -1));
    bob.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [animate, reduced, shine, bob]);

  const shineStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shine.value * size }, { rotate: '20deg' }] }));
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + bob.value * 0.04 }] }));

  return (
    <Animated.View style={[{ width: size, height: size }, bobStyle]}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c1} />
            <Stop offset="1" stopColor={c1} stopOpacity={0.82} />
          </LinearGradient>
        </Defs>
        <Path d={SHIELD} fill={`url(#${gid})`} stroke={c2} strokeWidth={4} />
        <Path d="M10 30h44" stroke={c2} strokeWidth={3} opacity={0.5} />
        <SvgText x="32" y="38" fill="#fff" fontSize={initials(school.name).length > 1 ? 19 : 24} fontWeight="900" fontStyle="italic" textAnchor="middle">
          {initials(school.name)}
        </SvgText>
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: size / 3 }}>
        <Animated.View style={[{ position: 'absolute', top: -size * 0.2, width: size * 0.22, height: size * 1.4, backgroundColor: 'rgba(255,255,255,0.22)' }, shineStyle]} />
      </View>
    </Animated.View>
  );
};
