import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { SchoolRow } from '@/components/rows';
import { SchoolShield } from '@/components/school-shield';
import { ClipThumb } from '@/components/clip-thumb';
import { TeamArt } from '@/components/team-art';
import { Card, Hud, PressableScale, SectionTitle, TabHeader } from '@/components/ui';
import { NEWS, PLAYERS, schoolById, SCHOOLS, STATE_NAME } from '@/data';
import { TX_BRACKETS, withLive } from '@/data/playoffs';
import { stateRankings } from '@/data/schools-ranked';
import { agoLabel, useLive } from '@/lib/live';
import { useStore } from '@/lib/store';
import { BRAND, FONT, formatCount, usePalette } from '@/lib/theme';

const LiveDot = () => {
  const reduced = useReducedMotion();
  const o = useSharedValue(1);
  useEffect(() => {
    if (!reduced) o.set(withRepeat(withTiming(0.25, { duration: 700 }), -1, true));
  }, [o, reduced]);
  const st = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[styles.liveDot, st]} />;
};

// The biggest real game right now: a Texas state semifinal, preferring one with a team you follow.
const DAY_ORDER: Record<string, number> = { Thu: 0, Fri: 1, Sat: 2 };
const PlayoffHero = () => {
  const router = useRouter();
  const { feed } = useLive();
  const { follows } = useStore();
  const followed = new Set(follows.map((id) => schoolById(id)?.name).filter(Boolean));
  const semis = withLive(TX_BRACKETS, feed.games).flatMap((b) => b.rounds[1].games.map((g) => ({ g, label: b.label })));
  const open = semis.filter(({ g }) => g.status !== 'final').sort((a, b) => (a.g.status === 'live' ? -1 : 0) - (b.g.status === 'live' ? -1 : 0) || (DAY_ORDER[a.g.when?.slice(0, 3) ?? ''] ?? 9) - (DAY_ORDER[b.g.when?.slice(0, 3) ?? ''] ?? 9));
  const mine = open.find(({ g }) => [g.a.name, g.b.name].some((n) => [...followed].some((f) => n === f || n.endsWith(` ${f}`))));
  const pick = mine ?? open[0];
  if (!pick) return null;
  const { g, label } = pick;
  const live = g.status === 'live';
  return (
    <PressableScale onPress={() => router.push('/playoffs')} style={{ marginHorizontal: 16, marginTop: 14 }} accessibilityLabel={`${label} state semifinal: ${g.a.name} vs ${g.b.name}`}>
      <LinearGradient colors={[BRAND.blue, '#6d9bff']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.live}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {live ? <LiveDot /> : null}
          <Hud color="#fff">{`${live ? 'Live now' : mine ? 'Your team plays' : 'Up next'} · UIL ${label} state semifinal`}</Hud>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
          {[
            [g.a, g.sa],
            [g.b, g.sb],
          ].map(([t, sc], i) => {
            const team = t as typeof g.a;
            return (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <Text style={{ color: '#fff', fontWeight: '900', fontSize: 18, textAlign: 'center' }} numberOfLines={2}>
                  {team.name}
                </Text>
                <Text style={{ color: '#ffffffaa', fontFamily: FONT.mono, fontSize: 12 }}>{sc !== undefined ? String(sc) : team.record ?? ''}</Text>
              </View>
            );
          })}
        </View>
        <Text style={{ color: '#ffffffcc', fontSize: 13, textAlign: 'center' }}>{[g.when, g.site].filter(Boolean).join(' · ')}</Text>
        <Text style={{ color: '#fff', fontSize: 13, fontWeight: '800', textAlign: 'center' }}>See all 10 brackets ›</Text>
      </LinearGradient>
    </PressableScale>
  );
};

// Texas state semifinals at a glance; tap through to the full brackets.
const PlayoffStrip = () => {
  const p = usePalette();
  const router = useRouter();
  const { feed } = useLive();
  const semis = withLive(TX_BRACKETS, feed.games).flatMap((b) => b.rounds[1].games.map((g) => ({ g, label: b.label.replace('Division ', 'D') })));
  const order = { live: 0, scheduled: 1, final: 2 } as const;
  const day = (w?: string) => DAY_ORDER[w?.slice(0, 3) ?? ''] ?? 9;
  const list = [...semis].sort((a, b) => order[a.g.status] - order[b.g.status] || day(a.g.when) - day(b.g.when));
  return (
    <>
      <SectionTitle kicker={`UIL state semifinals · updated ${agoLabel(feed.updatedAt)}`} right={<Text onPress={() => router.push('/playoffs')} style={{ color: BRAND.blue, fontWeight: '800' }}>Brackets</Text>}>
        Texas playoffs
      </SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
        {list.map(({ g, label }) => {
          const done = g.status === 'final' && g.sa !== undefined && g.sb !== undefined;
          const aWon = done && g.sa! > g.sb!;
          return (
            <PressableScale key={g.id} onPress={() => router.push('/playoffs')} accessibilityLabel={`${label}: ${g.a.name} vs ${g.b.name}`} style={[styles.semi, { backgroundColor: p.card, borderColor: p.line }]}>
              <Hud color={done ? p.mute : BRAND.orange}>{`${label} · ${done ? 'Final' : g.when ?? ''}`}</Hud>
              {[
                [g.a.name, g.sa, aWon],
                [g.b.name, g.sb, done && !aWon],
              ].map(([n, sc, w]) => (
                <View key={String(n)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text numberOfLines={1} style={{ flex: 1, color: done && !w ? p.mute : p.ink, fontWeight: w ? '900' : '700', fontSize: 13.5 }}>
                    {String(n)}
                  </Text>
                  {sc !== undefined ? <Text style={{ color: w ? p.ink : p.mute, fontWeight: '900', fontFamily: FONT.mono }}>{String(sc)}</Text> : null}
                </View>
              ))}
            </PressableScale>
          );
        })}
      </ScrollView>
    </>
  );
};

export default function HomeScreen() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, follows, clips, homeState } = useStore();
  const national = stateRankings(SCHOOLS, 'H300').slice(0, 5);
  const homeList = stateRankings(SCHOOLS, homeState).slice(0, 5);
  // Newest real highlights, teams you follow first.
  const topClips = clips
    .filter((c) => c.yt)
    .sort((a, b) => Number(follows.includes(b.school)) - Number(follows.includes(a.school)) || (b.date ?? '').localeCompare(a.date ?? ''))
    .slice(0, 8);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Friday night lights';

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <TabHeader title="Gridline" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 4, gap: 2 }}>
          <Hud>{greet}</Hud>
          <Text style={{ color: p.ink, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 }}>{profile.name ? `What's good, ${profile.name.split(' ')[0]}` : "What's good"}</Text>
        </View>

        <PlayoffHero />

        <PlayoffStrip />

        <SectionTitle kicker={`${follows.length} following`} right={<Text onPress={() => router.push('/search')} style={{ color: BRAND.blue, fontWeight: '800' }}>Add</Text>}>
          Your teams
        </SectionTitle>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}>
          {follows.map((id) => {
            const s = schoolById(id);
            if (!s) return null;
            const r = s.ranks?.find((x) => x.scope !== 'National');
            return (
              <PressableScale key={id} onPress={() => router.push(`/school/${id}`)} style={{ width: 78, alignItems: 'center', gap: 5 }} accessibilityLabel={s.name}>
                <View>
                  <SchoolShield school={s} size={58} />
                  {r ? (
                    <View style={[styles.rankBadge, { backgroundColor: BRAND.orange, borderColor: p.bg }]}>
                      <Text style={{ color: '#fff', fontWeight: '900', fontSize: 11 }}>#{r.rank}</Text>
                    </View>
                  ) : null}
                </View>
                <Text numberOfLines={1} style={{ color: p.ink, fontWeight: '700', fontSize: 12 }}>
                  {s.name}
                </Text>
              </PressableScale>
            );
          })}
          {follows.length === 0 ? <Text style={{ color: p.mute, paddingVertical: 20 }}>Follow schools to see them here.</Text> : null}
        </ScrollView>

        <SectionTitle kicker="Real game film" right={<Text onPress={() => router.push('/clips')} style={{ color: BRAND.blue, fontWeight: '800' }}>Watch</Text>}>
          Latest highlights
        </SectionTitle>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
          {topClips.map((c) => {
            const s = schoolById(c.school);
            return (
              <PressableScale key={c.id} onPress={() => router.push(`/comments/${c.id}`)} style={styles.clip} accessibilityLabel={c.caption}>
                <ClipThumb clip={c} school={s} />
                <View style={{ padding: 10, gap: 4 }}>
                  <Hud color="#fff">{c.tag}</Hud>
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }} numberOfLines={2}>
                    {c.caption}
                  </Text>
                  <Text style={{ color: '#ffffffaa', fontSize: 12, fontWeight: '700' }} numberOfLines={1}>
                    {c.yt ? c.user : `♥ ${formatCount(c.likes)}`}
                  </Text>
                </View>
              </PressableScale>
            );
          })}
        </ScrollView>

        <SectionTitle kicker="HSFA 300 · Nov 30, 2026" right={<Text onPress={() => router.push('/rankings?list=H300')} style={{ color: BRAND.blue, fontWeight: '800' }}>Top 100</Text>}>
          National rankings
        </SectionTitle>
        <Card style={{ marginHorizontal: 16, paddingVertical: 0, paddingHorizontal: 0, overflow: 'hidden' }}>
          {national.map((s, i) => (
            <SchoolRow key={s.id} school={s} rank={i + 1} animate={false} meta={s.ranks?.find((r) => r.key === 'H300')?.record} />
          ))}
        </Card>

        {homeList.length ? (
          <>
            <SectionTitle kicker="Your state" right={<Text onPress={() => router.push(`/rankings?list=${homeState}`)} style={{ color: BRAND.blue, fontWeight: '800' }}>Top 25</Text>}>
              {STATE_NAME[homeState] ?? homeState} rankings
            </SectionTitle>
            <Card style={{ marginHorizontal: 16, paddingVertical: 0, paddingHorizontal: 0, overflow: 'hidden' }}>
              {homeList.map((s, i) => (
                <SchoolRow key={s.id} school={s} rank={i + 1} animate={false} />
              ))}
            </Card>
          </>
        ) : null}

        <SectionTitle kicker="Class of 2027" right={<Text onPress={() => router.push('/recruiting')} style={{ color: BRAND.blue, fontWeight: '800' }}>Recruiting</Text>}>
          Prospects to watch
        </SectionTitle>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
          {[...PLAYERS]
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 6)
            .map((pl) => {
              const s = schoolById(pl.school);
              return (
                <PressableScale key={pl.id} onPress={() => router.push(`/player/${pl.id}`)} style={styles.prospect} accessibilityLabel={pl.name}>
                  <TeamArt school={s} big={pl.pos} variant="compact" />
                  <View style={{ padding: 10, gap: 2 }}>
                    <Text style={{ color: '#fff', fontFamily: FONT.display, fontSize: 30, lineHeight: 32 }}>{pl.rating}</Text>
                    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }} numberOfLines={1}>
                      {pl.name}
                    </Text>
                    <Hud color="#ffffffb3">Sample · {pl.pos}</Hud>
                  </View>
                </PressableScale>
              );
            })}
        </ScrollView>

        <SectionTitle kicker="Headlines">News</SectionTitle>
        {NEWS.slice(0, 4).map((n) => {
          const s = schoolById(n.school);
          return (
            <PressableScale key={n.id} onPress={() => router.push(`/news/${n.id}`)} style={{ marginHorizontal: 16, marginBottom: 8 }}>
              <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <View style={[styles.newsArt, { backgroundColor: s.colors[0] }]}>
                  <SchoolShield school={s} size={34} animate={false} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Hud color={BRAND.orange}>{n.kicker}</Hud>
                  <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15, lineHeight: 19 }} numberOfLines={2}>
                    {n.title}
                  </Text>
                  <Text style={{ color: p.mute, fontSize: 12 }}>
                    {n.when} · {n.real ? 'Fact-checked' : 'Sample story'}
                  </Text>
                </View>
              </Card>
            </PressableScale>
          );
        })}

        <PressableScale onPress={() => router.push('/play')} style={{ marginHorizontal: 16, marginTop: 18 }} accessibilityLabel="Play quizzes">
          <LinearGradient colors={[BRAND.orange, '#ff8a5c']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.play}>
            <View style={{ flex: 1, gap: 4 }}>
              <Hud color="#ffffffcc">Play</Hud>
              <Text style={{ color: '#fff', fontFamily: FONT.display, fontSize: 28, lineHeight: 30 }}>QUIZ YOURSELF</Text>
              <Text style={{ color: '#ffffffcc', fontSize: 13.5 }}>Alumni, rankings, mascots and reading plays.</Text>
            </View>
            <Icon name="chevron.right" size={22} />
          </LinearGradient>
        </PressableScale>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  semi: { width: 190, borderWidth: 1, borderRadius: 14, padding: 11, gap: 5, borderCurve: 'continuous' },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: BRAND.red },
  live: { borderRadius: 22, padding: 16, gap: 6, borderCurve: 'continuous', borderWidth: 1, borderColor: '#ffffff1f' },
  bug: { width: 200, borderRadius: 16, borderWidth: 1, padding: 12, gap: 6, borderCurve: 'continuous' },
  bugRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bugSwatch: { width: 10, height: 22, borderRadius: 3, borderWidth: 2 },
  rankBadge: { position: 'absolute', right: -6, top: -4, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 2 },
  clip: { width: 150, height: 220, borderRadius: 18, overflow: 'hidden', justifyContent: 'flex-end', borderCurve: 'continuous' },
  prospect: { width: 130, height: 170, borderRadius: 18, overflow: 'hidden', justifyContent: 'flex-end', borderCurve: 'continuous' },
  newsArt: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  play: { borderRadius: 22, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12, borderCurve: 'continuous' },
});
