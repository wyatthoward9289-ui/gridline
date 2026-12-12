import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { memo, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { collegeColor, collegeLogoSrc, schoolLogoSrc } from '@/data/logo-map';
import { LinearGradient } from 'expo-linear-gradient';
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
  'square.and.arrow.up': '↑', sparkles: '✦', house: '⌂', 'house.fill': '⌂', 'bolt.fill': 'ϟ', rosette: '✪', 'paintbrush.fill': '✎', photo: '▣', 'crown.fill': '♛', 'trophy': '♛', 'bell': '◦', 'map': '⌖', 'map.fill': '⌖', 'calendar.badge.plus': '▦', 'checkmark.seal.fill': '✓', 'arrow.up.right.square': '↗', 'play.fill': '▶', 'bookmark.fill': '■', bookmark: '□', 'bell.fill': '•', 'calendar': '▦', 'mappin.and.ellipse': '⌖',
  'arrow.up': '▲', 'arrow.down': '▼', 'trophy.fill': '♛', 'sportscourt.fill': '▭', 'person.fill': '●', 'flame.fill': '▲', 'arrow.up.right': '↗', 'dollarsign.circle.fill': '$', 'figure.run': '➚', 'camera.fill': '◉', signature: '✍', 'tshirt.fill': '▽', 'megaphone.fill': '◁', 'person.2.fill': '⚇', 'binoculars.fill': '⊙', 'clipboard.fill': '▤', 'arrow.right': '→', 'doc.on.doc': '⧉', 'lock.fill': '⚿', 'sun.max.fill': '☀', 'cloud.fog.fill': '☁', 'cloud.rain.fill': '☂', snowflake: '❄', 'cloud.bolt.fill': 'ϟ', 'qrcode': '▦', 'envelope.fill': '✉', 'stopwatch.fill': '◷', 'checklist': '☑', 'scope': '◎', 'cloud.sun.fill': '☀', 'person.3.fill': '⚇', 'rectangle.stack.fill': '▤', 'slider.horizontal.3': '≡',
  'line.3.horizontal.decrease': '≡', 'ellipsis': '…', 'heart.fill': '♥', 'list.number': '#', 'gamecontroller.fill': '◆', 'graduationcap.fill': '▲', 'building.columns.fill': '▥',
};
export const Icon = ({ name, size = 18, color = C.text, weight = 'semibold' }: { name: SymbolViewProps['name'] & string; size?: number; color?: string; weight?: SymbolViewProps['weight'] }) =>
  Platform.OS === 'ios' ? (
    <SymbolView name={name} size={size} tintColor={color} weight={weight} />
  ) : (
    <Text style={{ color, fontSize: size * 0.95, lineHeight: size * 1.1, width: size * 1.1, textAlign: 'center', fontWeight: '700' }}>{WEB_GLYPH[name] ?? '•'}</Text>
  );

// Real logos sit on a chalk "puck" so dark logos never disappear on the night background.
// Logo tile: the real logo, large, on a glossy chalk tile with a team-color edge and glow.
const LogoTile = ({ src, size, tint, recyclingKey }: { src: object; size: number; tint: string; recyclingKey?: string }) => {
  const r = size * 0.3;
  return (
    <View style={{ width: size, height: size, borderRadius: r, backgroundColor: '#FBF9F4', ...(size >= 40 ? { boxShadow: `0 ${Math.round(size / 14)}px ${Math.round(size / 5)}px ${alpha(tint, 0.22)}` } : null) }}>
      <View style={{ ...StyleSheet.absoluteFill, borderRadius: r, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <LinearGradient colors={['#FFFFFF', '#F1EEE6']} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
        <Image source={src} style={{ width: size * 0.9, height: size * 0.9 }} contentFit="contain" transition={120} recyclingKey={recyclingKey} />
        <LinearGradient colors={['rgba(255,255,255,0.55)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 0.5 }} style={[StyleSheet.absoluteFill, { opacity: 0.5 }]} pointerEvents="none" />
        <View pointerEvents="none" style={{ ...StyleSheet.absoluteFill, borderRadius: r, borderWidth: Math.max(1, size / 36), borderColor: alpha(tint, 0.55) }} />
      </View>
    </View>
  );
};

export const SchoolLogo = memo(({ id, name, colors, size = 44 }: { id: string; name: string; colors: [string, string]; size?: number; ring?: boolean }) => {
  const src = schoolLogoSrc(id);
  if (!src) return <Monogram name={name} colors={colors} size={size} />;
  return <LogoTile src={src} size={size} tint={colors[0]} recyclingKey={id} />;
});

export const CollegeLogo = memo(({ name, size = 28 }: { name: string; size?: number }) => {
  const src = collegeLogoSrc(name);
  if (!src) {
    return (
      <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: C.sub, fontFamily: F.display, fontSize: size * 0.336 }}>{initials(name)}</Text>
      </View>
    );
  }
  return <LogoTile src={src} size={size} tint={collegeColor(name) ?? '#888888'} recyclingKey={name} />;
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
    <Text style={{ color: onColor(colors[0]), fontFamily: F.display, fontSize: size * 0.368, letterSpacing: -0.4, marginTop: -size * 0.03 }}>{initials(name)}</Text>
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
  <Text style={[{ color, fontFamily: F.mono, fontSize: 10.5, letterSpacing: 0.8, textTransform: 'uppercase' }, style]}>{children}</Text>
);

export const Display = ({ children, size = 34, color = C.text, style, numberOfLines }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; numberOfLines?: number }) => (
  <Text numberOfLines={numberOfLines} style={[{ color, fontFamily: F.display, fontSize: size, lineHeight: size * 0.98, letterSpacing: -size * 0.035 }, style]}>{children}</Text>
);

export const SectionTitle = ({ title, action, onAction, style }: { title: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 30, marginBottom: 12 }, style]}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 3, height: 14, borderRadius: 1, backgroundColor: C.gold }} />
      <Display size={19}>{title}</Display>
    </View>
    {action ? (
      <Press onPress={onAction} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, height: 24, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line }}>
        <Text style={{ color: C.sub, fontFamily: F.mono, fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase' }}>{action}</Text>
        <Icon name="arrow.up.right" size={9} color={C.gold} />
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
  <View style={{ paddingHorizontal: 6, paddingVertical: 2.5, borderRadius: 4, backgroundColor: solid ? color : alpha(color, 0.1), borderWidth: solid ? 0 : StyleSheet.hairlineWidth, borderColor: alpha(color, 0.45) }}>
    <Text style={{ color: solid ? onColor(color) : color, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.5, textTransform: 'uppercase' }}>{text}</Text>
  </View>
);

export const LiveDot = () => <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.live }} />;

const st = StyleSheet.create({
  chip: { paddingHorizontal: 12, height: 32, borderRadius: 8, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, justifyContent: 'center' },
  chipOn: { backgroundColor: C.text, borderColor: C.text },
  chipText: { color: C.sub, fontWeight: '600', fontSize: 13 },
  chipTextOn: { color: C.bg },
});

// Real photo of an adult player (Wikimedia Commons via Wikipedia), or initials when there is none.
export const Avatar = memo(({ uri, name, size = 40, ring }: { uri?: string; name: string; size?: number; ring?: string }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center', borderWidth: ring ? 2 : 0, borderColor: ring }}>
    {uri ? (
      <Image source={{ uri }} style={{ width: size, height: size }} contentFit="cover" contentPosition="top" transition={150} />
    ) : (
      <Text style={{ color: C.sub, fontFamily: F.display, fontSize: size * 0.32 }}>{initials(name)}</Text>
    )}
  </View>
));

// Labeled text field in the Pressbox style.
export const Field = ({ label, value, onChange, placeholder, keyboard, style, multiline }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; keyboard?: 'default' | 'decimal-pad' | 'number-pad' | 'url' | 'email-address'; style?: StyleProp<ViewStyle>; multiline?: boolean }) => (
  <View style={[{ gap: 6 }, style]}>
    <Text style={{ color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase' }}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={C.faint}
      keyboardType={keyboard ?? 'default'}
      autoCapitalize={keyboard === 'url' || keyboard === 'email-address' ? 'none' : 'sentences'}
      multiline={multiline}
      style={{ color: C.text, fontSize: 15, minHeight: multiline ? 84 : 44, paddingHorizontal: 12, paddingVertical: multiline ? 10 : 0, borderRadius: 10, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, textAlignVertical: multiline ? 'top' : 'center' }}
    />
  </View>
);
