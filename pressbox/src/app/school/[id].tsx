import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useRef, useState } from 'react';
import { Platform, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

import { YardLines } from '@/components/brand';
import { GameCard } from '@/components/game-card';
import { GlassButton } from '@/components/glass';
import { openCollege, RecruitRow } from '@/components/rows';
import { Avatar, CollegeLogo, Display, Hairline, Icon, Kicker, Press, SchoolLogo, thud } from '@/components/ui';
import { photoFor } from '@/data/photos';
import { db, listName, playoffRun, recordOf, recruitsFor, school as getSchool, source, STATE_NAME, type School } from '@/data';
import { useStore } from '@/lib/store';
import { C, F, alpha, ink, onColor, paint } from '@/lib/theme';

const TABS = ['Overview', 'Recruits', 'Alumni', 'About'] as const;
type Tab = (typeof TABS)[number];

export default function SchoolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = getSchool(id);
  if (!s) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return <SchoolPage s={s} />;
}

const SchoolPage = ({ s }: { s: School }) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isFollowing, toggleFollow } = useStore();
  const following = isFollowing(s.id);
  const [tab, setTab] = useState<Tab>('Overview');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const heroRef = useRef<any>(null);
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => (y.value = e.contentOffset.y));
  const HERO = 330 + insets.top;
  const heroStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(y.value, [-200, 0, HERO], [-100, 0, HERO * 0.45]) }, { scale: interpolate(y.value, [-200, 0], [1.4, 1], 'clamp') }],
  }));
  const barStyle = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [HERO - 140, HERO - 80], [0, 1], 'clamp') }));

  const base = paint(s.colors);
  const accent = ink(s.colors);
  const recruits = useMemo(() => recruitsFor(s.id), [s.id]);
  const run = useMemo(() => playoffRun(s), [s]);
  const record = recordOf(s);
  const rival = db.rivalries.find((r) => r.a.id === s.id || r.b.id === s.id);
  const pipeline = useMemo(() => {
    const m: Record<string, number> = {};
    recruits.forEach((r) => r.college && (m[r.college] = (m[r.college] ?? 0) + 1));
    s.collegeAlumni.forEach((a) => {
      const c = a.college.split(',')[0].trim();
      m[c] = (m[c] ?? 0) + 1;
    });
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [recruits, s]);

  const share = async () => {
    thud();
    try {
      if (Platform.OS !== 'web' && heroRef.current && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(heroRef, { format: 'png', quality: 1 });
        await Sharing.shareAsync(uri, { dialogTitle: `${s.name} ${s.mascot}` });
      } else {
        await Share.share({ message: `${s.name} ${s.mascot} (${s.city}, ${s.state})${s.ranks[0] ? ` · #${s.ranks[0].rank} ${listName(s.ranks[0].key)}` : ''}` });
      }
    } catch {}
  };

  const stats: [string, string][] = [
    ...s.ranks.slice(0, 3).map((r) => [`#${r.rank}`, listName(r.key)] as [string, string]),
    ...(record ? [[record, 'Record'] as [string, string]] : []),
  ].slice(0, 4);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Hero */}
        <Animated.View style={[{ height: HERO }, heroStyle]}>
          <View ref={heroRef} collapsable={false} style={[StyleSheet.absoluteFill, { backgroundColor: base, overflow: 'hidden' }]}>
            <LinearGradient colors={[alpha('#000', 0), alpha('#000', 0.25), C.bg]} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
            <YardLines width={width} height={HERO} color={alpha(onColor(base), 0.07)} every={30} />
            <Text style={[st.ghost, { top: insets.top + 54, color: alpha(onColor(base), 0.09) }]}>{s.mascot}</Text>
            <View style={{ position: 'absolute', left: 20, right: 20, bottom: 26 }}>
              <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={108} />
              <Display size={50} style={{ marginTop: 16 }} numberOfLines={2}>{s.name}</Display>
              <Text style={st.heroSub}>{s.mascot} · {s.city}, {STATE_NAME[s.state] ?? s.state}{s.kind ? ` · ${s.kind}` : ''}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Stat strip */}
        <View style={st.stats}>
          {stats.map(([v, l], i) => (
            <View key={l + i} style={[st.stat, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: C.line }]}>
              <Text style={[st.statV, i === 0 && { color: accent }]}>{v}</Text>
              <Text style={st.statL} numberOfLines={1}>{l}</Text>
            </View>
          ))}
        </View>

        <View style={st.actions}>
          <Press onPress={() => { thud(); toggleFollow(s.id); }} style={[st.follow, following ? { backgroundColor: C.raised } : { backgroundColor: accent }]}>
            <Icon name={following ? 'checkmark' : 'plus'} size={14} color={following ? C.text : onColor(accent)} />
            <Text style={{ color: following ? C.text : onColor(accent), fontWeight: '800', fontSize: 15 }}>{following ? 'Following' : 'Follow'}</Text>
          </Press>
          <Press onPress={() => router.push({ pathname: '/compare', params: { a: s.id } })} style={st.ghostBtn}>
            <Text style={st.ghostBtnText}>Compare</Text>
          </Press>
          <Press onPress={share} style={st.ghostBtn}>
            <Icon name="square.and.arrow.up" size={15} />
          </Press>
        </View>

        {/* Tabs */}
        <View style={st.tabs}>
          {TABS.map((t) => (
            <Press key={t} onPress={() => setTab(t)} style={st.tab} haptic>
              <Text style={[st.tabText, tab === t && { color: C.text }]}>{t}</Text>
              <View style={[st.tabBar, { backgroundColor: tab === t ? accent : 'transparent' }]} />
            </Press>
          ))}
        </View>

        {tab === 'Overview' ? (
          <View>
            {run.length ? (
              <>
                <Head title="2026 playoff run" />
                <View style={{ paddingHorizontal: 16, gap: 10 }}>
                  {run.slice().reverse().map(({ game, bracket, round }) => <GameCard key={game.id} g={game} label={`${bracket.label} · ${round}`} width={width - 32} pickable />)}
                </View>
              </>
            ) : null}

            <Head title="Rankings" />
            <View style={st.panel}>
              {s.ranks.map((r, i) => {
                const src = source(r.key);
                return (
                  <View key={r.key}>
                    {i > 0 ? <Hairline inset={16} /> : null}
                    <Press onPress={() => router.push({ pathname: '/(tabs)/rankings', params: { list: r.key } })} style={st.rankLine}>
                      <Text style={[st.rankBig, { color: accent }]}>#{r.rank}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={st.rowTitle}>{src?.label ?? listName(r.key)}</Text>
                        <Text style={st.rowSub}>{src?.date}{r.record ? ` · ${r.record}` : ''}</Text>
                      </View>
                      <Icon name="chevron.right" size={12} color={C.faint} />
                    </Press>
                  </View>
                );
              })}
            </View>

            {s.titles ? (
              <>
                <Head title="Trophy case" />
                <View style={[st.panel, { padding: 16, flexDirection: 'row', gap: 14, alignItems: 'center' }]}>
                  <Icon name="trophy.fill" size={26} color={C.gold} />
                  <Text style={[st.body, { flex: 1 }]}>{s.titles}</Text>
                </View>
              </>
            ) : null}

            {pipeline.length ? (
              <>
                <Head title="College pipeline" sub="Where this program's recruits and alumni went" />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16 }}>
                  {pipeline.map(([c, n]) => (
                    <Press key={c} onPress={() => openCollege(c)} style={st.pipe}>
                      <CollegeLogo name={c} size={38} />
                      <Text style={st.pipeName} numberOfLines={1}>{c}</Text>
                      <Text style={st.pipeN}>{n}</Text>
                    </Press>
                  ))}
                </View>
              </>
            ) : null}

            {rival ? (
              <>
                <Head title="Rivalry" />
                <Press onPress={() => router.push({ pathname: '/rivalry/[id]', params: { id: rival.id } })} style={[st.panel, { padding: 16 }]}>
                  <Kicker color={accent}>{rival.nickname}</Kicker>
                  <Text style={[st.rowTitle, { fontSize: 18, marginTop: 4 }]}>{rival.title}</Text>
                  <Text style={[st.rowSub, { marginTop: 4 }]}>{rival.series}</Text>
                </Press>
              </>
            ) : null}

            {recruits.length ? (
              <>
                <Head title="Top recruits" action="All" onAction={() => setTab('Recruits')} />
                <View style={st.panel}>{recruits.slice(0, 3).map((r) => <RecruitRow key={r.id} r={r} showSchool={false} />)}</View>
              </>
            ) : null}
          </View>
        ) : null}

        {tab === 'Recruits' ? (
          <View>
            <Head title="Class of 2027" sub={recruits.length ? `${recruits.length} ESPN-ranked player${recruits.length === 1 ? '' : 's'} from ${s.name}` : undefined} />
            {recruits.length ? (
              <View style={st.panel}>
                {recruits.map((r, i) => (
                  <View key={r.id}>
                    {i > 0 ? <Hairline inset={66} /> : null}
                    <RecruitRow r={r} showSchool={false} />
                  </View>
                ))}
              </View>
            ) : (
              <Empty text={`No ${s.name} players are in ESPN's 2027 rankings (national top 300 and state top 100s).`} />
            )}
          </View>
        ) : null}

        {tab === 'Alumni' ? (
          <View>
            <Head title="In the video games" sub="Madden NFL 27 overall ratings" />
            {s.gameAlumni.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16 }}>
                {s.gameAlumni.map((g) => (
                  <View key={g.name} style={[st.ovr, { borderColor: alpha(accent, 0.5) }]}>
                    <Avatar uri={photoFor(g.name, s.id)} name={g.name} size={54} ring={alpha(accent, 0.8)} />
                    <Text style={[st.ovrN, { color: g.ovr >= 90 ? C.gold : C.text }]}>{g.ovr}</Text>
                    <Text style={st.ovrL}>OVR</Text>
                    <Text style={st.ovrName} numberOfLines={2}>{g.name}</Text>
                    <Text style={st.rowSub}>{g.pos}{g.team ? ` · ${g.team}` : ''}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Empty text="You're out of luck. No alumni from this school have a Madden NFL 27 rating that Pressbox has found yet." />
            )}

            <Head title="Players in college and the NFL" />
            {s.collegeAlumni.length ? (
              <View style={st.panel}>
                {s.collegeAlumni.map((a, i) => (
                  <View key={a.name + i}>
                    {i > 0 ? <Hairline inset={64} /> : null}
                    <Press onPress={() => openCollege(a.college.split(',')[0].trim())} style={st.alum}>
                      <View>
                        <Avatar uri={photoFor(a.name, s.id)} name={a.name} size={44} />
                        <View style={{ position: 'absolute', right: -6, bottom: -4 }}><CollegeLogo name={a.college.split(',')[0].trim()} size={22} /></View>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={st.rowTitle}>{a.name}</Text>
                        <Text style={st.rowSub}>{a.pos} · {a.college}</Text>
                      </View>
                    </Press>
                  </View>
                ))}
              </View>
            ) : null}
            {s.nfl?.length ? (
              <>
                <Head title="Notable alumni" sub="From the school's Wikipedia article" />
                <View style={st.panel}>
                  {s.nfl.map((n, i) => {
                    const k = n.indexOf(':');
                    const name = k > 0 ? n.slice(0, k).trim() : n;
                    const desc = k > 0 ? n.slice(k + 1).trim().replace(/^\(([^)]*)\),?\s*/, (_m, y) => (/\d{4}/.test(y) ? `Class of ${y.replace(/[^0-9]/g, '').slice(0, 4)} · ` : '')) : '';
                    return (
                      <View key={n}>
                        {i > 0 ? <Hairline inset={72} /> : null}
                        <View style={st.alum}>
                          <Avatar uri={photoFor(name, s.id)} name={name} size={44} />
                          <View style={{ flex: 1 }}>
                            <Text style={st.rowTitle}>{name}</Text>
                            {desc ? <Text style={st.rowSub}>{desc.charAt(0).toUpperCase() + desc.slice(1)}</Text> : null}
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </>
            ) : null}
            {!s.collegeAlumni.length && !s.nfl?.length ? <Empty text="No college or pro alumni listed yet." /> : null}
          </View>
        ) : null}

        {tab === 'About' ? (
          <View>
            <Head title="About" />
            {s.about?.extract ? <Text style={[st.body, { paddingHorizontal: 20, fontSize: 16, lineHeight: 24 }]}>{s.about.extract}</Text> : null}
            <View style={[st.panel, { marginTop: 16 }]}>
              {([
                ['Mascot', s.mascot],
                ['Location', `${s.city}, ${STATE_NAME[s.state] ?? s.state}`],
                ['Type', s.kind],
                ['Founded', s.about?.founded],
                ['Enrollment', s.about?.enrollment],
                ['District', s.about?.district],
                ['Conference', s.about?.conference],
                ['Stadium', s.about?.stadium],
              ] as [string, string | undefined][])
                .filter(([, v]) => v)
                .map(([k, v], i) => (
                  <View key={k}>
                    {i > 0 ? <Hairline inset={16} /> : null}
                    <View style={st.kv}>
                      <Text style={st.k}>{k}</Text>
                      <Text style={st.v}>{v}</Text>
                    </View>
                  </View>
                ))}
            </View>
            <Head title="Sources" />
            <View style={{ paddingHorizontal: 20, gap: 10 }}>
              {[...(s.about?.wiki ? [{ label: 'Wikipedia', url: s.about.wiki }] : []), ...s.sources.filter((x) => x.label !== 'Wikipedia')].map((x) => (
                <Press key={x.url} onPress={() => WebBrowser.openBrowserAsync(x.url)} haptic={false}>
                  <Text style={{ color: C.gold, fontSize: 14, fontWeight: '600' }}>{x.label}</Text>
                </Press>
              ))}
            </View>
          </View>
        ) : null}
      </Animated.ScrollView>

      {/* Collapsed title bar */}
      <Animated.View pointerEvents="none" style={[st.bar, { height: insets.top + 52, backgroundColor: alpha(C.bg, 0.94) }, barStyle]}>
        <Text style={st.barTitle} numberOfLines={1}>{s.name}</Text>
      </Animated.View>
      <View style={[st.nav, { top: insets.top + 6 }]}>
        <GlassButton icon="chevron.left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <GlassButton icon="square.and.arrow.up" label="Share" onPress={share} />
      </View>
    </View>
  );
};

const Head = ({ title, sub, action, onAction }: { title: string; sub?: string; action?: string; onAction?: () => void }) => (
  <View style={{ paddingHorizontal: 20, marginTop: 28, marginBottom: 12, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
    <View style={{ flex: 1 }}>
      <Display size={24}>{title}</Display>
      {sub ? <Text style={{ color: C.sub, fontSize: 13, marginTop: 3 }}>{sub}</Text> : null}
    </View>
    {action ? (
      <Press onPress={onAction} hitSlop={8}><Text style={{ color: C.gold, fontWeight: '700' }}>{action}</Text></Press>
    ) : null}
  </View>
);

const Empty = ({ text }: { text: string }) => (
  <View style={{ marginHorizontal: 16, padding: 18, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: C.line }}>
    <Text style={{ color: C.sub, fontSize: 14.5, lineHeight: 20 }}>{text}</Text>
  </View>
);

const st = StyleSheet.create({
  ghost: { position: 'absolute', left: -10, width: 2000, fontFamily: F.display, fontSize: 136, lineHeight: 136, textTransform: 'uppercase' },
  heroSub: { color: 'rgba(255,255,255,0.82)', fontSize: 15, fontWeight: '600', marginTop: 6 },
  stats: { flexDirection: 'row', marginHorizontal: 16, marginTop: 4, backgroundColor: C.surface, borderRadius: 18, paddingVertical: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: C.lineSoft },
  stat: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  statV: { color: C.text, fontFamily: F.display, fontSize: 22.4, lineHeight: 24 },
  statL: { color: C.sub, fontSize: 11, fontWeight: '700', marginTop: 3, letterSpacing: 0.3 },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 12 },
  follow: { flex: 1, height: 46, borderRadius: 23, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  ghostBtn: { height: 46, minWidth: 46, paddingHorizontal: 16, borderRadius: 23, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  ghostBtnText: { color: C.text, fontWeight: '800', fontSize: 15 },
  tabs: { flexDirection: 'row', paddingHorizontal: 12, marginTop: 18, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  tab: { flex: 1, alignItems: 'center', paddingTop: 10 },
  tabText: { color: C.faint, fontSize: 14, fontWeight: '800' },
  tabBar: { height: 3, width: '70%', borderRadius: 2, marginTop: 10 },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 18, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: C.lineSoft },
  rankLine: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  rankBig: { fontFamily: F.display, fontSize: 25.6, minWidth: 56 },
  rowTitle: { color: C.text, fontSize: 15.5, fontWeight: '700' },
  rowSub: { color: C.sub, fontSize: 13, marginTop: 2 },
  body: { color: C.text, fontSize: 15, lineHeight: 21 },
  pipe: { width: '31%', flexGrow: 1, backgroundColor: C.surface, borderRadius: 16, padding: 12, alignItems: 'center', gap: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: C.lineSoft },
  pipeName: { color: C.text, fontSize: 12.5, fontWeight: '700' },
  pipeN: { color: C.sub, fontSize: 11.5, fontWeight: '700' },
  ovr: { width: '47%', flexGrow: 1, backgroundColor: C.surface, borderRadius: 18, padding: 14, borderWidth: 1 },
  ovrN: { fontFamily: F.display, fontSize: 41.6, lineHeight: 41.6 },
  ovrL: { color: C.sub, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  ovrName: { color: C.text, fontSize: 16, fontWeight: '800', marginTop: 10 },
  alum: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  thumb: { borderRadius: 18, overflow: 'hidden', backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  play: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  kv: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, gap: 16 },
  k: { color: C.sub, fontSize: 14.5 },
  v: { color: C.text, fontSize: 14.5, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  barTitle: { color: C.text, fontSize: 16, fontWeight: '800', maxWidth: '60%' },
  nav: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
