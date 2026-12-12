import { useRouter, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Display, GlyphTile, PressableScale } from '@/components/ui';
import type { SFSymbol } from 'expo-symbols';
import { findSchool } from '@/data';
import { useCloud } from '@/lib/cloud';
import { agoLabel } from '@/lib/live';
import { useTeamAlerts, type AlertKind } from '@/lib/social';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

const ALERT_ICON: Record<AlertKind, SFSymbol> = { news: 'megaphone.fill', schedule: 'calendar', weather: 'cloud.bolt.fill', score: 'trophy.fill', tickets: 'ticket.fill' };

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
  const { follows } = useStore();
  const { session } = useCloud();
  const { alerts, status } = useTeamAlerts(follows);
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
        <Text style={[styles.group, { color: p.mute }]}>TEAM ALERTS FROM COACHES</Text>
        {alerts.map((a) => {
          const school = findSchool(a.school_id);
          return (
            <PressableScale
              key={`a${a.id}`}
              onPress={() => {
                router.back();
                router.push(`/school/${a.school_id}`);
              }}
              style={[styles.row, { borderBottomColor: p.line }]}>
              <GlyphTile icon={ALERT_ICON[a.kind] ?? 'megaphone.fill'} size={40} colors={school ? school.colors : [BRAND.blue, '#0b0f1c']} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: p.mute, fontSize: 12, fontWeight: '700' }}>{school?.name ?? a.school_id} · ✓ {a.poster_name}</Text>
                <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }}>{a.title}</Text>
                {a.body ? <Text style={{ color: p.mute, fontSize: 13.5 }}>{a.body}</Text> : null}
              </View>
              <Text style={{ color: p.mute, fontSize: 12 }}>{agoLabel(a.created_at)}</Text>
            </PressableScale>
          );
        })}
        {status === 'ready' && alerts.length === 0 ? (
          <Text style={[styles.empty, { color: p.mute }]}>
            No alerts yet from the {follows.length} schools you follow. Verified coaches post game-day news, schedule changes and weather updates here.
          </Text>
        ) : null}
        {status === 'offline' ? <Text style={[styles.empty, { color: p.mute }]}>Can’t load team alerts right now.</Text> : null}
        {!session ? (
          <Pressable
            onPress={() => {
              router.back();
              router.push('/account');
            }}>
            <Text style={[styles.empty, { color: BRAND.blue, fontWeight: '700' }]}>Coach a team? Sign in to get verified and send alerts.</Text>
          </Pressable>
        ) : null}
        <Text style={[styles.group, { color: p.mute }]}>SAMPLE NOTIFICATIONS</Text>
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
  group: { fontSize: 11, fontWeight: '800', letterSpacing: 1, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 },
  empty: { paddingHorizontal: 16, paddingVertical: 10, fontSize: 13.5, lineHeight: 19 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
});
