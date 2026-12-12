import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Platform, Text, type ColorValue } from 'react-native';

// SF Symbols on iOS. Android and web get a simple emoji fallback.
const FALLBACK: Partial<Record<string, string>> = {
  'bell.fill': '🔔', bell: '🔔', 'heart.fill': '❤️', heart: '🤍', 'bubble.right.fill': '💬', 'bubble.right': '💬',
  'paperplane.fill': '➤', 'plus': '+', 'xmark': '✕', 'chevron.left': '‹', 'chevron.right': '›', 'magnifyingglass': '🔍',
  'checkmark.seal.fill': '✔︎', 'trash': '🗑', 'lock.fill': '🔒', 'play.fill': '▶', 'camera.fill': '📷', 'gearshape.fill': '⚙️',
  'star.fill': '★', 'arrow.up': '▲', 'arrow.down': '▼', 'shield.lefthalf.filled': '🛡', 'square.and.arrow.up': '⇪',
  'scalemass.fill': '⚖︎', 'gamecontroller.fill': '🎮', 'football.fill': '🏈', 'sportscourt.fill': '🏟', 'trophy.fill': '🏆', 'flame.fill': '🔥',
  'book.fill': '📘', 'brain.head.profile': '🧠', 'list.bullet.clipboard.fill': '📋', 'building.columns.fill': '🏫', 'iphone': '📱', 'sun.max.fill': '☀︎',
  'moon.fill': '☾', 'newspaper.fill': '📰', 'signature': '✍︎', 'dot.radiowaves.left.and.right': '◉', 'person.crop.circle.badge.questionmark': '?',
  'chart.bar.fill': '▤', 'bell.badge.fill': '🔔', 'arrow.up.arrow.down': '⇅', 'info.circle.fill': 'ⓘ', 'chevron.up': '▲', 'chevron.down': '▼',
  'music.note': '♪', 'video.fill': '🎥', 'checkmark': '✓', 'flag.fill': '⚑', 'eye.slash': '🙈', 'link': '🔗', 'calendar': '📅', 'mappin.and.ellipse': '📍', 'line.3.horizontal': '☰', 'bolt.fill': '⚡', 'person.2.fill': '👥', 'house.fill': '⌂', 'list.number': '№',
};

type Props = { name: SFSymbol; size?: number; color?: ColorValue };

export const Icon = ({ name, size = 22, color = '#fff' }: Props) => {
  const fallback = (
    <Text style={{ fontSize: size * 0.8, color, lineHeight: size, width: size, textAlign: 'center' }}>{FALLBACK[name] ?? '•'}</Text>
  );
  if (Platform.OS !== 'ios') return fallback;
  return <SymbolView name={name} size={size} tintColor={color} fallback={fallback} />;
};
