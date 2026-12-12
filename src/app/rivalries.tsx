import * as WebBrowser from 'expo-web-browser';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolShield } from '@/components/school-shield';
import { Hud, Note, PressableScale } from '@/components/ui';
import { findSchool } from '@/data';
import { RIVALRIES, type Rivalry, type RivalrySide } from '@/data/rivalries';
import { fmtDate } from '@/data/recruiting-info';
import { BRAND, FONT, usePalette } from '@/lib/theme';

const Side = ({ side, score, won }: { side: RivalrySide; score?: number; won?: boolean }) => {
  const router = useRouter();
  const school = side.id ? findSchool(side.id) : undefined;
  const body = (
    <View style={{ alignItems: 'center', gap: 6, width: 120 }}>
      <SchoolShield school={school ?? { id: side.name, name: side.name, mascot: side.mascot, colors: [side.color, '#ffffff'] }} size={60} animate={false} />
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14, textAlign: 'center' }} numberOfLines={2}>
        {side.name}
      </Text>
      {score !== undefined ? <Text style={{ color: won ? '#fff' : 'rgba(255,255,255,0.5)', fontWeight: '900', fontSize: 32, fontVariant: ['tabular-nums'] }}>{score}</Text> : null}
    </View>
  );
  return school ? (
    <PressableScale onPress={() => router.push(`/school/${school.id}`)} accessibilityLabel={`Open ${side.name}`}>
      {body}
    </PressableScale>
  ) : (
    body
  );
};

const RivalryCard = ({ r }: { r: Rivalry }) => {
  const p = usePalette();
  return (
    <View style={[styles.card, { backgroundColor: p.card, borderColor: p.line }]}>
      <LinearGradient colors={[r.a.color, '#7d89a3', r.b.color]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.hero}>
        {r.nickname ? <Text style={styles.nick}>{r.nickname.toUpperCase()}</Text> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Side side={r.a} score={r.last?.sa} won={r.last?.winner === 'a'} />
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontFamily: FONT.mono, fontSize: 13 }}>VS</Text>
          <Side side={r.b} score={r.last?.sb} won={r.last?.winner === 'b'} />
        </View>
        {r.last ? <Text style={styles.when}>FINAL · {fmtDate(r.last.date).toUpperCase()}</Text> : null}
      </LinearGradient>
      <View style={{ padding: 14, gap: 10 }}>
        {r.last ? <Text style={{ color: p.ink, fontWeight: '700', fontSize: 14 }}>{r.last.text}</Text> : null}
        {r.series ? (
          <View style={[styles.series, { backgroundColor: p.card2 }]}>
            <Hud color={BRAND.orange}>All-time series</Hud>
            <Text style={{ color: p.ink, fontSize: 14, fontWeight: '700' }}>{r.series}</Text>
          </View>
        ) : null}
        {r.since ? <Text style={{ color: p.mute, fontSize: 13 }}>{r.since}</Text> : null}
        {r.next ? <Text style={{ color: p.mute, fontSize: 13 }}>{r.next}</Text> : null}
        <Text style={{ color: p.ink, fontSize: 14, lineHeight: 20 }}>{r.story}</Text>
        {r.sources.map((s) => (
          <PressableScale key={s.url} onPress={() => WebBrowser.openBrowserAsync(s.url).catch(() => {})} accessibilityLabel={`Source: ${s.label}`}>
            <Text style={{ color: p.mute, fontSize: 12, textDecorationLine: 'underline' }}>Source: {s.label}</Text>
          </PressableScale>
        ))}
      </View>
    </View>
  );
};

export default function RivalriesScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.bg }} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 30 }}>
      <Hud color={BRAND.orange}>Rivalries</Hud>
      <Text style={{ color: p.ink, fontSize: 26, fontWeight: '900' }}>The games towns circle every year</Text>
      {RIVALRIES.map((r) => (
        <RivalryCard key={r.id} r={r} />
      ))}
      <Note>Scores and series records are only shown when a dated source states them. Tap a school to open its page.</Note>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', borderCurve: 'continuous' },
  hero: { paddingVertical: 16, paddingHorizontal: 10, gap: 10 },
  nick: { color: '#fff', textAlign: 'center', fontFamily: FONT.mono, fontSize: 12, letterSpacing: 2 },
  when: { color: 'rgba(255,255,255,0.75)', textAlign: 'center', fontFamily: FONT.mono, fontSize: 11, letterSpacing: 1 },
  series: { borderRadius: 12, padding: 12, gap: 4 },
});
