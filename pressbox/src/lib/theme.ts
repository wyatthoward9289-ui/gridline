import { savedAccent } from './accent';

// Pressbox design tokens: near-black, hairlines, Geist + Geist Mono, one gold accent. Schools bring their own colors.
export const C = {
  bg: '#050607',
  surface: '#0C0E11',
  raised: '#14171C',
  line: '#20252C',
  lineSoft: '#161A1F',
  text: '#F2F3F5',
  sub: '#9AA1AB',
  faint: '#5E6570',
  gold: savedAccent() ?? '#FFC53D',
  goldDeep: '#C79100',
  live: '#FF453A',
  win: '#34C759',
  chalk: '#F2F3F5',
};

// Accent colors people can pick in the welcome flow.
export const ACCENTS: [string, string][] = [
  ['Gold', '#FFC53D'],
  ['Burnt orange', '#E8772E'],
  ['Volt', '#C6FF3D'],
  ['Ice', '#5AC8FA'],
  ['Mint', '#3DF5A6'],
  ['Flame', '#FF5A4E'],
  ['Violet', '#A78BFA'],
  ['Chalk', '#F2F3F5'],
];

export const F = {
  display: 'Geist_800ExtraBold',
  displayBold: 'Geist_700Bold',
  displaySemi: 'Geist_600SemiBold',
  mono: 'GeistMono_500Medium',
  monoBold: 'GeistMono_700Bold',
};

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };
export const R = { sm: 8, md: 14, lg: 20, xl: 28 };

// Contrast helpers for team colors on the dark background.
const hex = (h: string) => {
  const x = h.replace('#', '');
  const n = parseInt(x.length === 3 ? x.split('').map((c) => c + c).join('') : x, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const luminance = (h: string) => {
  const [r, g, b] = hex(h).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const alpha = (h: string, a: number) => {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${a})`;
};
// The team color to paint big areas with: avoids near-white or near-black washouts.
export const paint = (colors: [string, string]) => {
  const [a, b] = colors;
  const la = luminance(a), lb = luminance(b);
  if (la > 0.02 && la < 0.6) return a;
  if (lb > 0.02 && lb < 0.6) return b;
  return la >= 0.6 ? mix(a, '#000000', 0.55) : mix(a, '#ffffff', 0.18);
};
// A team color that reads as text/accents on near-black.
export const ink = (colors: [string, string]) => {
  for (const c of colors) if (luminance(c) > 0.07) return c;
  return mix(colors[0], '#ffffff', 0.45);
};
export const onColor = (h: string) => (luminance(h) > 0.45 ? '#0A0A0A' : '#FFFFFF');
