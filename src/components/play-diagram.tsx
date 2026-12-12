import Svg, { Circle, Defs, Line, Marker, Path, Rect, Text as SvgText } from 'react-native-svg';

import type { Diagram } from '@/data/quizzes';

// Chalkboard play diagram: O = offense, X = defense, arrows = routes.
export const PlayDiagram = ({ d }: { d: Diagram }) => (
  <Svg viewBox="0 0 300 200" width="100%" height={undefined} style={{ aspectRatio: 1.5 }}>
    <Defs>
      <Marker id="arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <Path d="M0 0L10 5L0 10z" fill="#ffc233" />
      </Marker>
    </Defs>
    <Rect width="300" height="200" rx="14" fill="#1e5a32" />
    {[30, 70, 110, 170].map((y) => (
      <Line key={y} x1="0" x2="300" y1={y} y2={y} stroke="#ffffff22" strokeWidth={1} />
    ))}
    <Line x1="0" x2="300" y1="130" y2="130" stroke="#7fb2ff" strokeWidth={2} strokeDasharray="6 4" />
    {d.routes?.map((r, i) => <Path key={i} d={r} stroke="#ffc233" strokeWidth={3} fill="none" markerEnd="url(#arrow)" strokeLinejoin="round" />)}
    {d.offense.map(([x, y], i) => (
      <Circle key={`o${i}`} cx={x} cy={y} r="6.5" fill="none" stroke="#fff" strokeWidth={2.6} />
    ))}
    {d.defense?.map(([x, y], i) => (
      <SvgText key={`x${i}`} x={x} y={y + 6} fill="#ff8a66" fontSize={18} fontWeight="900" textAnchor="middle">
        X
      </SvgText>
    ))}
    {d.caption ? (
      <SvgText x="150" y="194" fill="#ffffffcc" fontSize={11} textAnchor="middle">
        {d.caption}
      </SvgText>
    ) : null}
  </Svg>
);
