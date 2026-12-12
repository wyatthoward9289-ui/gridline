import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { openCollege } from '@/components/rows';
import { Chips, CollegeLogo, Display, Kicker, Press } from '@/components/ui';
import { RECRUITS, STATE_NAME } from '@/data';
import { FBS, miles } from '@/data/fbs';
import { traitGroup } from '@/data/grades';
import { useStore } from '@/lib/store';
import { C, F, alpha } from '@/lib/theme';

const GROUPS = ['QB', 'RB', 'WR', 'OL', 'DL', 'LB', 'DB', 'ATH'] as const;
type Dist = 'Close to home' | 'Same region' | 'Anywhere';
type Level = 'Power 4' | 'Group of 5' | 'Any FBS';
const MAX: Record<Dist, number> = { 'Close to home': 450, 'Same region': 950, Anywhere: 99999 };

export default function Fit() {
  const { homeState, position } = useStore();
  const [grp, setGrp] = useState<(typeof GROUPS)[number]>(traitGroup(position ?? 'ATH') as never);
  const [dist, setDist] = useState<Dist>('Same region');
  const [level, setLevel] = useState<Level>('Any FBS');
  const home = homeState || 'TX';

  const commits = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of RECRUITS) if (r.college && traitGroup(r.pos) === grp) m.set(r.college, (m.get(r.college) ?? 0) + 1);
    return m;
  }, [grp]);

  const list = useMemo(() => {
    const maxC = Math.max(1, ...commits.values());
    return FBS.filter((t) => (level === 'Any FBS' ? true : level === 'Power 4' ? t.p4 : !t.p4))
      .map((t) => {
        const mi = t.state === home ? 0 : miles(home, t.state);
        const n = commits.get(t.name) ?? 0;
        const room = 1 - n / maxC;
        const near = dist === 'Anywhere' ? 1 : Math.max(0, 1 - mi / MAX[dist]);
        const score = Math.min(99, Math.round(100 * (0.5 * room + 0.4 * near + (t.p4 ? 0.1 : 0.04))));
        return { t, mi, n, score };
      })
      .filter((x) => x.mi <= MAX[dist])
      .sort((a, b) => b.score - a.score || Number(b.t.p4) - Number(a.t.p4) || a.mi - b.mi)
      .slice(0, 25);
  }, [commits, dist, level, home]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingVertical: 16, paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic">
      <View style={{ paddingHorizontal: 16 }}>
        <Kicker color={C.gold}>College fit</Kicker>
        <Display size={30} style={{ marginTop: 8 }}>Find your room.</Display>
        <Text style={st.lead}>Ranks all {FBS.length} FBS programs by distance from {STATE_NAME[home] ?? home} and how many top 2027 recruits they already signed at your position. Fewer signees means more room to play early.</Text>
      </View>
      <Text style={st.lbl}>POSITION</Text>
      <Chips items={GROUPS as unknown as string[]} value={grp} onChange={(v) => setGrp(v as never)} />
      <Text style={st.lbl}>DISTANCE</Text>
      <Chips items={['Close to home', 'Same region', 'Anywhere'] as Dist[]} value={dist} onChange={setDist} />
      <Text style={st.lbl}>LEVEL</Text>
      <Chips items={['Any FBS', 'Power 4', 'Group of 5'] as Level[]} value={level} onChange={setLevel} />

      <View style={st.panel}>
        {list.map(({ t, mi, n, score }, i) => (
          <Animated.View key={t.name} entering={FadeInDown.delay(Math.min(i, 10) * 25)}>
            <Press onPress={() => openCollege(t.name)} style={[st.row, i > 0 && st.line]}>
              <Text style={st.idx}>{String(i + 1).padStart(2, '0')}</Text>
              <CollegeLogo name={t.name} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={st.name}>{t.name}</Text>
                <Text style={st.meta} numberOfLines={1}>{t.conf} · {t.city}, {t.state}</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                  <Text style={st.tag}>{mi === 0 ? 'IN STATE' : `~${mi} MI`}</Text>
                  <Text style={[st.tag, n === 0 && { color: '#3DF5A6', borderColor: alpha('#3DF5A6', 0.4) }]}>{n} {grp} SIGNED</Text>
                </View>
              </View>
              <View style={st.score}>
                <Text style={st.scoreN}>{score}</Text>
                <Text style={st.scoreL}>FIT</Text>
              </View>
            </Press>
          </Animated.View>
        ))}
      </View>
      <Text style={st.note}>Signees come from ESPN's 2027 rankings in Pressbox, so smaller schools may have signed players who aren't ranked. Distance uses state centers, so treat it as a rough guide.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 8 },
  lbl: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6, paddingHorizontal: 20, marginTop: 16, marginBottom: 8 },
  panel: { marginHorizontal: 16, marginTop: 18, paddingHorizontal: 12, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  idx: { color: C.faint, fontFamily: F.mono, fontSize: 11, width: 18 },
  name: { color: C.text, fontSize: 15, fontWeight: '700' },
  meta: { color: C.faint, fontSize: 12, marginTop: 2 },
  tag: { color: C.sub, fontFamily: F.mono, fontSize: 9.5, letterSpacing: 0.4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, overflow: 'hidden' },
  score: { width: 48, height: 48, borderRadius: 10, borderWidth: 1, borderColor: alpha(C.gold, 0.5), backgroundColor: alpha(C.gold, 0.08), alignItems: 'center', justifyContent: 'center' },
  scoreN: { color: C.gold, fontFamily: F.monoBold, fontSize: 17 },
  scoreL: { color: C.faint, fontFamily: F.mono, fontSize: 8.5, letterSpacing: 0.8 },
  note: { color: C.faint, fontSize: 12, lineHeight: 17, paddingHorizontal: 20, marginTop: 14 },
});
