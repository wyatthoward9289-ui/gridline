import { Text, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { C, F } from '@/lib/theme';

// PRESSBOX wordmark: condensed stadium-sign type with a gold press-box window over the X.
export const Wordmark = ({ size = 30 }: { size?: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
    <Text style={{ color: C.text, fontFamily: F.display, fontSize: size, lineHeight: size * 1.02, letterSpacing: 0.6 }}>PRESS</Text>
    <Text style={{ color: C.gold, fontFamily: F.display, fontSize: size, lineHeight: size * 1.02, letterSpacing: 0.6 }}>BOX</Text>
  </View>
);

// App mark: a press box window over yard lines.
export const Mark = ({ size = 64 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Rect x="0" y="0" width="64" height="64" rx="15" fill="#0B0C0F" />
    {[14, 24, 34, 44, 54].map((x) => (
      <Line key={x} x1={x} y1="40" x2={x} y2="56" stroke="#2A2E36" strokeWidth="2" />
    ))}
    <Rect x="12" y="14" width="40" height="18" rx="3" fill={C.gold} />
    <Rect x="16" y="18" width="14" height="10" rx="1.5" fill="#0B0C0F" />
    <Rect x="34" y="18" width="14" height="10" rx="1.5" fill="#0B0C0F" />
    <Rect x="10" y="32" width="44" height="3" rx="1.5" fill={C.gold} opacity={0.55} />
  </Svg>
);

// Thin yard-line hash marks used as a quiet texture behind headers.
export const YardLines = ({ width, height, color = 'rgba(255,255,255,0.05)', every = 22 }: { width: number; height: number; color?: string; every?: number }) => (
  <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
    {Array.from({ length: Math.ceil(width / every) + 1 }, (_, i) => (
      <Line key={i} x1={i * every} y1={0} x2={i * every} y2={height} stroke={color} strokeWidth={i % 5 === 0 ? 2 : 1} />
    ))}
  </Svg>
);
