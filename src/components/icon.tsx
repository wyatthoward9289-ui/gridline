import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Platform, Text, type ColorValue } from 'react-native';

// SF Symbols on iOS. Android and web get a simple emoji fallback.
const FALLBACK: Partial<Record<string, string>> = {
  'bell.fill': '🔔', bell: '🔔', 'heart.fill': '❤️', heart: '🤍', 'bubble.right.fill': '💬', 'bubble.right': '💬',
  'paperplane.fill': '➤', 'plus': '+', 'xmark': '✕', 'chevron.left': '‹', 'chevron.right': '›', 'magnifyingglass': '🔍',
  'checkmark.seal.fill': '✔︎', 'trash': '🗑', 'lock.fill': '🔒', 'play.fill': '▶', 'camera.fill': '📷', 'gearshape.fill': '⚙️',
  'star.fill': '★', 'arrow.up': '▲', 'arrow.down': '▼', 'shield.lefthalf.filled': '🛡', 'square.and.arrow.up': '⇪',
  'music.note': '♪', 'video.fill': '🎥', 'checkmark': '✓', 'flag.fill': '⚑', 'eye.slash': '🙈', 'link': '🔗',
};

type Props = { name: SFSymbol; size?: number; color?: ColorValue };

export const Icon = ({ name, size = 22, color = '#fff' }: Props) => {
  const fallback = (
    <Text style={{ fontSize: size * 0.8, color, lineHeight: size, width: size, textAlign: 'center' }}>{FALLBACK[name] ?? '•'}</Text>
  );
  if (Platform.OS !== 'ios') return fallback;
  return <SymbolView name={name} size={size} tintColor={color} fallback={fallback} />;
};
