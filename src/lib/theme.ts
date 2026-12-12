import { useColorScheme } from 'react-native';

export const BRAND = {
  blue: '#1a3cff',
  blueDeep: '#0a1f9e',
  navy: '#05081c',
  orange: '#ff4d1a',
  gold: '#ffc233',
  green: '#17b26a',
  red: '#f0443a',
} as const;

const light = {
  bg: '#f2f3f7',
  card: '#ffffff',
  card2: '#eceef4',
  ink: '#0d0f17',
  mute: '#5b6072',
  line: '#e1e3ea',
};
const dark = {
  bg: '#0b0d13',
  card: '#151823',
  card2: '#1e2230',
  ink: '#f3f4f8',
  mute: '#9aa0b4',
  line: '#262b3a',
};
export type Palette = typeof light & typeof BRAND;

export const usePalette = (): Palette => {
  const scheme = useColorScheme();
  return { ...(scheme === 'dark' ? dark : light), ...BRAND };
};

export const FONT = {
  display: 'BarlowCondensed_900Black_Italic',
  displayBold: 'BarlowCondensed_800ExtraBold_Italic',
};

export const initials = (name: string) =>
  name
    .split(/[\s._]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 2) || '?';

export const formatCount = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}K` : String(n));
