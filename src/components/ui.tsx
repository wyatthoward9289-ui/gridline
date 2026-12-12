import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import type { SFSymbol } from 'expo-symbols';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GridlineMark } from '@/components/gridline-mark';
import { Icon } from '@/components/icon';
import { SideMenu } from '@/components/side-menu';
import { COLLEGES } from '@/data';
import { collegeLogo } from '@/lib/logos';
import { useStore } from '@/lib/store';
import { BRAND, FONT, initials, usePalette, useShadow } from '@/lib/theme';

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

// Pressable that scales down a little when pressed, like native buttons.
export const PressableScale = ({ style, outerStyle, onPress, children, haptic = true, ...rest }: PressableProps & { style?: StyleProp<ViewStyle>; outerStyle?: StyleProp<ViewStyle>; haptic?: boolean; children: ReactNode }) => {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  // Layout props (flex, width, margins) belong on the outer Pressable so sizing works as expected.
  const { flex, flexGrow, flexShrink, flexBasis, width, alignSelf, margin, marginHorizontal, marginVertical, marginTop, marginBottom, marginLeft, marginRight, ...inner } = StyleSheet.flatten(style) ?? {};
  const layout = { flex, flexGrow, flexShrink, flexBasis, alignSelf, margin, marginHorizontal, marginVertical, marginTop, marginBottom, marginLeft, marginRight, width };
  const innerStyle = width !== undefined || flex !== undefined || flexGrow !== undefined ? { ...inner, ...(flex !== undefined || flexGrow !== undefined ? { flex: 1 } : null), ...(width !== undefined ? { width: '100%' as const } : null) } : inner;
  return (
    <Pressable
      {...rest}
      style={[layout, outerStyle]}
      onPressIn={() => scale.set(withSpring(0.96, { duration: 150 }))}
      onPressOut={() => scale.set(withSpring(1, { duration: 200 }))}
      onPress={(e) => {
        if (haptic) tap();
        onPress?.(e);
      }}>
      <Animated.View style={[innerStyle, anim]}>{children}</Animated.View>
    </Pressable>
  );
};

export const Display = ({ children, size = 28, color, style, lines }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; lines?: number }) => {
  const p = usePalette();
  return (
    <Text numberOfLines={lines} style={[{ fontFamily: FONT.display, fontWeight: '800', fontSize: size, lineHeight: size * 1.18, letterSpacing: -0.4, color: color ?? p.ink }, style]}>
      {children}
    </Text>
  );
};

export const Chip = ({ label, on, onPress, small }: { label: string; on?: boolean; onPress?: () => void; small?: boolean }) => {
  const p = usePalette();
  const shadow = useShadow();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      style={[s.chip, small && { minHeight: 36, paddingHorizontal: 14 }, { backgroundColor: on ? p.blue : p.card, borderColor: on ? p.blue : p.line }, on ? { boxShadow: `0 4px 12px ${p.blue}40` } : shadow ? { boxShadow: '0 1px 2px rgba(16,24,40,0.05)' } : null]}>
      <Text style={{ color: on ? '#fff' : p.ink, fontWeight: '700', fontSize: small ? 13.5 : 14.5 }}>{label}</Text>
    </PressableScale>
  );
};

export const Pill = ({ label, color = BRAND.blue, solid }: { label: string; color?: string; solid?: boolean }) => (
  <View style={[s.pill, { backgroundColor: solid ? color : `${color}22` }]}>
    <Text style={{ color: solid ? '#fff' : color, fontWeight: '800', fontSize: 11.5, letterSpacing: 0.3 }}>{label}</Text>
  </View>
);

export const SamplePill = () => <Pill label="SAMPLE" color="#8a8fa3" />;

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => {
  const p = usePalette();
  const shadow = useShadow();
  return <View style={[s.card, { backgroundColor: p.card, borderColor: shadow ? 'transparent' : p.line, boxShadow: shadow }, style]}>{children}</View>;
};

export const SectionTitle = ({ children, right, kicker }: { children: ReactNode; right?: ReactNode; kicker?: string }) => (
  <View style={s.sectionRow}>
    <View style={{ flex: 1 }}>
      {kicker ? <Hud color={BRAND.orange}>{kicker}</Hud> : null}
      <Display size={21}>{children}</Display>
    </View>
    {right}
  </View>
);

// Icon on a gradient tile, used instead of emoji for empty states and list rows.
export const GlyphTile = ({ icon, size = 44, colors, tint = '#fff' }: { icon: SFSymbol; size?: number; colors?: [string, string]; tint?: string }) => (
  <LinearGradient
    colors={colors ?? [BRAND.blue, BRAND.blueDeep]}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={{ width: size, height: size, borderRadius: size * 0.3, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#ffffff22', borderCurve: 'continuous' }}>
    <Icon name={icon} size={size * 0.48} color={tint} />
  </LinearGradient>
);

// Small monospace "HUD" label, used for kickers and data captions.
export const Hud = ({ children, color }: { children: ReactNode; color?: string }) => {
  const p = usePalette();
  return <Text style={{ fontFamily: FONT.mono, fontWeight: '700', fontSize: 11, letterSpacing: 0.6, color: color ?? p.mute, textTransform: 'uppercase' }}>{children}</Text>;
};

// A number with a caption, for stat rows.
export const StatTile = ({ value, label, accent, style }: { value: string; label: string; accent?: string; style?: StyleProp<ViewStyle> }) => {
  const p = usePalette();
  const shadow = useShadow();
  return (
    <View style={[s.stat, { backgroundColor: p.card, borderColor: shadow ? 'transparent' : p.line, boxShadow: shadow }, style]}>
      <Text style={{ color: accent ?? p.ink, fontFamily: FONT.display, fontWeight: '800', fontSize: 26, lineHeight: 30, letterSpacing: -0.5, fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Hud>{label}</Hud>
    </View>
  );
};

export const Note = ({ children }: { children: ReactNode }) => {
  const p = usePalette();
  return <Text style={{ color: p.mute, fontSize: 12.5, lineHeight: 18, marginHorizontal: 16, marginTop: 12 }}>{children}</Text>;
};

export const Button = ({ label, onPress, kind = 'primary', style, disabled }: { label: string; onPress?: () => void; kind?: 'primary' | 'orange' | 'ghost'; style?: StyleProp<ViewStyle>; disabled?: boolean }) => {
  const p = usePalette();
  const bg = kind === 'primary' ? p.blue : kind === 'orange' ? p.orange : p.card2;
  return (
    <PressableScale onPress={disabled ? undefined : onPress} disabled={disabled} accessibilityRole="button" style={[s.button, { backgroundColor: bg, opacity: disabled ? 0.5 : 1 }, style]}>
      <Text style={{ color: kind === 'ghost' ? p.ink : '#fff', fontWeight: '800', fontSize: 16 }}>{label}</Text>
    </PressableScale>
  );
};

export const Avatar = ({ name, uri, size = 36, color = BRAND.blue }: { name: string; uri?: string | null; size?: number; color?: string }) =>
  uri ? (
    <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />
  ) : (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '900', fontSize: size * 0.38 }}>{initials(name)}</Text>
    </View>
  );

// College logo: the real logo while USE_REAL_LOGOS is on, otherwise (or if it fails to load) a badge in team colors.
export const CollegeBadge = ({ college, size = 30 }: { college: string; size?: number }) => {
  const [failed, setFailed] = useState(false);
  const logo = collegeLogo(college);
  const [color, abbr] = COLLEGES[college.split(',')[0].trim()] ?? ['#444a5e', initials(college)];
  if (logo && !failed) {
    return (
      <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(16,24,40,0.12)' }}>
        <Image source={{ uri: logo }} style={{ width: size * 0.82, height: size * 0.82 }} contentFit="contain" onError={() => setFailed(true)} accessibilityLabel={`${college} logo`} />
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '900', fontSize: abbr.length > 3 ? size * 0.26 : size * 0.33, fontStyle: 'italic' }}>{abbr}</Text>
    </View>
  );
};

export const Stars = ({ n }: { n: number }) => (
  <Text style={{ color: BRAND.gold, fontSize: 13, letterSpacing: 1 }}>
    {'★'.repeat(n)}
    <Text style={{ color: '#8a8fa355' }}>{'★'.repeat(5 - n)}</Text>
  </Text>
);

export const Segmented = <T extends string>({ items, value, onChange }: { items: [T, string][]; value: T; onChange: (v: T) => void }) => {
  const p = usePalette();
  return (
    <View style={[s.seg, { backgroundColor: p.card2 }]}>
      {items.map(([k, label]) => (
        <Pressable
          key={k}
          accessibilityRole="tab"
          accessibilityState={{ selected: k === value }}
          onPress={() => {
            tap();
            onChange(k);
          }}
          style={[s.segItem, k === value && { backgroundColor: p.card, boxShadow: '0 1px 4px rgba(0,0,0,0.12)' }]}>
          <Text style={{ fontWeight: '800', color: k === value ? p.ink : p.mute, fontSize: 14 }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
};

// Top bar for each tab: logo + title, notifications bell, and your avatar (opens Settings).
export const TabHeader = ({ title, dark }: { title: string; dark?: boolean }) => {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { profile } = useStore();
  const router = useRouter();
  const ink = dark ? '#fff' : p.ink;
  const [menu, setMenu] = useState(false);
  return (
    <View style={[s.header, { paddingTop: insets.top + 6 }]}>
      <Pressable onPress={() => setMenu(true)} accessibilityLabel="Open menu" hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="line.3.horizontal" size={20} color={ink} />
        <GridlineMark size={30} />
      </Pressable>
      <SideMenu open={menu} onClose={() => setMenu(false)} />
      <Display size={28} color={ink} style={{ flex: 1, letterSpacing: -0.8 }}>
        {title}
      </Display>
      <Pressable onPress={() => router.push('/notifications')} accessibilityLabel="Notifications" hitSlop={8} style={[s.iconBtn, { backgroundColor: dark ? 'rgba(255,255,255,0.14)' : p.card, boxShadow: dark ? undefined : '0 2px 8px rgba(16,24,40,0.08)' }]}>
        <Icon name="bell.fill" size={18} color={ink} />
        <View style={[s.dot, { backgroundColor: BRAND.orange }]} />
      </Pressable>
      <Pressable accessibilityLabel="Settings and profile" hitSlop={8} onPress={() => router.push('/settings')}>
        <Avatar name={profile.name} uri={profile.avatarUri} size={36} />
      </Pressable>
    </View>
  );
};

export const s = StyleSheet.create({
  chip: { minHeight: 40, paddingHorizontal: 15, borderRadius: 999, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, alignSelf: 'flex-start' },
  card: { borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, padding: 16, borderCurve: 'continuous' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginTop: 26, marginBottom: 10 },
  accent: { width: 4, alignSelf: 'stretch', borderRadius: 2, minHeight: 22 },
  stat: { flex: 1, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 12, paddingHorizontal: 12, gap: 2, borderCurve: 'continuous' },
  button: { minHeight: 54, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, borderCurve: 'continuous' },
  seg: { flexDirection: 'row', borderRadius: 999, padding: 4, marginHorizontal: 16, marginTop: 8 },
  segItem: { flex: 1, minHeight: 38, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 7, right: 8, width: 8, height: 8, borderRadius: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
