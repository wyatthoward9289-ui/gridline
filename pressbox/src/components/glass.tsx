import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, Press } from '@/components/ui';

const LIQUID = Platform.OS === 'ios' && isLiquidGlassAvailable();

// Liquid Glass on iOS 26, frosted blur on older iPhones, a dark glass tint on web.
export const Glass = ({ style, children }: { style?: StyleProp<ViewStyle>; children?: ReactNode }) => {
  if (LIQUID) return <GlassView glassEffectStyle="regular" isInteractive style={style}>{children}</GlassView>;
  if (Platform.OS === 'ios') return <BlurView intensity={40} tint="dark" style={[style, { overflow: 'hidden' }]}>{children}</BlurView>;
  return <View style={[style, { backgroundColor: 'rgba(20,22,26,0.62)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)' }]}>{children}</View>;
};

export const GlassButton = ({ icon, onPress, label, color = '#fff' }: { icon: string; onPress: () => void; label?: string; color?: string }) => (
  <Press onPress={onPress} accessibilityLabel={label} hitSlop={8}>
    <Glass style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon as never} size={17} color={color} />
    </Glass>
  </Press>
);
