import { createContext, useContext } from 'react';
import { Platform, useColorScheme } from 'react-native';

// BRAND holds the current accent colors. Settings can swap them (see ACCENTS).
export const BRAND = {
  blue: '#2f6bff',
  blueDeep: '#1d4ed8',
  navy: '#0b1b4d',
  orange: '#ff5a26',
  gold: '#ffc233',
  green: '#17b26a',
  red: '#f0443a',
};

export type Accent = { id: string; name: string; blue: string; blueDeep: string; navy: string; orange: string };
export const ACCENTS: Accent[] = [
  { id: 'gridline', name: 'Gridline', blue: '#2f6bff', blueDeep: '#1d4ed8', navy: '#0b1b4d', orange: '#ff5a26' },
  { id: 'burnt', name: 'Burnt Orange', blue: '#bf5700', blueDeep: '#7a3800', navy: '#1c1209', orange: '#3a4a57' },
  { id: 'crimson', name: 'Crimson', blue: '#b3122e', blueDeep: '#6e0a1c', navy: '#14060a', orange: '#d4a017' },
  { id: 'forest', name: 'Forest', blue: '#12804a', blueDeep: '#0a4d2c', navy: '#04140c', orange: '#f2b705' },
  { id: 'purple', name: 'Purple Reign', blue: '#6a2bd9', blueDeep: '#3d1585', navy: '#0e0620', orange: '#ffb000' },
  { id: 'midnight', name: 'Midnight Gold', blue: '#1d2a4d', blueDeep: '#0f1730', navy: '#05070f', orange: '#d9a400' },
  { id: 'teal', name: 'Teal Wave', blue: '#0f8b8d', blueDeep: '#075456', navy: '#031516', orange: '#ff6b35' },
];
export const applyAccent = (id: string) => {
  const a = ACCENTS.find((x) => x.id === id) ?? ACCENTS[0];
  BRAND.blue = a.blue;
  BRAND.blueDeep = a.blueDeep;
  BRAND.navy = a.navy;
  BRAND.orange = a.orange;
};

export type Appearance = 'system' | 'light' | 'dark';
export const ThemeCtx = createContext<{ appearance: Appearance; accent: string }>({ appearance: 'system', accent: 'gridline' });

export const useScheme = (): 'light' | 'dark' => {
  const system = useColorScheme();
  const { appearance } = useContext(ThemeCtx);
  if (appearance !== 'system') return appearance;
  return system === 'dark' ? 'dark' : 'light';
};

// Soft drop shadow for cards in the light look; none in dark.
export const useShadow = () => (useScheme() === 'dark' ? undefined : '0 6px 18px rgba(16,24,40,0.07), 0 1px 3px rgba(16,24,40,0.05)');

// Light is the main look: airy background, white rounded cards, soft shadows.
const light = {
  bg: '#f4f6fb',
  card: '#ffffff',
  card2: '#eef2f9',
  ink: '#101828',
  mute: '#667085',
  line: '#e6eaf2',
};
const dark = {
  bg: '#05070d',
  card: '#0d111c',
  card2: '#151b2a',
  ink: '#eef1f8',
  mute: '#8891a8',
  line: '#1d2536',
};
export type Palette = typeof light & typeof BRAND;

export const usePalette = (): Palette => {
  const scheme = useScheme();
  return { ...(scheme === 'dark' ? dark : light), ...BRAND };
};

export const FONT = {
  // Clean system type (SF Pro on iPhone) for the modern look.
  display: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }),
  displayBold: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }),
  mono: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }),
};

export const initials = (name: string) =>
  name
    .split(/[\s._]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 2) || '?';

export const formatCount = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}K` : String(n));
