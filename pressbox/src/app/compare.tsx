import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Display, Hairline, Kicker, Press, SchoolLogo } from '@/components/ui';
import { highlightsFor, listName, nationalRank, recordOf, recruitsFor, school, SCHOOLS, stateRank, starsFor, type School } from '@/data';
import { C, F, ink } from '@/lib/theme';

const Picker = ({ value, onPick, side }: { value?: School; onPick: (s: School) => void; side: string }) => {
  const [q, setQ] = useState('');
  const hits = q.length > 1 ? SCHOOLS.filter((s) => `${s.name} ${s.city} ${s.state}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  return (
    <View style={{ flex: 1 }}>
      <TextInput value={q} onChangeText={setQ} placeholder={value ? `Change ${side}` : `Pick ${side}`} placeholderTextColor={C.faint} style={st.input} />
      {hits.map((s) => (
        <Press key={s.id} onPress={() => { onPick(s); setQ(''); }} style={st.hit}>
          <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={24} />
          <Text style={{ color: C.text, flex: 1, fontSize: 13.5, fontWeight: '600' }} numberOfLines={1}>{s.name} ({s.state})</Text>
        </Press>
      ))}
    </View>
  );
};

export default function Compare() {
  const p = useLocalSearchParams<{ a?: string; b?: string }>();
  const [a, setA] = useState<School | undefined>(school(p.a) ?? school('wl'));
  const [b, setB] = useState<School | undefined>(school(p.b) ?? school(p.a === 'lt' ? 'wl' : 'lt'));
  const rows = useMemo(() => {
    if (!a || !b) return [];
    const stat = (s: School) => {
      const rec = recruitsFor(s.id);
      const nat = nationalRank(s);
      const sr = stateRank(s);
      const w = recordOf(s)?.split('-').map(Number);
      return {
        nat: nat ? nat.rank : 999, state: sr ? sr.rank : 999, wins: w ? w[0] : -1, rec: rec.length, five4: rec.filter((r) => starsFor(r.grade) >= 4).length,
        alumni: s.collegeAlumni.length, madden: Math.max(0, ...s.gameAlumni.map((g) => g.ovr)), vids: highlightsFor(s.id).length,
        natL: nat ? `#${nat.rank} ${listName(nat.key)}` : '—', stateL: sr ? `#${sr.rank} ${listName(sr.key)}` : '—', recL: recordOf(s) ?? '—',
      };
    };
    const A = stat(a), B = stat(b);
    return [
      ['National rank', A.natL, B.natL, A.nat < B.nat ? 'a' : B.nat < A.nat ? 'b' : ''],
      ['State rank', A.stateL, B.stateL, A.state < B.state ? 'a' : B.state < A.state ? 'b' : ''],
      ['Record', A.recL, B.recL, A.wins > B.wins ? 'a' : B.wins > A.wins ? 'b' : ''],
      ['2027 ranked recruits', String(A.rec), String(B.rec), A.rec > B.rec ? 'a' : B.rec > A.rec ? 'b' : ''],
      ['4- and 5-star recruits', String(A.five4), String(B.five4), A.five4 > B.five4 ? 'a' : B.five4 > A.five4 ? 'b' : ''],
      ['Notable college alumni', String(A.alumni), String(B.alumni), A.alumni > B.alumni ? 'a' : B.alumni > A.alumni ? 'b' : ''],
      ['Best Madden 27 alum', A.madden ? String(A.madden) : '—', B.madden ? String(B.madden) : '—', A.madden > B.madden ? 'a' : B.madden > A.madden ? 'b' : ''],
    ] as [string, string, string, string][];
  }, [a, b]);
  const score = rows.reduce((m, r) => ((m[r[3] as 'a' | 'b'] = (m[r[3] as 'a' | 'b'] ?? 0) + 1), m), {} as Record<string, number>);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 80 }} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
      <View style={st.vs}>
        {[a, b].map((s, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center' }}>
            {s ? <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={84} /> : null}
            <Text style={st.name} numberOfLines={2}>{s?.name ?? '—'}</Text>
            <Text style={[st.score, { color: s ? ink(s.colors) : C.text }]}>{score[i ? 'b' : 'a'] ?? 0}</Text>
            <Kicker style={{ marginTop: 2 }}>categories won</Kicker>
          </View>
        ))}
        <Text style={st.vsText}>VS</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16 }}>
        <Picker value={a} onPick={setA} side="left" />
        <Picker value={b} onPick={setB} side="right" />
      </View>
      <View style={st.panel}>
        {rows.map(([l, va, vb, win], i) => (
          <View key={l}>
            {i > 0 ? <Hairline inset={0} /> : null}
            <View style={st.row}>
              <Text style={[st.val, win === 'a' && { color: C.gold }]}>{va}</Text>
              <Kicker style={{ flex: 1.2, textAlign: 'center' }}>{l}</Kicker>
              <Text style={[st.val, { textAlign: 'right' }, win === 'b' && { color: C.gold }]}>{vb}</Text>
            </View>
          </View>
        ))}
      </View>
      <Display size={18} style={{ paddingHorizontal: 20, marginTop: 18, color: C.sub }}>Gold marks the edge. Lower rank wins.</Display>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  vs: { flexDirection: 'row', padding: 20, paddingBottom: 12 },
  vsText: { position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', color: C.faint, fontFamily: F.display, fontSize: 28 },
  name: { color: C.text, fontSize: 16, fontWeight: '800', marginTop: 10, textAlign: 'center' },
  score: { fontFamily: F.display, fontSize: 44, lineHeight: 46, marginTop: 4 },
  input: { backgroundColor: C.surface, color: C.text, borderRadius: 12, height: 40, paddingHorizontal: 12, fontSize: 14 },
  hit: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 4 },
  panel: { marginHorizontal: 16, marginTop: 16, backgroundColor: C.surface, borderRadius: 18, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 14 },
  val: { flex: 1, color: C.text, fontSize: 14.5, fontWeight: '800' },
});
