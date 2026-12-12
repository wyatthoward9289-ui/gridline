import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { memo, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { collegeLogoSrc, schoolLogoSrc } from '@/data/logo-map';
import { C, F, alpha, onColor } from '@/lib/theme';

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};
export const thud = () => {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
};

const APress = Animated.createAnimatedComponent(Pressable);
// Every tappable thing: a quick scale-down and a haptic tick.
export const Press = ({ style, onPress, children, haptic = true, scaleTo = 0.97, ...rest }: PressableProps & { style?: StyleProp<ViewStyle>; haptic?: boolean; scaleTo?: number; children?: ReactNode }) => {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <APress
      {...rest}
      onPressIn={() => (s.value = withSpring(scaleTo, { duration: 140, dampingRatio: 1 }))}
      onPressOut={() => (s.value = withSpring(1, { duration: 220, dampingRatio: 0.7 }))}
      onPress={(e) => {
        if (haptic) tap();
        onPress?.(e);
      }}
      style={[style, a]}
    >
      {children}
    </APress>
  );
};

// SF Symbols on iPhone, a simple drawn fallback on web.
const WEB_GLYPH: Record<string, string> = {
  'chevron.right': '›', 'chevron.left': '‹', 'star.fill': '★', star: '☆', 'xmark': '×', plus: '+', checkmark: '✓', 'magnifyingglass': '⌕',
  'square.and.arrow.up': '↑', 'play.fill': '▶', 'bookmark.fill': '■', bookmark: '□', 'bell.fill': '•', 'calendar': '▦', 'mappin.and.ellipse': '⌖',
  'arrow.up': '▲', 'arrow.down': '▼', 'trophy.fill': '♛', 'sportscourt.fill': '▭', 'person.fill': '●', 'flame.fill': '▲', 'arrow.up.right': '↗',
  'line.3.horizontal.decrease': '≡', 'ellipsis': '…', 'heart.fill': '♥', 'list.number': '#', 'gamecontroller.fill': '◆', 'graduationcap.fill': '▲', 'building.columns.fill': '▥',
};
export const Icon = ({ name, size = 18, color = C.text, weight = 'semibold' }: { name: SymbolViewProps['name'] & string; size?: number; color?: string; weight?: SymbolViewProps['weight'] }) =>
  Platform.OS === 'ios' ? (
    <SymbolView name={name} size={size} tintColor={color} weight={weight} />
  ) : (
    <Text style={{ color, fontSize: size * 0.95, lineHeight: size * 1.1, width: size * 1.1, textAlign: 'center', fontWeight: '700' }}>{WEB_GLYPH[name] ?? '•'}</Text>
  );

// Real logos sit on a chalk "puck" so dark logos never disappear on the night background.
export const SchoolLogo = memo(({ id, name, colors, size = 44, ring }: { id: string; name: string; colors: [string, string]; size?: number; ring?: boolean }) => {
  const src = schoolLogoSrc(id);
  const r = size * 0.28;
  if (!src) return <Monogram name={name} colors={colors} size={size} />;
  return (
    <View style={{ width: size, height: size, borderRadius: r, backgroundColor: C.chalk, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: ring ? 2 : 0, borderColor: ring ? colors[0] : undefined }}>
      <Image source={src} style={{ width: size * 0.84, height: size * 0.84 }} contentFit="contain" transition={120} recyclingKey={id} />
    </View>
  );
});

export const CollegeLogo = memo(({ name, size = 28 }: { name: string; size?: number }) => {
  const src = collegeLogoSrc(name);
  if (!src) {
    return (
      <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: C.sub, fontFamily: F.display, fontSize: size * 0.42 }}>{initials(name)}</Text>
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: C.chalk, alignItems: 'center', justifyContent: 'center' }}>
      <Image source={src} style={{ width: size * 0.82, height: size * 0.82 }} contentFit="contain" />
    </View>
  );
});

export const initials = (name: string) =>
  name
    .replace(/\b(High|School|The|St\.|Saint|of|and|Academy|Prep)\b/g, ' ')
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

// For the few schools with no public logo: a varsity-letter mark in team colors (not a fake crest).
export const Monogram = ({ name, colors, size }: { name: string; colors: [string, string]; size: number }) => (
  <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: colors[0], alignItems: 'center', justifyContent: 'center', borderWidth: Math.max(2, size * 0.05), borderColor: colors[1] === colors[0] ? C.chalk : colors[1] }}>
    <Text style={{ color: onColor(colors[0]), fontFamily: F.display, fontSize: size * 0.46, letterSpacing: 0.5, marginTop: -size * 0.03 }}>{initials(name)}</Text>
  </View>
);

export const Stars = ({ n, size = 11, color = C.gold }: { n: number; size?: number; color?: string }) => (
  <View style={{ flexDirection: 'row', gap: 1 }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <Text key={i} style={{ color: i < n ? color : C.line, fontSize: size, lineHeight: size + 2 }}>★</Text>
    ))}
  </View>
);

export const Kicker = ({ children, color = C.sub, style }: { children: ReactNode; color?: string; style?: StyleProp<TextStyle> }) => (
  <Text style={[{ color, fontSize: 11, fontWeight: '800', letterSpacing: 1.4, textTransform: 'uppercase' }, style]}>{children}</Text>
);

export const Display = ({ children, size = 34, color = C.text, style, numberOfLines }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; numberOfLines?: number }) => (
  <Text numberOfLines={numberOfLines} style={[{ color, fontFamily: F.display, fontSize: size, lineHeight: size * 0.98, letterSpacing: 0.2, textTransform: 'uppercase' }, style]}>{children}</Text>
);

export const SectionTitle = ({ title, action, onAction, style }: { title: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 30, marginBottom: 12 }, style]}>
    <Display size={26}>{title}</Display>
    {action ? (
      <Press onPress={onAction} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,197,61,0.12)', paddingHorizontal: 10, height: 26, borderRadius: 13 }}>
        <Text style={{ color: C.gold, fontWeight: '800', fontSize: 12.5 }}>{action}</Text>
        <Icon name="chevron.right" size={10} color={C.gold} />
      </Press>
    ) : null}
  </View>
);

export const Chips = <T extends string>({ items, value, onChange, style, label }: { items: readonly T[] | T[]; value: T; onChange: (v: T) => void; style?: StyleProp<ViewStyle>; label?: (v: T) => string }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[{ paddingHorizontal: 20, gap: 8 }, style]}>
    {items.map((it) => {
      const on = it === value;
      return (
        <Press key={it} onPress={() => onChange(it)} style={[st.chip, on && st.chipOn]}>
          <Text style={[st.chipText, on && st.chipTextOn]}>{label ? label(it) : it}</Text>
        </Press>
      );
    })}
  </ScrollView>
);

export const Hairline = ({ inset = 20 }: { inset?: number }) => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.line, marginLeft: inset }} />;

export const Pill = ({ text, color = C.gold, solid }: { text: string; color?: string; solid?: boolean }) => (
  <View style={{ paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, backgroundColor: solid ? color : alpha(color, 0.16) }}>
    <Text style={{ color: solid ? onColor(color) : color, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' }}>{text}</Text>
  </View>
);

export const LiveDot = () => <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.live }} />;

const st = StyleSheet.create({
  chip: { paddingHorizontal: 14, height: 34, borderRadius: 17, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, justifyContent: 'center' },
  chipOn: { backgroundColor: C.text, borderColor: C.text },
  chipText: { color: C.sub, fontWeight: '700', fontSize: 13.5 },
  chipTextOn: { color: C.bg },
});
