import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolShield } from '@/components/school-shield';
import { Button, Card, Chip, Hud, Note, PressableScale, SectionTitle } from '@/components/ui';
import { findSchool, SCHOOLS } from '@/data';
import { SIX_MAN_FINALS, TX_BRACKETS, withLive, type Game } from '@/data/playoffs';
import { useCloud } from '@/lib/cloud';
import { agoLabel, useLive } from '@/lib/live';
import { isFlagged } from '@/lib/safety';
import { ALERT_KINDS, deleteAlert, postAlert, useTeamAlerts, type AlertKind } from '@/lib/social';
import { friendlyError, supabase } from '@/lib/supabase';
import { BRAND, usePalette } from '@/lib/theme';

type Request = { id: number; display_name: string; school_id: string; title: string; note: string | null; status: 'pending' | 'approved' | 'denied'; created_at: string; user_id: string };
const TITLES = ['Head coach', 'Assistant coach', 'Athletic director', 'Team staff'];

const useInput = () => {
  const p = usePalette();
  return [styles.input, { color: p.ink, backgroundColor: p.card2 }];
};

// Pick a school by typing part of its name.
const SchoolPicker = ({ value, onChange }: { value: string | null; onChange: (id: string) => void }) => {
  const p = usePalette();
  const input = useInput();
  const [q, setQ] = useState('');
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    return SCHOOLS.filter((s) => !s.sample && `${s.name} ${s.city} ${s.state}`.toLowerCase().includes(t)).slice(0, 6);
  }, [q]);
  const picked = value ? findSchool(value) : undefined;
  return (
    <View style={{ gap: 8 }}>
      {picked ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <SchoolShield school={picked} size={36} />
          <Text style={{ color: p.ink, fontWeight: '800', flex: 1 }}>
            {picked.name} · {picked.city}, {picked.state}
          </Text>
        </View>
      ) : null}
      <TextInput value={q} onChangeText={setQ} placeholder="Search your school" placeholderTextColor={p.mute} style={input} accessibilityLabel="Search your school" />
      {hits.map((s) => (
        <PressableScale
          key={s.id}
          onPress={() => {
            onChange(s.id);
            setQ('');
          }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}>
          <SchoolShield school={s} size={30} />
          <Text style={{ color: p.ink }}>
            {s.name} <Text style={{ color: p.mute }}>· {s.city}, {s.state}</Text>
          </Text>
        </PressableScale>
      ))}
    </View>
  );
};

const RequestForm = ({ mine, onSent }: { mine: Request[]; onSent: () => void }) => {
  const p = usePalette();
  const input = useInput();
  const [school, setSchool] = useState<string | null>(null);
  const [title, setTitle] = useState(TITLES[0]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = mine.find((r) => r.status === 'pending');
  const send = async () => {
    if (!school) return;
    setBusy(true);
    try {
      const { error } = await supabase.from('coach_requests').insert({ school_id: school, title, note: note.trim() || null });
      if (error) throw error;
      Alert.alert('Request sent', 'Gridline will check it and verify your account. You’ll see the coach tools here once you’re approved.');
      onSent();
    } catch (e) {
      Alert.alert('Not sent', friendlyError(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <SectionTitle>Get verified</SectionTitle>
      {pending ? (
        <Card style={{ marginHorizontal: 16, gap: 6 }}>
          <Hud color={BRAND.orange}>Waiting for review</Hud>
          <Text style={{ color: p.ink, fontWeight: '800' }}>
            {pending.title} · {findSchool(pending.school_id)?.name ?? pending.school_id}
          </Text>
          <Text style={{ color: p.mute }}>Sent {agoLabel(pending.created_at)}. Gridline checks each coach before turning on score and alert tools.</Text>
        </Card>
      ) : (
        <Card style={{ marginHorizontal: 16, gap: 10 }}>
          <Text style={{ color: p.mute }}>Verified coaches can post official scores for their team’s games and send alerts to everyone who follows their school.</Text>
          <Hud>Your school</Hud>
          <SchoolPicker value={school} onChange={setSchool} />
          <Hud>Your job</Hud>
          <View style={styles.wrap}>
            {TITLES.map((t) => (
              <Chip key={t} label={t} on={title === t} onPress={() => setTitle(t)} />
            ))}
          </View>
          <Hud>How can we check? (optional)</Hud>
          <TextInput
            value={note}
            onChangeText={setNote}
            maxLength={300}
            multiline
            placeholder="e.g. Link to your staff page on the school website"
            placeholderTextColor={p.mute}
            style={[input, { minHeight: 70, paddingTop: 12 }]}
          />
          <Button label={busy ? 'Sending…' : 'Ask to be verified'} kind="orange" disabled={!school || busy || isFlagged(note)} onPress={send} />
        </Card>
      )}
      {mine.some((r) => r.status === 'denied') ? <Note>An earlier request wasn’t approved. You can send a new one with a link Gridline can check.</Note> : null}
    </>
  );
};

const AlertForm = ({ schoolId }: { schoolId: string }) => {
  const p = usePalette();
  const input = useInput();
  const [kind, setKind] = useState<AlertKind>('news');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const { alerts } = useTeamAlerts([schoolId]);
  const flagged = isFlagged(title) || isFlagged(body);
  const send = async () => {
    setBusy(true);
    try {
      await postAlert({ school_id: schoolId, kind, title: title.trim(), body: body.trim() });
      setTitle('');
      setBody('');
      Alert.alert('Alert sent', 'Everyone who follows your school sees it in their notifications.');
    } catch (e) {
      Alert.alert('Not sent', friendlyError(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <SectionTitle kicker={findSchool(schoolId)?.name}>Send a team alert</SectionTitle>
      <Card style={{ marginHorizontal: 16, gap: 10 }}>
        <View style={styles.wrap}>
          {ALERT_KINDS.map(([k, label]) => (
            <Chip key={k} small label={label} on={kind === k} onPress={() => setKind(k)} />
          ))}
        </View>
        <TextInput value={title} onChangeText={setTitle} maxLength={80} placeholder="Headline, e.g. Kickoff moved to 6 PM" placeholderTextColor={p.mute} style={input} />
        <TextInput value={body} onChangeText={setBody} maxLength={500} multiline placeholder="Details (optional)" placeholderTextColor={p.mute} style={[input, { minHeight: 70, paddingTop: 12 }]} />
        {flagged ? <Text style={{ color: BRAND.red, fontSize: 13 }}>Gridline Safety flagged a word. Edit it to send.</Text> : null}
        <Button label={busy ? 'Sending…' : 'Send alert'} kind="orange" disabled={title.trim().length < 2 || busy || flagged} onPress={send} />
      </Card>
      {alerts.length ? (
        <>
          <SectionTitle>Recent alerts</SectionTitle>
          <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
            {alerts.slice(0, 8).map((a, i) => (
              <View key={a.id} style={[{ paddingVertical: 10, flexDirection: 'row', gap: 10 }, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: p.ink, fontWeight: '800' }}>{a.title}</Text>
                  <Text style={{ color: p.mute, fontSize: 12 }}>
                    {a.poster_name} · {agoLabel(a.created_at)}
                  </Text>
                </View>
                <Chip small label="Delete" onPress={() => deleteAlert(a.id).catch((e) => Alert.alert('Couldn’t delete', friendlyError(e)))} />
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </>
  );
};

// Playoff games this coach can post scores for.
const MyGames = ({ schoolId, all }: { schoolId: string | null; all: boolean }) => {
  const p = usePalette();
  const router = useRouter();
  const { feed } = useLive();
  const games = useMemo(() => {
    const list: { g: Game; label: string }[] = [];
    for (const b of withLive(TX_BRACKETS, feed.games)) for (const r of b.rounds) for (const g of r.games) list.push({ g, label: `${b.label} · ${r.name.replace('State ', '')}` });
    for (const s of SIX_MAN_FINALS) list.push({ g: { ...s.game, ...feed.games[s.game.id] }, label: s.label });
    return list.filter(({ g }) => (all ? g.status !== 'final' : g.a.schoolId === schoolId || g.b.schoolId === schoolId)).filter(({ g }) => !g.a.name.startsWith('Winner') && !g.b.name.startsWith('Winner'));
  }, [feed.games, schoolId, all]);
  return (
    <>
      <SectionTitle kicker={all ? 'Admin: every open game' : undefined}>Post scores</SectionTitle>
      <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
        {games.length === 0 ? <Text style={{ color: p.mute, paddingVertical: 10 }}>No playoff games for your school right now.</Text> : null}
        {games.map(({ g, label }, i) => (
          <PressableScale key={g.id} onPress={() => router.push(`/playoff/${g.id}`)} style={[{ paddingVertical: 10 }, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
            <Hud>{label}</Hud>
            <Text style={{ color: p.ink, fontWeight: '800' }}>
              {g.a.name} {g.sa ?? ''} vs {g.b.name} {g.sb ?? ''}
            </Text>
            <Text style={{ color: g.status === 'final' ? p.mute : BRAND.orange, fontSize: 12 }}>{g.status === 'final' ? 'Final' : g.status === 'live' ? 'Live' : (g.when ?? 'Upcoming')}</Text>
          </PressableScale>
        ))}
      </Card>
    </>
  );
};

const AdminPanel = ({ requests, reload }: { requests: Request[]; reload: () => void }) => {
  const p = usePalette();
  const pending = requests.filter((r) => r.status === 'pending');
  const review = async (r: Request, approve: boolean) => {
    const { error } = await supabase.rpc('review_coach', { request_id: r.id, approve });
    if (error) Alert.alert('Didn’t work', friendlyError(error));
    reload();
  };
  return (
    <>
      <SectionTitle kicker="Only you see this">Coach requests ({pending.length})</SectionTitle>
      <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
        {pending.length === 0 ? <Text style={{ color: p.mute, paddingVertical: 10 }}>No coaches waiting.</Text> : null}
        {pending.map((r, i) => (
          <View key={r.id} style={[{ paddingVertical: 12, gap: 6 }, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
            <Text style={{ color: p.ink, fontWeight: '800' }}>
              {r.display_name} · {r.title}
            </Text>
            <Text style={{ color: p.mute }}>
              {findSchool(r.school_id)?.name ?? r.school_id} · asked {agoLabel(r.created_at)}
            </Text>
            {r.note ? <Text style={{ color: p.ink }}>“{r.note}”</Text> : null}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button label="Approve" style={{ flex: 1 }} onPress={() => review(r, true)} />
              <Button label="Deny" kind="ghost" style={{ flex: 1 }} onPress={() => review(r, false)} />
            </View>
          </View>
        ))}
      </Card>
      <Note>Check each coach before approving, for example on their school’s staff page. Approved coaches can post scores for their school’s games and send team alerts.</Note>
    </>
  );
};

const AdminCode = ({ onDone }: { onDone: () => void }) => {
  const p = usePalette();
  const input = useInput();
  const [code, setCode] = useState('');
  const [open, setOpen] = useState(false);
  const claim = async () => {
    const { data, error } = await supabase.rpc('claim_admin', { code });
    if (error || !data) Alert.alert('That code didn’t work', 'Check it and try again. Each code works once.');
    else {
      Alert.alert('You’re the Gridline admin', 'You can now approve coaches and post any score.');
      onDone();
    }
  };
  if (!open) return <Note><Text onPress={() => setOpen(true)} style={{ color: BRAND.blue }}>Have an admin code?</Text></Note>;
  return (
    <Card style={{ margin: 16, gap: 8 }}>
      <Hud>Admin code</Hud>
      <TextInput value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="GRID-XXXXXXXX" placeholderTextColor={p.mute} style={input} />
      <Button label="Use code" disabled={code.trim().length < 6} onPress={claim} />
    </Card>
  );
};

export default function CoachScreen() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, profile, refreshProfile } = useCloud();
  const [requests, setRequests] = useState<Request[]>([]);
  const load = useCallback(() => {
    if (!session) return;
    supabase
      .from('coach_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setRequests((data ?? []) as Request[]));
  }, [session]);
  useEffect(() => {
    load();
    refreshProfile().catch(() => {});
  }, [load, refreshProfile]);

  if (!session) {
    return (
      <View style={{ flex: 1, backgroundColor: p.bg, padding: 16, gap: 12 }}>
        <Text style={{ color: p.ink, fontSize: 18, fontWeight: '800' }}>Sign in first</Text>
        <Text style={{ color: p.mute }}>Coach tools need a Gridline account.</Text>
        <Button label="Sign in or create account" onPress={() => router.replace('/account')} />
      </View>
    );
  }
  const mine = requests.filter((r) => r.user_id === session.user.id);
  const coachSchool = profile?.coach_school ?? null;
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: p.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled">
        {coachSchool ? (
          <Card style={{ margin: 16, gap: 4, borderColor: `${BRAND.green}88`, borderWidth: 1.5 }}>
            <Hud color={BRAND.green}>✓ Verified coach</Hud>
            <Text style={{ color: p.ink, fontSize: 18, fontWeight: '900' }}>
              {profile?.coach_title} · {findSchool(coachSchool)?.name}
            </Text>
          </Card>
        ) : null}
        {profile?.is_admin ? <AdminPanel requests={requests} reload={load} /> : null}
        {coachSchool || profile?.is_admin ? <MyGames schoolId={coachSchool} all={!!profile?.is_admin && !coachSchool} /> : null}
        {coachSchool ? <AlertForm schoolId={coachSchool} /> : null}
        {!coachSchool ? <RequestForm mine={mine} onSent={load} /> : null}
        {!profile?.is_admin ? <AdminCode onDone={() => refreshProfile().then(load)} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 48, borderRadius: 12, paddingHorizontal: 12, fontSize: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
