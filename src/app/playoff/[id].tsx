import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiveChatList } from '@/components/live-chat';
import { SafeInput } from '@/components/safe-input';
import { SchoolShield } from '@/components/school-shield';
import { Button, Card, Chip, Hud, Note, Pill, PressableScale, SectionTitle } from '@/components/ui';
import { findSchool, SCHOOLS } from '@/data';
import { sameTeam, SIX_MAN_FINALS, TX_BRACKETS, withLive, type Game, type Team } from '@/data/playoffs';
import { useCloud } from '@/lib/cloud';
import { agoLabel, useLive } from '@/lib/live';
import { reportScore, useGameChat } from '@/lib/social';
import { friendlyError } from '@/lib/supabase';
import { BRAND, FONT, usePalette } from '@/lib/theme';

// The online database names each team's school; offline, match the bracket name instead.
const schoolFor = (t: Team) => (t.schoolId ? findSchool(t.schoolId) : SCHOOLS.find((s) => s.state === 'TX' && !s.sample && sameTeam(t.name, s.name)));

const Side = ({ t, score, show }: { t: Team; score?: number; show: boolean }) => {
  const router = useRouter();
  const school = schoolFor(t);
  const body = (
    <View style={{ alignItems: 'center', gap: 6 }}>
      {school ? <SchoolShield school={school} size={58} /> : <View style={styles.blank} />}
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14, textAlign: 'center' }} numberOfLines={2}>
        {t.name.startsWith('Winner') ? 'TBD' : t.name}
      </Text>
      {t.record ? <Text style={{ color: '#ffffff99', fontSize: 12 }}>{t.record}</Text> : null}
      {show ? <Text style={styles.score}>{score ?? 0}</Text> : null}
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      {school ? (
        <PressableScale onPress={() => router.push(`/school/${school.id}`)} accessibilityLabel={t.name}>
          {body}
        </PressableScale>
      ) : (
        body
      )}
    </View>
  );
};

// Form for a verified coach (or the Gridline admin) to post the score.
const ReportScore = ({ g }: { g: Game }) => {
  const p = usePalette();
  const [a, setA] = useState(g.sa !== undefined ? String(g.sa) : '');
  const [b, setB] = useState(g.sb !== undefined ? String(g.sb) : '');
  const [ot, setOt] = useState(!!g.ot);
  const [busy, setBusy] = useState(false);
  const ok = /^\d{1,3}$/.test(a) && /^\d{1,3}$/.test(b);
  const send = async (status: 'live' | 'final') => {
    setBusy(true);
    try {
      await reportScore({ game_id: g.id, score_a: Number(a), score_b: Number(b), ot, status });
      Alert.alert(status === 'final' ? 'Final score posted' : 'Live score posted', 'Everyone sees it right away, marked as coach-verified.');
    } catch (e) {
      Alert.alert('Score not posted', friendlyError(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card style={{ marginHorizontal: 16, gap: 10 }}>
      <Hud color={BRAND.green}>Coach-verified score</Hud>
      {[
        [g.a.name, a, setA],
        [g.b.name, b, setB],
      ].map(([name, val, set]) => (
        <View key={String(name)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ flex: 1, color: p.ink, fontWeight: '700' }} numberOfLines={1}>
            {String(name)}
          </Text>
          <TextInput
            value={val as string}
            onChangeText={(t) => (set as (v: string) => void)(t.replace(/\D/g, '').slice(0, 3))}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={p.mute}
            accessibilityLabel={`${String(name)} score`}
            style={[styles.num, { color: p.ink, backgroundColor: p.card2 }]}
          />
        </View>
      ))}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, color: p.ink }}>Went to overtime</Text>
        <Switch value={ot} onValueChange={setOt} trackColor={{ true: BRAND.blue }} accessibilityLabel="Went to overtime" />
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button label="Post live score" kind="ghost" disabled={!ok || busy} onPress={() => send('live')} style={{ flex: 1 }} />
        <Button label="Post final" kind="orange" disabled={!ok || busy} onPress={() => send('final')} style={{ flex: 1 }} />
      </View>
    </Card>
  );
};

function findGame(id: string, live: Record<string, Partial<Game>>) {
  for (const b of withLive(TX_BRACKETS, live)) for (const r of b.rounds) for (const g of r.games) if (g.id === id) return { g, label: b.label, round: r.name };
  const six = SIX_MAN_FINALS.find((x) => x.game.id === id);
  if (six) return { g: { ...six.game, ...live[six.game.id] }, label: six.label, round: 'State final' };
  return null;
}

export default function PlayoffGameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { feed } = useLive();
  const { profile } = useCloud();
  const chat = useGameChat(id);

  const found = findGame(id, feed.games);
  if (!found) return null;
  const { g, label, round } = found;
  const verified = feed.verified?.[g.id];
  const started = g.status !== 'scheduled' || g.sa !== undefined;
  const ids = [schoolFor(g.a)?.id, schoolFor(g.b)?.id].filter(Boolean);
  const canReport = !!profile && (profile.is_admin || (!!profile.coach_school && ids.includes(profile.coach_school))) && !g.a.name.startsWith('Winner') && !g.b.name.startsWith('Winner');

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: p.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <Stack.Screen options={{ title: `${label} · ${round.replace('State ', '')}` }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={[BRAND.blueDeep, BRAND.navy]} style={styles.board}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Side t={g.a} score={g.sa} show={started} />
            <View style={{ alignItems: 'center', gap: 6, width: 92, paddingTop: 16 }}>
              {g.status === 'live' ? <Pill label="● LIVE" color={BRAND.red} solid /> : null}
              <Text style={{ color: '#ffffffcc', fontWeight: '800', textAlign: 'center', fontFamily: FONT.mono, fontSize: 11 }}>
                {g.status === 'final' ? `FINAL${g.ot ? ' (OT)' : ''}` : g.status === 'live' ? 'IN PROGRESS' : (g.when ?? 'UPCOMING').toUpperCase()}
              </Text>
              {verified ? <Text style={{ color: BRAND.green, fontWeight: '800', fontSize: 12, textAlign: 'center' }}>✓ Coach-verified</Text> : null}
            </View>
            <Side t={g.b} score={g.sb} show={started} />
          </View>
          {g.site ? <Text style={{ color: '#ffffff99', textAlign: 'center', marginTop: 12, fontSize: 12.5 }}>{g.site}</Text> : null}
        </LinearGradient>

        {verified ? (
          <Note>
            Score posted by {verified.by}, {agoLabel(verified.at)}.
          </Note>
        ) : null}

        {canReport ? (
          <>
            <SectionTitle kicker="Only verified coaches of these two schools see this">Post the score</SectionTitle>
            <ReportScore g={g} />
          </>
        ) : null}

        <SectionTitle right={<Chip small label="Full bracket" onPress={() => router.push('/playoffs')} />}>Live chat</SectionTitle>
        <LiveChatList chat={chat} isAdmin={profile?.is_admin} />
      </ScrollView>
      {chat.signedIn ? (
        <SafeInput placeholder="Chat about this game…" onSend={(t) => chat.send(t).catch((e) => Alert.alert('Message not sent', friendlyError(e)))} bottom={insets.bottom} />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  board: { margin: 16, borderRadius: 24, padding: 18, borderCurve: 'continuous' },
  score: { color: '#fff', fontSize: 44, fontWeight: '900', fontStyle: 'italic', fontVariant: ['tabular-nums'] },
  blank: { width: 58, height: 58, borderRadius: 16, backgroundColor: '#ffffff22' },
  num: { width: 70, minHeight: 44, borderRadius: 12, textAlign: 'center', fontSize: 20, fontWeight: '900' },
});
