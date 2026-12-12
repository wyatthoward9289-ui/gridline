import { Link, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolShield } from '@/components/school-shield';
import { Chip, Hud, Note, PressableScale } from '@/components/ui';
import { SCHOOLS, type School } from '@/data';
import { FINALS_INFO, PLAYOFF_SOURCES, sameTeam, SIX_MAN_FINALS, TX_BRACKETS, withLive, type Bracket, type Game, type Team } from '@/data/playoffs';
import { agoLabel, useLive } from '@/lib/live';
import { useStore } from '@/lib/store';
import { BRAND, FONT, usePalette } from '@/lib/theme';

const H = 92; // height of one quarterfinal slot
const COL = 214;

// Bracket names use the UIL's style ("Comal Smithson Valley"); match them to schools in the app.
const TX = SCHOOLS.filter((s) => s.state === 'TX');
const schoolFor = (t: Team): School | undefined => {
  if (t.name.startsWith('Winner')) return undefined;
  return TX.find((s) => s.name === t.name) ?? TX.find((s) => sameTeam(t.name, s.name));
};

const TeamLine = ({ t, score, won, done }: { t: Team; score?: number; won: boolean; done: boolean }) => {
  const p = usePalette();
  const router = useRouter();
  const school = schoolFor(t);
  const tbd = t.name.startsWith('Winner');
  const body = (
    <View style={styles.team}>
      {school ? <SchoolShield school={school} size={22} animate={false} /> : <View style={[styles.dot, { backgroundColor: p.card2 }]} />}
      <Text numberOfLines={1} style={{ flex: 1, color: tbd ? p.mute : done && !won ? p.mute : p.ink, fontWeight: won ? '900' : '600', fontSize: tbd ? 11.5 : 13.5 }}>
        {t.name}
        {t.record ? <Text style={{ color: p.mute, fontWeight: '500', fontSize: 11 }}> {t.record}</Text> : null}
      </Text>
      {score !== undefined ? <Text style={{ color: won ? p.ink : p.mute, fontWeight: '900', fontFamily: FONT.mono, fontSize: 14 }}>{score}</Text> : null}
    </View>
  );
  return school ? (
    <PressableScale onPress={() => router.push(`/school/${school.id}`)} accessibilityLabel={t.name} haptic={false}>
      {body}
    </PressableScale>
  ) : (
    body
  );
};

const GameBox = ({ g }: { g: Game }) => {
  const p = usePalette();
  const done = g.status === 'final' && g.sa !== undefined && g.sb !== undefined;
  const aWon = done && g.sa! > g.sb!;
  const live = g.status === 'live';
  const router = useRouter();
  return (
    <PressableScale onPress={() => router.push(`/playoff/${g.id}`)} haptic={false} accessibilityLabel={`${g.a.name} vs ${g.b.name}: scores and live chat`} style={[styles.box, { backgroundColor: p.card, borderColor: live ? `${BRAND.red}aa` : p.line }]}>
      <TeamLine t={g.a} score={g.sa} won={aWon} done={done} />
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: p.line }} />
      <TeamLine t={g.b} score={g.sb} won={done && !aWon} done={done} />
      <Text numberOfLines={1} style={{ color: live ? BRAND.red : done ? p.mute : BRAND.orange, fontFamily: FONT.mono, fontSize: 9.5, letterSpacing: 0.8, marginTop: 3 }}>
        {live ? `LIVE${g.when ? ` · ${g.when}` : ''}` : done ? `FINAL${g.ot ? ' (OT)' : ''}${g.site ? ` · ${g.site}` : ''}` : `${g.when ?? ''}${g.site ? ` · ${g.site}` : ''}`.toUpperCase()}
      </Text>
    </PressableScale>
  );
};

// One round as a column; games are spread evenly so each lines up between the two games feeding it.
const Column = ({ title, games }: { title: string; games: Game[] }) => (
  <View style={{ width: COL }}>
    <Hud color={BRAND.orange}>{title}</Hud>
    <View style={{ height: H * 4, justifyContent: 'space-around', marginTop: 8 }}>
      {games.map((g) => (
        <GameBox key={g.id} g={g} />
      ))}
    </View>
  </View>
);

// Bracket lines joining pairs of games in the column to the left.
const Joints = ({ pairs, span }: { pairs: number; span: number }) => {
  const p = usePalette();
  return (
    <View style={{ width: 18, height: H * 4, marginTop: 8 + 15 }}>
      {Array.from({ length: pairs }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: 0, width: 10, top: (i * 2 + 0.5) * span, height: span, borderColor: p.line, borderTopWidth: 1.5, borderBottomWidth: 1.5, borderRightWidth: 1.5, borderTopRightRadius: 6, borderBottomRightRadius: 6 }}>
          <View style={{ position: 'absolute', left: 10, top: span / 2 - 1, width: 8, height: 1.5, backgroundColor: p.line }} />
        </View>
      ))}
    </View>
  );
};


const winnerOf = (g: Game) => (g.status === 'final' && g.sa !== undefined && g.sb !== undefined ? (g.sa > g.sb ? g.a.name : g.b.name) : undefined);

// Bracket challenge: pick the open games in this bracket. Finalists come from real results or your own semifinal picks.
const PickEm = ({ b, extra, all }: { b?: Bracket; extra: Game[]; all: Game[] }) => {
  const p = usePalette();
  const { bracketPicks, update } = useStore();
  const decided = all.filter((g) => winnerOf(g) && bracketPicks[g.id]);
  const right = decided.filter((g) => winnerOf(g) === bracketPicks[g.id]).length;
  const made = Object.keys(bracketPicks).length;
  const rows: { g: Game; a: string; b: string; round: string }[] = [];
  if (b) {
    const [s1, s2] = b.rounds[1].games;
    const f = b.rounds[2].games[0];
    for (const g of [s1, s2]) if (!winnerOf(g)) rows.push({ g, a: g.a.name, b: g.b.name, round: 'Semifinal' });
    const fa = winnerOf(s1) ?? bracketPicks[s1.id];
    const fb = winnerOf(s2) ?? bracketPicks[s2.id];
    if (!winnerOf(f) && fa && fb) rows.push({ g: f, a: fa, b: fb, round: 'State final' });
  }
  for (const g of extra) if (!winnerOf(g)) rows.push({ g, a: g.a.name, b: g.b.name, round: 'State final' });
  const set = (id: string, name: string) => {
    const next = { ...bracketPicks, [id]: name };
    // Changing a semifinal pick clears a final pick that no longer fits.
    if (b && b.rounds[1].games.some((g) => g.id === id)) {
      const f = b.rounds[2].games[0];
      const old = bracketPicks[id];
      if (old && old !== name && next[f.id] === old) delete next[f.id];
    }
    update({ bracketPicks: next });
  };
  return (
    <View style={[styles.champ, { backgroundColor: p.card, borderColor: `${BRAND.blue}66` }]}>
      <Hud color={BRAND.blue}>Bracket challenge</Hud>
      <Text style={{ color: p.ink, fontSize: 18, fontWeight: '900' }}>
        {decided.length ? `${right} of ${decided.length} right so far` : made ? `${made} picks in` : 'Pick the winners'}
      </Text>
      {rows.length ? (
        rows.map(({ g, a, b: bn, round }) => (
          <View key={g.id} style={{ gap: 6, marginTop: 8 }}>
            <Text style={{ color: p.mute, fontSize: 11.5, fontFamily: FONT.mono }}>{`${round} · ${g.when ?? ''}`.toUpperCase()}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[a, bn].map((n) => {
                const on = bracketPicks[g.id] === n;
                return (
                  <PressableScale key={n} onPress={() => set(g.id, n)} style={[styles.pick, { borderColor: on ? BRAND.blue : p.line, backgroundColor: on ? `${BRAND.blue}22` : p.card2 }]} accessibilityLabel={`Pick ${n}`} accessibilityState={{ selected: on }}>
                    <Text numberOfLines={1} style={{ color: p.ink, fontWeight: on ? '900' : '700', fontSize: 13.5 }}>
                      {on ? '✓ ' : ''}
                      {n}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>
        ))
      ) : (
        <Text style={{ color: p.mute, fontSize: 13 }}>Every game here is decided. Check another division.</Text>
      )}
      <Text style={{ color: p.mute, fontSize: 12, marginTop: 6 }}>Picks save on this phone. Friend leaderboards are coming with accounts.</Text>
    </View>
  );
};

export default function PlayoffsScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { feed, status, refresh, checkedAt } = useLive();
  const brackets = useMemo(() => withLive(TX_BRACKETS, feed.games), [feed]);
  const [id, setId] = useState(brackets[0].id);
  const [pulling, setPulling] = useState(false);
  const six = id === 'sixman';
  const sixGames = SIX_MAN_FINALS.map((x) => ({ ...x, game: { ...x.game, ...feed.games[x.game.id] } }));
  const b = brackets.find((x) => x.id === id) ?? brackets[0];
  const champ = b.rounds[2].games[0];
  const champDone = champ.status === 'final' && champ.sa !== undefined && champ.sb !== undefined;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: p.bg }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={async () => (setPulling(true), await refresh(), setPulling(false))} tintColor={p.mute} />}>
      <View style={{ paddingHorizontal: 16, paddingTop: 14, gap: 4 }}>
        <Hud color={BRAND.orange}>UIL · Texas · 2026 · 11-man</Hud>
        <Text style={{ color: p.ink, fontSize: 26, fontWeight: '900' }}>Road to Arlington</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={[styles.pulse, { backgroundColor: status === 'live' ? BRAND.green : status === 'offline' ? BRAND.red : p.mute }]} />
          <Text style={{ color: p.mute, fontSize: 12 }}>
            {status === 'live' ? 'Live scores on' : status === 'offline' ? 'Offline, showing saved results' : status === 'checking' ? 'Checking for new scores…' : 'Results as of this app version'} · updated {agoLabel(feed.updatedAt)}
            {checkedAt ? ` · checked ${agoLabel(new Date(checkedAt).toISOString())}` : ''}
          </Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 12 }}>
        {brackets.map((x) => (
          <Chip key={x.id} small label={x.label.replace('Division ', 'D')} on={x.id === id} onPress={() => setId(x.id)} />
        ))}
        <Chip small label="1A Six-Man" on={six} onPress={() => setId('sixman')} />
      </ScrollView>

      {six ? (
        <View style={{ paddingHorizontal: 16, gap: 14 }}>
          {sixGames.map((x) => (
            <View key={x.label} style={{ gap: 8 }}>
              <Hud color={BRAND.orange}>{x.label} · State final</Hud>
              <GameBox g={x.game} />
            </View>
          ))}
          <Text style={{ color: p.mute, fontSize: 12.5, lineHeight: 18 }}>Six-man plays its semifinals a week before the 11-man classes, so both six-man state finals are already set.</Text>
        </View>
      ) : (
        <>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, flexDirection: 'row' }}>
        <Column title={b.rounds[0].name} games={b.rounds[0].games} />
        <Joints pairs={2} span={H} />
        <Column title={b.rounds[1].name} games={b.rounds[1].games} />
        <Joints pairs={1} span={H * 2} />
        <Column title={b.rounds[2].name} games={b.rounds[2].games} />
      </ScrollView>

      <View style={[styles.champ, { backgroundColor: p.card, borderColor: p.line }]}>
        <Hud>{b.label} state champion</Hud>
        <Text style={{ color: p.ink, fontSize: 18, fontWeight: '900' }}>{champDone ? (champ.sa! > champ.sb! ? champ.a.name : champ.b.name) : 'To be decided'}</Text>
        <Text style={{ color: p.mute, fontSize: 12 }}>{FINALS_INFO}</Text>
        <Link href="/stadiums" style={{ color: BRAND.orange, fontSize: 13, fontWeight: '700', marginTop: 4 }}>
          AT&amp;T Stadium and playoff sites in the stadium guide ›
        </Link>
      </View>
        </>
      )}
      <View style={six ? { marginTop: 4 } : undefined}>
        <PickEm b={six ? undefined : b} extra={six ? sixGames.map((x) => x.game) : []} all={[...brackets.flatMap((x) => x.rounds.flatMap((r) => r.games)), ...sixGames.map((x) => x.game)]} />
      </View>

      <Note>
        Swipe the bracket sideways to follow each round. Tap a team to open its school page. Pull down to check for new scores. TAPPS (private school) playoffs aren&apos;t included yet. Results come from:{' '}
        {PLAYOFF_SOURCES.map((s, i) => (
          <Text key={s.url}>
            {i ? ' · ' : ''}
            <Text style={{ color: BRAND.blue, fontWeight: '700' }} onPress={() => WebBrowser.openBrowserAsync(s.url).catch(() => {})}>
              {s.label}
            </Text>
          </Text>
        ))}
      </Note>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, borderCurve: 'continuous' },
  team: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 4 },
  dot: { width: 22, height: 22, borderRadius: 6 },
  pulse: { width: 7, height: 7, borderRadius: 4 },
  pick: { flex: 1, borderWidth: 1.5, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 10, alignItems: 'center', borderCurve: 'continuous' },
  champ: { marginHorizontal: 16, marginTop: 18, borderWidth: 1, borderRadius: 16, padding: 14, gap: 4, borderCurve: 'continuous' },
});
