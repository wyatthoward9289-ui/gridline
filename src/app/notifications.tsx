import { useRouter, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Display, GlyphTile, PressableScale } from '@/components/ui';
import type { SFSymbol } from 'expo-symbols';
import { usePalette } from '@/lib/theme';

const ITEMS: { icon: SFSymbol; color: string; title: string; body: string; when: string; href: Href }[] = [
  { icon: 'dot.radiowaves.left.and.right', color: '#f0443a', title: 'Westlake vs. Lake Travis is live', body: 'Westlake leads 24–21 with 2:11 left in the 4th.', when: 'Now', href: '/game/g1' },
  { icon: 'signature', color: '#17b26a', title: 'Jaylen Carter committed to Texas', body: 'A player on your scout board just committed.', when: '2h', href: '/player/p1' },
  { icon: 'heart.fill', color: '#ff4d1a', title: 'scout_jt liked your comment', body: '"That read on the 3rd TD was elite."', when: '5h', href: '/comments/c2' },
  { icon: 'trophy.fill', color: '#c9a227', title: 'Final: Allen 28, Highland Park 17', body: 'Score verified by both coaches.', when: 'Yesterday', href: '/game/g2' },
  { icon: 'newspaper.fill', color: '#2b5bff', title: 'New story', body: 'Which high schools have the most alumni in Madden 27?', when: 'Yesterday', href: '/news/n1' },
];

export default function NotificationsSheet() {
  const p = usePalette();
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: p.card }}>
      <View style={styles.head}>
        <Display size={24} style={{ flex: 1 }}>
          Notifications
        </Display>
        <Pressable onPress={() => router.back()} accessibilityLabel="Close" hitSlop={10} style={[styles.close, { backgroundColor: p.card2 }]}>
          <Icon name="xmark" size={16} color={p.ink} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        {ITEMS.map((n) => (
          <PressableScale
            key={n.title}
            onPress={() => {
              router.back();
              router.push(n.href);
            }}
            style={[styles.row, { borderBottomColor: p.line }]}>
            <GlyphTile icon={n.icon} size={40} colors={[n.color, '#0b0f1c']} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }}>{n.title}</Text>
              <Text style={{ color: p.mute, fontSize: 13.5 }}>{n.body}</Text>
            </View>
            <Text style={{ color: p.mute, fontSize: 12 }}>{n.when}</Text>
          </PressableScale>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 10 },
  close: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
});
