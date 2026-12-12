import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Fragment, useEffect, useMemo, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GridBg, Wordmark } from '@/components/brand';
import { GameCard } from '@/components/game-card';
import { StoryRow } from '@/components/story-row';
import { Ticker } from '@/components/ticker';
import { FINALISTS, HEISMAN } from '@/data/heisman';
import { openCollege, openRecruit, openSchool, RankRow } from '@/components/rows';
import { CollegeLogo, Display, Icon, Kicker, Press, SchoolLogo, SectionTitle, Stars } from '@/components/ui';
import { allGames, daysUntil, db, listName, posLabel, rankingList, RECRUITS, school, starsFor, STATE_NAME, todayIso } from '@/data';
import { ago, useHeadlines } from '@/lib/news';
import { useStore } from '@/lib/store';
import { sectionOrder } from '@/lib/sections';
import * as WebBrowser from 'expo-web-browser';
import { C, F, alpha, ink, paint } from '@/lib/theme';

const FINALS_START = '2026-12-16';
const TOOLS: [string, string, string][] = [
  ['Player card', 'qrcode', '/card'],
  ['Eligibility', 'checklist', '/eligibility'],
  ['Combine', 'stopwatch.fill', '/combine'],
  ['Scout grades', 'scope', '/grades'],
  ['Coach emails', 'envelope.fill', '/emails'],
  ['College fit', 'graduationcap.fill', '/fit'],
  ["Pick'em league", 'person.3.fill', '/league'],
  ['Card collection', 'rectangle.stack.fill', '/collection'],
];

export default function Today() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { following, homeState, welcome2, role, hidden } = useStore();
  useEffect(() => {
    if (!welcome2) setTimeout(() => router.push('/onboarding'), 50);
  }, [welcome2]);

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

  const blocks: Record<string, ReactNode> = {
    title: (
      <>
      {/* Hero: championship week */}
      <Press onPress={() => router.push('/playoffs')} scaleTo={0.985} style={st.hero}>
        <GridBg width={width} height={260} />
        <LinearGradient colors={[alpha(C.gold, 0.10), 'transparent']} start={{ x: 1, y: 0 }} end={{ x: 0.2, y: 0.9 }} style={StyleSheet.absoluteFill} />
        <View style={st.heroTop}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={st.pulse} />
            <Kicker color={C.gold}>UIL · Championship week</Kicker>
          </View>
          <Text style={st.mono}>DEC 16–19</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 18 }}>
          <View style={{ flex: 1 }}>
            <Display size={34}>State finals</Display>
            <Display size={34} color={C.sub}>AT&T Stadium</Display>
          </View>
          <View style={st.count}>
            <Text style={st.bigNum}>{String(Math.max(0, days)).padStart(2, '0')}</Text>
            <Text style={st.countLbl}>{days <= 0 ? 'GAME WEEK' : days === 1 ? 'DAY' : 'DAYS'}</Text>
          </View>
        </View>
        <View style={st.stats}>
          {[['12', 'title games'], ['24', 'teams left'], ['4', 'days']].map(([n, l]) => (
            <View key={l} style={st.stat}>
              <Text style={st.statN}>{n}</Text>
              <Text style={st.statL}>{l}</Text>
            </View>
          ))}
        </View>
        <View style={st.heroBtn}>
          <Text style={{ color: '#000', fontWeight: '700', fontSize: 14 }}>Brackets, scores and picks</Text>
          <Icon name="arrow.up.right" size={12} color="#000" />
        </View>
      </Press>
      </>
    ),
    heisman: (
      <>
      {heismanSoon || heismanWinner ? (
        <Press onPress={() => router.push('/heisman')} scaleTo={0.985} style={st.module}>
          <View style={[st.modIcon, { borderColor: alpha('#E2B45C', 0.4) }]}><Icon name="trophy.fill" size={20} color="#E2B45C" /></View>
          <View style={{ flex: 1 }}>
            <Kicker color="#E2B45C">{heismanWinner ? 'Heisman · 2026' : 'Heisman · tonight 6 PM CT'}</Kicker>
            <Text style={st.modTitle}>{heismanWinner ? `${heismanWinner.name} wins` : '4 finalists. Pick yours.'}</Text>
            <Text style={st.modSub} numberOfLines={1}>{FINALISTS.map((f) => f.name.split(' ').slice(-1)[0]).join(' · ')}</Text>
          </View>
          <Icon name="chevron.right" size={13} color={C.faint} />
        </Press>
      ) : null}
      </>
    ),
    tools: (
      <>
      <View style={st.bento}>
        <Press onPress={() => router.push('/create')} scaleTo={0.97} style={[st.tile, { flex: 1 }]}>
          <View style={[st.modIcon, { borderColor: alpha('#FF6A3D', 0.45) }]}><Icon name="paintbrush.fill" size={18} color="#FF6A3D" /></View>
          <Kicker color="#FF6A3D" style={{ marginTop: 14 }}>Graphic maker</Kicker>
          <Text style={st.modTitle}>Post your offer</Text>
          <Text style={st.modSub} numberOfLines={2}>Offers, commits and stat lines with real logos</Text>
        </Press>
        <Press onPress={() => router.push('/seven')} scaleTo={0.97} style={[st.tile, { flex: 1 }]}>
          <View style={[st.modIcon, { borderColor: alpha('#C6FF3D', 0.4) }]}><Text style={st.sevenBig}>7v7</Text></View>
          <Kicker color="#C6FF3D" style={{ marginTop: 14 }}>Offseason</Kicker>
          <Text style={st.modTitle}>7on7 circuit</Text>
          <Text style={st.modSub} numberOfLines={2}>OT7, Pylon 2027 and the Texas state tourney</Text>
        </Press>
      </View>

      <View style={st.bento}>
        <Press onPress={() => router.push('/playoffs')} scaleTo={0.97} style={[st.tile, { flex: 1 }]}>
          <View style={[st.modIcon, { borderColor: alpha(C.gold, 0.45) }]}><Text style={[st.sevenBig, { color: C.gold }]}>UIL</Text></View>
          <Kicker color={C.gold} style={{ marginTop: 14 }}>Texas</Kicker>
          <Text style={st.modTitle}>UIL playoffs</Text>
          <Text style={st.modSub} numberOfLines={2}>Every bracket, 6A to six-man, plus 2025 champs</Text>
        </Press>
        <Press onPress={() => router.push('/nil')} scaleTo={0.97} style={[st.tile, { flex: 1 }]}>
          <View style={[st.modIcon, { borderColor: alpha('#3DF5A6', 0.45) }]}><Icon name="dollarsign.circle.fill" size={18} color="#3DF5A6" /></View>
          <Kicker color="#3DF5A6" style={{ marginTop: 14 }}>Get paid</Kicker>
          <Text style={st.modTitle}>NIL rules</Text>
          <Text style={st.modSub} numberOfLines={2}>Every state, plus how to stay eligible</Text>
        </Press>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginTop: 10 }}>
        {TOOLS.map(([label, icon, href]) => (
          <Press key={href} onPress={() => router.push(href as never)} scaleTo={0.95} style={st.toolChip}>
            <Icon name={icon as never} size={14} color={C.gold} />
            <Text style={st.toolText}>{label}</Text>
          </Press>
        ))}
      </ScrollView>
      </>
    ),
    games: (
      <>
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
      </>
    ),
    headlines: (
      <>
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
      </>
    ),
    teams: (
      <>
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
      </>
    ),
    national: (
      <>
      <SectionTitle title="National top 10" action="HSFA 300" onAction={() => router.push({ pathname: '/(tabs)/rankings', params: { list: 'H300' } })} />
      <View style={st.panel}>
        {top.map(({ school: s, rank, record }) => <RankRow key={s.id} s={s} rank={rank} record={record} />)}
      </View>
      </>
    ),
    state: (
      <>
      <SectionTitle title={`${STATE_NAME[stateKey]} top 5`} action="Full list" onAction={() => router.push({ pathname: '/(tabs)/rankings', params: { list: stateKey } })} />
      <View style={st.panel}>
        {stateTop.map(({ school: s, rank, record }) => <RankRow key={s.id} s={s} rank={rank} record={record} />)}
      </View>
      </>
    ),
    signed: (
      <>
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
      </>
    ),
    rivalries: (
      <>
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
      </>
    ),
    calendar: (
      <>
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
      </>
    ),
  };
  const order = sectionOrder(role, hidden);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
      <View style={st.top}>
        <Wordmark size={30} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={st.date}>{dateLabel}</Text>
          <Press onPress={() => router.push({ pathname: '/onboarding', params: { edit: '1' } })} hitSlop={10} style={st.searchBtn}>
            <Icon name="slider.horizontal.3" size={16} color={C.text} />
          </Press>
          <Press onPress={() => router.push('/(tabs)/search')} hitSlop={10} style={st.searchBtn}>
            <Icon name="magnifyingglass" size={17} color={C.text} />
          </Press>
        </View>
      </View>
      <Ticker items={ticker} />
      <StoryRow />
      <View style={{ height: 16 }} />

      {order.map((k) => <Fragment key={k}>{blocks[k]}</Fragment>)}

      <Text style={st.foot}>Rankings: High School On SI and High School Football America. Recruits: ESPN class of 2027. Scores: UIL and High School Football America. Updated {db.updated}.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 14 },
  date: { color: C.sub, fontSize: 11, fontFamily: F.mono, letterSpacing: 0.8 },
  hero: { marginHorizontal: 16, borderRadius: 18, padding: 18, overflow: 'hidden', backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.12)' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.gold, boxShadow: `0 0 8px ${alpha(C.gold, 0.9)}` },
  mono: { color: C.sub, fontFamily: F.mono, fontSize: 10.5, letterSpacing: 0.6 },
  count: { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: alpha(C.gold, 0.5), backgroundColor: alpha(C.gold, 0.06) },
  countLbl: { color: C.gold, fontFamily: F.mono, fontSize: 9.5, letterSpacing: 1, marginTop: 2 },
  stats: { flexDirection: 'row', marginTop: 18, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingTop: 12 },
  stat: { flex: 1 },
  statN: { color: C.text, fontFamily: F.monoBold, fontSize: 17 },
  statL: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.4, marginTop: 2, textTransform: 'uppercase' },
  module: { marginHorizontal: 16, marginTop: 10, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  modIcon: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  modTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginTop: 4, letterSpacing: -0.2 },
  modSub: { color: C.sub, fontSize: 12.5, marginTop: 3, lineHeight: 17 },
  bento: { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginTop: 10 },
  tile: { borderRadius: 16, padding: 14, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  bigNum: { color: C.gold, fontFamily: F.monoBold, fontSize: 34, lineHeight: 38 },
  heroBtn: { marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.gold, paddingHorizontal: 14, height: 42, borderRadius: 10 },
  searchBtn: { width: 34, height: 34, borderRadius: 9, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  sevenBig: { color: '#C6FF3D', fontFamily: F.monoBold, fontSize: 13 },
  heisSub: { color: C.sub, fontSize: 13, marginTop: 4, fontWeight: '600' },
  news: { paddingHorizontal: 16, paddingVertical: 13 },
  newsLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  newsTitle: { color: C.text, fontSize: 15, fontWeight: '700', lineHeight: 20 },
  newsMeta: { color: C.sub, fontSize: 12, marginTop: 4, fontWeight: '600' },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 16, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  teamTile: { width: 128, height: 140, borderRadius: 18, padding: 12, backgroundColor: C.surface, overflow: 'hidden', borderWidth: 1, justifyContent: 'flex-end' },
  teamName: { color: C.text, fontSize: 15, fontWeight: '800', marginTop: 10 },
  teamMeta: { color: C.sub, fontSize: 12, marginTop: 2 },
  empty: { marginHorizontal: 16, flexDirection: 'row', gap: 12, alignItems: 'center', padding: 18, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: C.line },
  emptyText: { color: C.sub, fontSize: 14.5, flex: 1, lineHeight: 20 },
  signCard: { width: 168, backgroundColor: C.surface, borderRadius: 18, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  signRank: { color: C.gold, fontFamily: F.monoBold, fontSize: 15 },
  signName: { color: C.text, fontSize: 16, fontWeight: '800', marginTop: 10, minHeight: 40 },
  signPos: { color: C.text, fontSize: 10.5, fontFamily: F.mono, backgroundColor: C.raised, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, overflow: 'hidden' },
  signHs: { color: C.sub, fontSize: 12, marginTop: 8 },
  signTo: { color: C.text, fontSize: 12, marginTop: 2, fontWeight: '600' },
  rival: { borderRadius: 18, padding: 16, overflow: 'hidden', backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  rivalSub: { color: C.sub, fontSize: 13, marginTop: 4 },
  toolChip: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, height: 36, borderRadius: 10, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  toolText: { color: C.text, fontSize: 13, fontWeight: '600' },
  foot: { color: C.faint, fontSize: 11.5, lineHeight: 16, paddingHorizontal: 24, marginTop: 34, textAlign: 'center' },
});
