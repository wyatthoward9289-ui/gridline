import { Text } from 'react-native';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

// The Gridline logo: a forward-leaning "G" whose crossbar runs out of the tile like a yard line,
// with two hash marks cut into it. Flat white on Gridline orange.
export const GridlineMark = ({ size = 36 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Defs>
      <LinearGradient id="gmBg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#ff7a3d" />
        <Stop offset="1" stopColor="#ff4514" />
      </LinearGradient>
      <ClipPath id="gmClip">
        <Rect width="64" height="64" rx="15" />
      </ClipPath>
    </Defs>
    <Rect width="64" height="64" rx="15" fill="url(#gmBg)" />
    <G clipPath="url(#gmClip)">
      <G transform="translate(32 32) skewX(-12) translate(-32 -32)">
        <Path d="M44.5 20.5A15.5 15.5 0 1 0 47.5 35" fill="none" stroke="#fff" strokeWidth={9.5} />
        <Path d="M33 33.5H70" stroke="#fff" strokeWidth={8} />
        <Path d="M52 30.5v6M58 30.5v6" stroke="#ff5a26" strokeWidth={2.4} />
      </G>
    </G>
  </Svg>
);

// Wordmark to pair with the mark.
export const GridlineWordmark = ({ size = 22, color = '#101828' }: { size?: number; color?: string }) => (
  <Text style={{ fontSize: size, fontWeight: '900', fontStyle: 'italic', letterSpacing: -0.6, color }}>GRIDLINE</Text>
);
