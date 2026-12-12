import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Wordmark, YardLines } from '@/components/brand';
import { GameCard } from '@/components/game-card';
import { Shine } from '@/components/shine';
import { StoryRow } from '@/components/story-row';
import { Ticker } from '@/components/ticker';
import { FINALISTS, HEISMAN } from '@/data/heisman';
import { openCollege, openRecruit, openSchool, RankRow } from '@/components/rows';
import { CollegeLogo, Display, Icon, Kicker, Press, SchoolLogo, SectionTitle, Stars } from '@/components/ui';
import { allGames, daysUntil, db, listName, posLabel, rankingList, RECRUITS, school, starsFor, STATE_NAME, todayIso } from '@/data';
import { ago, useHeadlines } from '@/lib/news';
import { useStore } from '@/lib/store';
import * as WebBrowser from 'expo-web-browser';
import { C, F, alpha, ink, paint } from '@/lib/theme';

const FINALS_START = '2026-12-16';

export default function Today() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { following, homeState, onboarded } = useStore();
  useEffect(() => {
    if (!onboarded) setTimeout(() => router.push('/onboarding'), 50);
  }, [onboarded]);

  const games = useMemo(() => allGames(), []);
  const news = useHeadlines(6);
  const finals = games.filter((g) => g.round === 'State final');
  const semis = games.filter((g) => g.round === 'State semifinals');
  const liveOrUpcoming = semis.filter((g) => g.game.status !== 'final');
  const recentFinals = semis.filter((g) => g.game.status === 'final');
  const days = daysUntil(FINALS_START);
  const top = rankingList('H300').slice(0, 10);
  const stateKey = db.sources.some((s) => s.key === homeState) ? homeState : 'TX';
  const stateTop = rankingList(stateKey).slice(0, 5);
  const signed = RECRUITS.filter((r) => r.status === 'Signed').slice(0, 12);
  const mine = following.map((id) => school(id)).filter(Boolean);
  const today = todayIso();
  const period = db.periods.find((p) => today >= p.start && today <= p.end);
  const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
  const cardW = Math.min(300, width - 60);
  const heismanWinner = FINALISTS.find((f) => f.id === HEISMAN.winner);
  const heismanSoon = new Date(HEISMAN.ceremony).getTime() > Date.now() - 6 * 3600000;
  const ticker = [
    ...(heismanWinner ? [{ tag: 'HEISMAN', text: `${heismanWinner.name.toUpperCase()} WINS`, strong: true }] : heismanSoon ? [{ tag: 'HEISMAN', text: 'TONIGHT 6 PM CT · ABC', strong: true }] : []),
    ...recentFinals.map(({ game: g, bracket }) => {
      const aWon = (g.sa ?? 0) > (g.sb ?? 0);
      const [w, l, ws, ls] = aWon ? [g.a.name, g.b.name, g.sa, g.sb] : [g.b.name, g.a.name, g.sb, g.sa];
      return { tag: bracket.label.replace(' Division ', '-').replace('Division ', 'D').replace(' I', ' I').toUpperCase(), text: `${w.toUpperCase()} ${ws}  ${l.toUpperCase()} ${ls}` };
    }),
    ...liveOrUpcoming.map(({ game: g }) => ({ tag: 'TODAY', text: `${g.a.name.toUpperCase()} vs ${g.b.name.toUpperCase()}${g.when ? ` · ${g.when.toUpperCase()}` : ''}` })),
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
      <View style={st.top}>
        <Wordmark size={30} />
        <Text style={st.date}>{dateLabel}</Text>
      </View>
      <Ticker items={ticker} />
      <StoryRow />
      <View style={{ height: 16 }} />

      {/* Hero: championship week */}
      <Press onPress={() => router.push('/playoffs')} scaleTo={0.985} style={st.hero}>
        <LinearGradient colors={['#0d2a5c', '#0a1630', '#07080A']} start={{ x: 0, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
        <YardLines width={width} height={230} color="rgba(255,255,255,0.06)" every={26} />
        <Shine width={width} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Kicker color={C.gold}>Texas UIL · Championship week</Kicker>
            <Display size={44} style={{ marginTop: 8 }}>State finals{'\n'}at AT&T Stadium</Display>
            <Text style={st.heroSub}>12 title games · Dec 16–19 · Arlington</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={st.bigNum}>{Math.max(0, days)}</Text>
            <Kicker color={C.text}>{days === 1 ? 'day' : days <= 0 ? 'game week' : 'days'}</Kicker>
          </View>
        </View>
        <View style={st.heroBtn}>
          <Text style={{ color: '#000', fontWeight: '800', fontSize: 14 }}>Brackets, scores and picks</Text>
          <Icon name="chevron.right" size={12} color="#000" />
        </View>
      </Press>

      {heismanSoon || heismanWinner ? (
        <Press onPress={() => router.push('/heisman')} scaleTo={0.985} style={st.heisman}>
          <LinearGradient colors={['#4a3510', '#1a140a']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <Shine width={width} delay={1800} strength={0.12} />
          <View style={{ flex: 1 }}>
            <Kicker color="#E2B45C">{heismanWinner ? 'Heisman Trophy · 2026' : 'Heisman Watch · tonight'}</Kicker>
            <Display size={26} style={{ marginTop: 4 }}>{heismanWinner ? `${heismanWinner.name} wins` : '4 finalists. Pick yours.'}</Display>
            <Text style={st.heisSub} numberOfLines={1}>{FINALISTS.map((f) => f.name.split(' ').slice(-1)[0]).join(' · ')}</Text>
          </View>
          <Icon name="trophy.fill" size={34} color="#E2B45C" />
        </Press>
      ) : null}

      {liveOrUpcoming.length ? (
        <>
          <SectionTitle title="Semifinal Saturday" action="All games" onAction={() => router.push('/playoffs')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }} snapToInterval={cardW + 12} decelerationRate="fast">
            {liveOrUpcoming.map(({ game, bracket }) => <GameCard key={game.id} g={game} label={bracket.label} width={cardW} />)}
          </ScrollView>
        </>
      ) : null}

      <SectionTitle title="Title games" action="Bracket" onAction={() => router.push('/playoffs')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }} snapToInterval={cardW + 12} decelerationRate="fast">
        {finals.map(({ game, bracket }) => <GameCard key={game.id} g={game} label={bracket.label.replace('Division ', 'Div. ')} width={cardW} pickable />)}
      </ScrollView>

      <SectionTitle title="Final scores" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
        {recentFinals.map(({ game, bracket }) => <GameCard key={game.id} g={game} label={`${bracket.label.replace('Division ', 'Div. ')} semi`} width={240} />)}
      </ScrollView>

      {news.length ? (
        <>
          <SectionTitle title="Headlines" />
          <View style={st.panel}>
            {news.map((n, i) => (
              <Press key={n.url} onPress={() => WebBrowser.openBrowserAsync(n.url)} scaleTo={0.99} style={[st.news, i > 0 && st.newsLine]}>
                <Text style={st.newsTitle} numberOfLines={2}>{n.title}</Text>
                <Text style={st.newsMeta}>{n.outlet} · {ago(n.date)}</Text>
              </Press>
            ))}
          </View>
        </>
      ) : null}

      {/* Your teams */}
      <SectionTitle title="Your teams" action={mine.length ? 'Edit' : 'Pick teams'} onAction={() => router.push('/(tabs)/search')} />
      {mine.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
          {mine.map((s) => s && (
            <Press key={s.id} onPress={() => openSchool(s.id)} style={[st.teamTile, { borderColor: alpha(ink(s.colors), 0.5) }]}>
              <LinearGradient colors={[alpha(paint(s.colors), 0.55), 'transparent']} style={StyleSheet.absoluteFill} />
              <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={48} />
              <Text style={st.teamName} numberOfLines={1}>{s.name}</Text>
              <Text style={st.teamMeta}>{s.ranks[0] ? `#${s.ranks[0].rank} ${listName(s.ranks[0].key)}` : s.state}</Text>
            </Press>
          ))}
        </ScrollView>
      ) : (
        <Press onPress={() => router.push('/(tabs)/search')} style={st.empty}>
          <Icon name="plus" size={18} color={C.gold} />
          <Text style={st.emptyText}>Follow schools to see their games, rank moves and recruits here.</Text>
        </Press>
      )}

      <SectionTitle title="National top 10" action="HSFA 300" onAction={() => router.push({ pathname: '/(tabs)/rankings', params: { list: 'H300' } })} />
      <View style={st.panel}>
        {top.map(({ school: s, rank, record }) => <RankRow key={s.id} s={s} rank={rank} record={record} />)}
      </View>

      <SectionTitle title={`${STATE_NAME[stateKey]} top 5`} action="Full list" onAction={() => router.push({ pathname: '/(tabs)/rankings', params: { list: stateKey } })} />
      <View style={st.panel}>
        {stateTop.map(({ school: s, rank, record }) => <RankRow key={s.id} s={s} rank={rank} record={record} />)}
      </View>

      <SectionTitle title="Signed in December" action="Class of 2027" onAction={() => router.push('/(tabs)/recruits')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
        {signed.map((r) => {
          const hs = school(r.school);
          return (
            <Press key={r.id} onPress={() => openRecruit(r.id)} style={st.signCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Text style={st.signRank}>#{r.rank}</Text>
                <Press onPress={() => openCollege(r.college)} haptic={false}><CollegeLogo name={r.college} size={40} /></Press>
              </View>
              <Text style={st.signName} numberOfLines={2}>{r.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <Text style={st.signPos}>{posLabel(r.pos)}</Text>
                <Stars n={starsFor(r.grade)} size={10} />
              </View>
              <Text style={st.signHs} numberOfLines={1}>{hs?.name ?? r.hs.replace(/ High School$/, '')} · {r.st}</Text>
              <Text style={st.signTo} numberOfLines={1}>Signed with {r.college}</Text>
            </Press>
          );
        })}
      </ScrollView>

      <SectionTitle title="Rivalries" />
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        {db.rivalries.map((r) => (
          <Press key={r.id} onPress={() => router.push({ pathname: '/rivalry/[id]', params: { id: r.id } })} style={st.rival}>
            <LinearGradient colors={[alpha(r.a.color, 0.55), 'transparent', alpha(r.b.color, 0.55)]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
            <Kicker color={C.text}>{r.nickname}</Kicker>
            <Display size={24} style={{ marginTop: 4 }}>{r.a.name} vs {r.b.name}</Display>
            <Text style={st.rivalSub} numberOfLines={1}>{r.since} · {STATE_NAME[r.state]}</Text>
          </Press>
        ))}
      </View>

      {period ? (
        <>
          <SectionTitle title="Recruiting calendar" action="Full calendar" onAction={() => router.push('/calendar')} />
          <Press onPress={() => router.push('/calendar')} style={[st.panel, { padding: 18, gap: 6 }]}>
            <Kicker color={C.gold}>Now: {period.kind} period</Kicker>
            <Text style={{ color: C.text, fontSize: 15.5, lineHeight: 21 }}>{db.periodInfo[period.kind]}</Text>
            <Text style={{ color: C.sub, fontSize: 13 }}>Through {new Date(`${period.end}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}{period.note ? ` · ${period.note}` : ''}</Text>
          </Press>
        </>
      ) : null}

      <Text style={st.foot}>Rankings: High School On SI and High School Football America. Recruits: ESPN class of 2027. Scores: UIL and High School Football America. Updated {db.updated}.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 14 },
  date: { color: C.sub, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  hero: { marginHorizontal: 16, borderRadius: 24, padding: 20, overflow: 'hidden', minHeight: 230, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.12)', justifyContent: 'space-between' },
  heroSub: { color: C.sub, fontSize: 14, marginTop: 10, fontWeight: '600' },
  bigNum: { color: C.gold, fontFamily: F.display, fontSize: 76, lineHeight: 76 },
  heroBtn: { marginTop: 18, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.gold, paddingHorizontal: 14, height: 38, borderRadius: 19 },
  heisman: { marginHorizontal: 16, marginTop: 12, borderRadius: 20, padding: 16, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(226,180,92,0.4)' },
  heisSub: { color: C.sub, fontSize: 13, marginTop: 4, fontWeight: '600' },
  news: { paddingHorizontal: 16, paddingVertical: 13 },
  newsLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  newsTitle: { color: C.text, fontSize: 15, fontWeight: '700', lineHeight: 20 },
  newsMeta: { color: C.sub, fontSize: 12, marginTop: 4, fontWeight: '600' },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 20, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: C.lineSoft },
  teamTile: { width: 128, height: 140, borderRadius: 18, padding: 12, backgroundColor: C.surface, overflow: 'hidden', borderWidth: 1, justifyContent: 'flex-end' },
  teamName: { color: C.text, fontSize: 15, fontWeight: '800', marginTop: 10 },
  teamMeta: { color: C.sub, fontSize: 12, marginTop: 2 },
  empty: { marginHorizontal: 16, flexDirection: 'row', gap: 12, alignItems: 'center', padding: 18, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: C.line },
  emptyText: { color: C.sub, fontSize: 14.5, flex: 1, lineHeight: 20 },
  signCard: { width: 168, backgroundColor: C.surface, borderRadius: 18, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: C.lineSoft },
  signRank: { color: C.gold, fontFamily: F.display, fontSize: 30, lineHeight: 32 },
  signName: { color: C.text, fontSize: 16, fontWeight: '800', marginTop: 10, minHeight: 40 },
  signPos: { color: C.text, fontSize: 11, fontWeight: '800', backgroundColor: C.raised, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, overflow: 'hidden' },
  signHs: { color: C.sub, fontSize: 12, marginTop: 8 },
  signTo: { color: C.text, fontSize: 12, marginTop: 2, fontWeight: '600' },
  rival: { borderRadius: 18, padding: 16, overflow: 'hidden', backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.lineSoft },
  rivalSub: { color: C.sub, fontSize: 13, marginTop: 4 },
  foot: { color: C.faint, fontSize: 11.5, lineHeight: 16, paddingHorizontal: 24, marginTop: 34, textAlign: 'center' },
});
