import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { YardLines } from '@/components/brand';
import { GlassButton } from '@/components/glass';
import { openSchool, RecruitRow } from '@/components/rows';
import { CollegeLogo, Display, Hairline, Kicker, Press, SchoolLogo } from '@/components/ui';
import { alumniAt, commitsTo, db, STATE_NAME } from '@/data';
import { collegeColor } from '@/data/logo-map';
import { C, F, alpha } from '@/lib/theme';

export default function CollegeScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const commits = useMemo(() => commitsTo(name), [name]);
  const alumni = useMemo(() => alumniAt(name), [name]);
  const color = collegeColor(name) ?? '#24324a';
  const classRank = db.classRankings.findIndex((c) => c.school === name);
  const byState = useMemo(() => {
    const m: Record<string, number> = {};
    commits.forEach((r) => (m[r.st] = (m[r.st] ?? 0) + 1));
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [commits]);
  const top300 = commits.filter((r) => r.rank <= 300).length;
  const avg = commits.length ? Math.round(commits.reduce((a, r) => a + r.grade, 0) / commits.length) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 300 + insets.top, backgroundColor: color, overflow: 'hidden', justifyContent: 'flex-end', padding: 20 }}>
          <LinearGradient colors={['transparent', alpha(C.bg, 0.6), C.bg]} locations={[0, 0.6, 1]} style={StyleSheet.absoluteFill} />
          <YardLines width={width} height={300 + insets.top} color="rgba(255,255,255,0.07)" every={30} />
          <CollegeLogo name={name} size={100} />
          <Kicker color={C.text} style={{ marginTop: 16 }}>College football · Class of 2027</Kicker>
          <Display size={48} style={{ marginTop: 6 }}>{name}</Display>
        </View>

        <View style={st.stats}>
          {([[classRank >= 0 ? `#${classRank + 1}` : '—', 'ESPN class'], [String(commits.length), 'In Pressbox'], [String(top300), 'Top 300'], [avg ? String(avg) : '—', 'Avg grade']] as [string, string][]).map(([v, l], i) => (
            <View key={l} style={[st.stat, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: C.line }]}>
              <Text style={st.statV}>{v}</Text>
              <Text style={st.statL}>{l}</Text>
            </View>
          ))}
        </View>

        {byState.length ? (
          <>
            <Head title="Recruiting map" sub="Where this class comes from" />
            <View style={{ paddingHorizontal: 16, gap: 8 }}>
              {byState.slice(0, 8).map(([stt, n]) => (
                <View key={stt} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Text style={{ color: C.text, width: 100, fontWeight: '700' }} numberOfLines={1}>{STATE_NAME[stt] ?? stt}</Text>
                  <View style={{ flex: 1, height: 10, backgroundColor: C.surface, borderRadius: 5, overflow: 'hidden' }}>
                    <View style={{ width: `${(n / byState[0][1]) * 100}%`, height: '100%', backgroundColor: C.gold, borderRadius: 5 }} />
                  </View>
                  <Text style={{ color: C.text, fontFamily: F.displayBold, fontSize: 14.4, width: 26, textAlign: 'right' }}>{n}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        <Head title="2027 signees and commits" sub={commits.length ? `${commits.length} ESPN-ranked players` : undefined} />
        {commits.length ? (
          <View style={st.panel}>
            {commits.map((r, i) => (
              <View key={r.id}>
                {i > 0 ? <Hairline inset={66} /> : null}
                <RecruitRow r={r} />
              </View>
            ))}
          </View>
        ) : (
          <Text style={{ color: C.sub, paddingHorizontal: 20 }}>No ranked 2027 players have picked {name} yet.</Text>
        )}

        {alumni.length ? (
          <>
            <Head title="Alumni from ranked high schools" />
            <View style={st.panel}>
              {alumni.map((a, i) => (
                <View key={a.name + i}>
                  {i > 0 ? <Hairline inset={72} /> : null}
                  <Press onPress={() => openSchool(a.school.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
                    <SchoolLogo id={a.school.id} name={a.school.name} colors={a.school.colors} size={40} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: C.text, fontSize: 15.5, fontWeight: '700' }}>{a.name}</Text>
                      <Text style={{ color: C.sub, fontSize: 13, marginTop: 2 }}>{a.pos} · {a.school.name} ({a.school.state})</Text>
                    </View>
                  </Press>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
      <View style={{ position: 'absolute', top: insets.top + 6, left: 16 }}>
        <GlassButton icon="chevron.left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    </View>
  );
}

const Head = ({ title, sub }: { title: string; sub?: string }) => (
  <View style={{ paddingHorizontal: 20, marginTop: 28, marginBottom: 12 }}>
    <Display size={24}>{title}</Display>
    {sub ? <Text style={{ color: C.sub, fontSize: 13, marginTop: 3 }}>{sub}</Text> : null}
  </View>
);

const st = StyleSheet.create({
  stats: { flexDirection: 'row', marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 18, paddingVertical: 14 },
  stat: { flex: 1, alignItems: 'center' },
  statV: { color: C.text, fontFamily: F.display, fontSize: 22.4, lineHeight: 24 },
  statL: { color: C.sub, fontSize: 11, fontWeight: '700', marginTop: 3 },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 18, overflow: 'hidden' },
});
