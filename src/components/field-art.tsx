import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { FONT } from '@/lib/theme';

// Background art for clips without a video: school colors, yard lines and a jersey number.
export const FieldArt = ({ colors, num, compact }: { colors: [string, string]; num: string; compact?: boolean }) => (
  <View style={StyleSheet.absoluteFill}>
    <LinearGradient colors={[colors[0], '#05081c']} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={StyleSheet.absoluteFill} />
    {Array.from({ length: 9 }, (_, i) => (
      <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: `${8 + i * 11}%`, height: 2, backgroundColor: 'rgba(255,255,255,0.08)' }} />
    ))}
    <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      <Text
        style={{ fontFamily: FONT.display, fontSize: compact ? 72 : 220, lineHeight: compact ? 76 : 230, color: 'rgba(255,255,255,0.13)', textShadowColor: colors[1], textShadowRadius: 0 }}>
        {num}
      </Text>
    </View>
    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={[StyleSheet.absoluteFill, { top: '45%' }]} />
  </View>
);
