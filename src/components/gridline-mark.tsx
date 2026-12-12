import Svg, { Defs, G, LinearGradient, Path, Rect, Stop, ClipPath, Ellipse } from 'react-native-svg';

// The Gridline logo: an orange football tilted on a cobalt rounded square.
export const GridlineMark = ({ size = 36 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Defs>
      <LinearGradient id="gmBg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#2a4dff" />
        <Stop offset="1" stopColor="#0a1f9e" />
      </LinearGradient>
      <LinearGradient id="gmBall" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#ff7a3d" />
        <Stop offset="1" stopColor="#e63a0c" />
      </LinearGradient>
      <ClipPath id="gmClip">
        <Rect width="64" height="64" rx="15" />
      </ClipPath>
    </Defs>
    <Rect width="64" height="64" rx="15" fill="url(#gmBg)" />
    <G clipPath="url(#gmClip)" opacity={0.12}>
      {[-20, -4, 12, 28, 44, 60].map((x) => (
        <Path key={x} d={`M${x} 64L${x + 24} 0`} stroke="#fff" strokeWidth={5} />
      ))}
    </G>
    <G transform="rotate(-38 32 32)">
      <Ellipse cx="32" cy="32" rx="22" ry="13" fill="url(#gmBall)" />
      <Path d="M14 24.5c3 1.6 3 13.4 0 15M50 24.5c-3 1.6-3 13.4 0 15" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Path d="M23 32h18M26 28.5v7M30 28.5v7M34 28.5v7M38 28.5v7" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
    </G>
  </Svg>
);
