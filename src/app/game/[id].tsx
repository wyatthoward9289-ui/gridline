import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiveChatList } from '@/components/live-chat';
import { SafeInput } from '@/components/safe-input';
import { SchoolShield } from '@/components/school-shield';
import { Card, Note, Pill, PressableScale, SectionTitle } from '@/components/ui';
import { schoolById } from '@/data';
import { useCloud } from '@/lib/cloud';
import { useGameChat } from '@/lib/social';
import { useStore } from '@/lib/store';
import { friendlyError } from '@/lib/supabase';
import { BRAND, usePalette } from '@/lib/theme';

const Side = ({ id, score, showScore }: { id: string; score?: number; showScore: boolean }) => {
  const router = useRouter();
  const s = schoolById(id);
  return (
    <PressableScale onPress={() => router.push(`/school/${id}`)} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
      <SchoolShield school={s} size={62} />
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }} numberOfLines={1}>
        {s.name}
      </Text>
      {showScore ? <Text style={styles.score}>{score}</Text> : null}
    </PressableScale>
  );
};

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { games, picks, update, profile } = useStore();
  const { profile: account } = useCloud();
  const chat = useGameChat(id);
  const g = games.find((x) => x.id === id);
  if (!g) return null;
  const home = schoolById(g.home);
  const away = schoolById(g.away);
  const pick = picks[g.id];
  const homePct = pick ? Math.min(99, g.pickPct + (pick === 'home' ? 1 : 0)) : g.pickPct;
  const canPick = g.status !== 'final';

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: p.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <Stack.Screen options={{ title: `${away.name} at ${home.name}` }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={[BRAND.blueDeep, BRAND.navy]} style={styles.board}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Side id={g.away} score={g.awayScore} showScore={g.status !== 'next'} />
            <View style={{ alignItems: 'center', gap: 6, width: 90 }}>
              {g.status === 'live' ? <Pill label="● LIVE" color={BRAND.red} solid /> : null}
              <Text style={{ color: '#ffffffcc', fontWeight: '800', textAlign: 'center' }}>{g.label}</Text>
              {g.status === 'final' ? <Text style={{ color: BRAND.green, fontWeight: '800', fontSize: 12 }}>✓ Verified score</Text> : null}
            </View>
            <Side id={g.home} score={g.homeScore} showScore={g.status !== 'next'} />
          </View>
        </LinearGradient>

        <SectionTitle>{canPick ? "Pick'em: who wins?" : "Pick'em results"}</SectionTitle>
        <Card style={{ marginHorizontal: 16, gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['away', 'home'] as const).map((side) => {
              const s = side === 'home' ? home : away;
              const on = pick === side;
              return (
                <PressableScale
                  key={side}
                  disabled={!canPick}
                  onPress={() => update({ picks: { ...picks, [g.id]: side } })}
                  style={[styles.pick, { borderColor: on ? BRAND.orange : p.line, backgroundColor: on ? `${BRAND.orange}1f` : p.card2 }]}>
                  <Text style={{ color: p.ink, fontWeight: '800' }}>{on ? '✓ ' : ''}{s.name}</Text>
                </PressableScale>
              );
            })}
          </View>
          <View style={[styles.bar, { backgroundColor: away.colors[0] }]}>
            <View style={{ width: `${homePct}%`, backgroundColor: home.colors[0], height: '100%', marginLeft: 'auto' }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: p.mute, fontWeight: '700' }}>{away.name} {100 - homePct}%</Text>
            <Text style={{ color: p.mute, fontWeight: '700' }}>{home.name} {homePct}%</Text>
          </View>
        </Card>

        {g.quarters ? (
          <>
            <SectionTitle kicker="Box score · sample">Line score</SectionTitle>
            <Card style={{ marginHorizontal: 16, gap: 8 }}>
              <View style={styles.lsRow}>
                <Text style={[styles.lsTeam, { color: p.mute }]}>TEAM</Text>
                {['1', '2', '3', '4'].map((q) => (
                  <Text key={q} style={[styles.lsCell, { color: p.mute }]}>
                    {q}
                  </Text>
                ))}
                <Text style={[styles.lsCell, { color: p.mute }]}>T</Text>
              </View>
              {([away, home] as const).map((s, side) => {
                const qs = g.quarters![side];
                const total = qs.reduce((a, b) => a + b, 0);
                return (
                  <View key={s.id} style={[styles.lsRow, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line, paddingTop: 8 }]}>
                    <View style={[styles.lsTeam, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                      <View style={{ width: 6, height: 18, borderRadius: 2, backgroundColor: s.colors[0] }} />
                      <Text style={{ color: p.ink, fontWeight: '800' }} numberOfLines={1}>
                        {s.name}
                      </Text>
                    </View>
                    {[0, 1, 2, 3].map((i) => (
                      <Text key={i} style={[styles.lsCell, { color: qs[i] == null ? p.mute : p.ink }]}>
                        {qs[i] ?? '–'}
                      </Text>
                    ))}
                    <Text style={[styles.lsCell, { color: p.ink, fontWeight: '900' }]}>{total}</Text>
                  </View>
                );
              })}
            </Card>
          </>
        ) : null}

        {g.stats ? (
          <>
            <SectionTitle kicker="Sample">Team stats</SectionTitle>
            <Card style={{ marginHorizontal: 16, gap: 14 }}>
              {g.stats.map(([label, a, h]) => {
                const lowerBetter = label === 'Turnovers' || label === 'Penalties';
                const aBetter = lowerBetter ? a < h : a > h;
                const total = a + h || 1;
                return (
                  <View key={label} style={{ gap: 6 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={[styles.statNum, { color: aBetter ? p.ink : p.mute }]}>{a}</Text>
                      <Text style={{ color: p.mute, fontWeight: '700', fontSize: 12.5 }}>{label}</Text>
                      <Text style={[styles.statNum, { color: !aBetter && a !== h ? p.ink : p.mute }]}>{h}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 4, height: 6 }}>
                      <View style={{ flex: a / total, backgroundColor: away.colors[0], borderRadius: 3, opacity: aBetter ? 1 : 0.45 }} />
                      <View style={{ flex: h / total, backgroundColor: home.colors[0], borderRadius: 3, opacity: !aBetter ? 1 : 0.45 }} />
                    </View>
                  </View>
                );
              })}
            </Card>
          </>
        ) : null}

        {g.plays.length ? (
          <>
            <SectionTitle>Scoring plays</SectionTitle>
            <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
              {g.plays.map(([title, detail], i) => (
                <View key={i} style={[styles.play, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
                  <Text style={{ color: p.ink, fontWeight: '800' }}>{title}</Text>
                  <Text style={{ color: p.mute }}>{detail}</Text>
                </View>
              ))}
            </Card>
          </>
        ) : null}

        <SectionTitle>Live chat</SectionTitle>
        {g.chat.length ? (
          <View style={{ paddingHorizontal: 16, gap: 8, marginBottom: 10 }}>
            {g.chat.map((m) => (
              <Text key={m.id} style={{ color: p.mute, fontSize: 15, lineHeight: 20 }}>
                <Text style={{ fontWeight: '800' }}>{m.mine ? profile.name : m.user} </Text>
                {m.text}
              </Text>
            ))}
          </View>
        ) : null}
        <LiveChatList chat={chat} isAdmin={account?.is_admin} />
        <Note>Sample game. The gray messages above are examples; new messages are real.</Note>
      </ScrollView>
      {chat.signedIn ? (
        <SafeInput placeholder="Chat with fans…" onSend={(t) => chat.send(t).catch((e) => Alert.alert('Message not sent', friendlyError(e)))} bottom={insets.bottom} />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  board: { margin: 16, borderRadius: 24, padding: 18, borderCurve: 'continuous' },
  score: { color: '#fff', fontSize: 44, fontWeight: '900', fontStyle: 'italic', fontVariant: ['tabular-nums'] },
  pick: { flex: 1, minHeight: 48, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  bar: { height: 10, borderRadius: 5, overflow: 'hidden', flexDirection: 'row' },
  play: { paddingVertical: 10, gap: 2 },
  lsRow: { flexDirection: 'row', alignItems: 'center' },
  lsTeam: { flex: 1 },
  lsCell: { width: 34, textAlign: 'center', fontWeight: '700', fontVariant: ['tabular-nums'] },
  statNum: { fontWeight: '900', fontSize: 16, fontVariant: ['tabular-nums'], minWidth: 40 },
});
