import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

// A glossy light sweep that crosses a card every few seconds, like light off a helmet.
export const Shine = ({ width = 420, every = 4200, delay = 600, strength = 0.09 }: { width?: number; every?: number; delay?: number; strength?: number }) => {
  const reduce = useReducedMotion();
  const x = useSharedValue(-1);
  useEffect(() => {
    if (reduce) return;
    x.value = withDelay(delay, withRepeat(withTiming(1, { duration: every, easing: Easing.inOut(Easing.cubic) }), -1, false));
  }, [x, every, delay, reduce]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * width * 1.4 }, { rotate: '18deg' }] }));
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[{ position: 'absolute', top: -80, bottom: -80, width: 120, left: width * 0.3 }, style]}>
        <LinearGradient colors={['transparent', `rgba(255,255,255,${strength})`, 'transparent']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
      </Animated.View>
    </View>
  );
};
