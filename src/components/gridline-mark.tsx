import Svg, { ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

// The Gridline logo: a "G" drawn like a play route on a dark field grid, with yard-line hash
// marks on its crossbar and a football where the route starts.
export const GridlineMark = ({ size = 36 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Defs>
      <LinearGradient id="gmBg" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#141c3d" />
        <Stop offset="1" stopColor="#05070f" />
      </LinearGradient>
      <LinearGradient id="gmG" x1="0" y1="1" x2="1" y2="0">
        <Stop offset="0" stopColor="#2b5bff" />
        <Stop offset="0.55" stopColor="#5b8cff" />
        <Stop offset="1" stopColor="#ff4d1a" />
      </LinearGradient>
      <LinearGradient id="gmBall" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#ff8a4d" />
        <Stop offset="1" stopColor="#ff4d1a" />
      </LinearGradient>
      <ClipPath id="gmClip">
        <Rect width="64" height="64" rx="16" />
      </ClipPath>
    </Defs>
    <Rect width="64" height="64" rx="16" fill="url(#gmBg)" />
    <G clipPath="url(#gmClip)">
      {[8, 16, 24, 32, 40, 48, 56].map((y) => (
        <Path key={y} d={`M0 ${y}H64`} stroke="#5b8cff" strokeOpacity={y === 32 ? 0.22 : 0.1} strokeWidth={1} />
      ))}
      {[12, 20, 44, 52].map((x) => (
        <Path key={x} d={`M${x} 6v3M${x} 55v3`} stroke="#fff" strokeOpacity={0.25} strokeWidth={1.2} />
      ))}
    </G>
    <Path d="M44.6 20.6A17 17 0 1 0 49 32H34" stroke="url(#gmG)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <Path d="M39 28.6v6.8M43.4 28.6v6.8" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
    <G transform="rotate(-42 46.5 18.5)">
      <Ellipse cx="46.5" cy="18.5" rx="6.2" ry="3.9" fill="url(#gmBall)" stroke="#05070f" strokeWidth={1.2} />
      <Path d="M43.8 18.5h5.4M45.2 17.1v2.8M46.5 17.1v2.8M47.8 17.1v2.8" stroke="#fff" strokeWidth={0.9} strokeLinecap="round" />
    </G>
  </Svg>
);
