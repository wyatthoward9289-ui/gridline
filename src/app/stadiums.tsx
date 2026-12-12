import * as WebBrowser from 'expo-web-browser';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Chip, Hud, Note, Pill, PressableScale } from '@/components/ui';
import { findSchool } from '@/data';
import { VENUES, type Venue } from '@/data/venues';
import { BRAND, FONT, usePalette } from '@/lib/theme';

const KINDS = ['All', 'State finals', 'Playoff site', 'High school home'] as const;
type Kind = (typeof KINDS)[number];

const Fact = ({ label, value }: { label: string; value: string }) => {
  const p = usePalette();
  return (
    <View style={{ flex: 1, minWidth: 120, gap: 2 }}>
      <Text style={{ color: p.mute, fontFamily: FONT.mono, fontSize: 10, letterSpacing: 1.2 }}>{label.toUpperCase()}</Text>
      <Text style={{ color: p.ink, fontSize: 14, fontWeight: '700' }}>{value}</Text>
    </View>
  );
};

const VenueCard = ({ v }: { v: Venue }) => {
  const p = usePalette();
  const router = useRouter();
  const home = v.home ? findSchool(v.home) : undefined;
  return (
    <View style={[styles.card, { backgroundColor: p.card, borderColor: p.line }]}>
      <LinearGradient colors={[v.colors[0], '#05070d']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        {/* simple field lines so every card has a stadium feel */}
        <View style={styles.field}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <View key={i} style={[styles.yard, { left: `${8 + i * 14}%` }]} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Pill label={v.kind.toUpperCase()} color={v.kind === 'State finals' ? BRAND.orange : '#ffffff'} solid={v.kind === 'State finals'} />
        </View>
        <Text style={styles.name}>{v.name}</Text>
        <Text style={styles.city}>
          {v.city}, {v.state}
        </Text>
      </LinearGradient>
      <View style={{ padding: 14, gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <Fact label="Capacity" value={v.capacity} />
          <Fact label="Opened" value={String(v.opened)} />
          {v.cost ? <Fact label="Cost" value={v.cost} /> : null}
          {v.owner ? <Fact label="Owner" value={v.owner} /> : null}
        </View>
        <Text style={{ color: p.ink, fontSize: 14, lineHeight: 20 }}>{v.hosts}</Text>
        {v.address ? <Text style={{ color: p.mute, fontSize: 13 }}>{v.address}</Text> : null}
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {home ? (
            <PressableScale onPress={() => router.push(`/school/${home.id}`)} style={[styles.btn, { backgroundColor: p.card2 }]} accessibilityLabel={`Open ${home.name}`}>
              <Icon name="house.fill" size={13} color={p.ink} />
              <Text style={{ color: p.ink, fontWeight: '700', fontSize: 13 }}>{home.name}</Text>
            </PressableScale>
          ) : null}
          <PressableScale onPress={() => WebBrowser.openBrowserAsync(v.source.url).catch(() => {})} style={[styles.btn, { backgroundColor: p.card2 }]} accessibilityLabel={`Source: ${v.source.label}`}>
            <Text style={{ color: p.mute, fontSize: 12 }}>Source: {v.source.label}</Text>
          </PressableScale>
        </View>
      </View>
    </View>
  );
};

export default function StadiumsScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<Kind>('All');
  const list = VENUES.filter((v) => kind === 'All' || v.kind === kind);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.bg }} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 30 }}>
      <Hud color={BRAND.orange}>Stadium guide</Hud>
      <Text style={{ color: p.ink, fontSize: 26, fontWeight: '900' }}>Where Texas football is played</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {KINDS.map((k) => (
          <Chip key={k} small label={k} on={kind === k} onPress={() => setKind(k)} />
        ))}
      </ScrollView>
      {list.map((v) => (
        <VenueCard key={v.id} v={v} />
      ))}
      <Note>Every number here comes from the source on its card. Where sources disagreed or we couldn&apos;t confirm something, we left it out. More stadiums will be added as they&apos;re checked.</Note>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', borderCurve: 'continuous' },
  hero: { height: 150, padding: 14, justifyContent: 'flex-end', gap: 4 },
  field: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 70, backgroundColor: 'rgba(23,178,106,0.22)' },
  yard: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.25)' },
  name: { color: '#fff', fontSize: 22, fontWeight: '900' },
  city: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontFamily: FONT.mono, letterSpacing: 0.5 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
});
