import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chips, Display, Field, Icon, Kicker, Press } from '@/components/ui';
import { CORE, ELIG_NOTES, ELIG_SOURCES, MIN_GPA, type Div } from '@/data/eligibility';
import { useStore } from '@/lib/store';
import { C, F, alpha } from '@/lib/theme';

const GOOD = '#3DF5A6';
const BAD = '#FF5A4E';

export default function Eligibility() {
  const { elig, set } = useStore();
  const e = elig ?? { div: 'I' as Div, counts: {}, gpa: '', early: 0 };
  const up = (p: Partial<typeof e>) => set({ elig: { ...e, ...p } });
  const rows = CORE[e.div];
  const total = rows.reduce((a, r) => a + Math.min(r.need, e.counts[r.id] ?? 0), 0);
  const gpa = Number(e.gpa);
  const gpaOk = e.gpa !== '' && gpa >= MIN_GPA[e.div];
  const done = total >= 16;
  const earlyOk = e.div === 'II' || e.early >= 10;
  const status = done && gpaOk && earlyOk ? { c: GOOD, t: 'On track' } : { c: C.gold, t: `${16 - total} core courses to go` };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <Kicker color={C.gold}>NCAA eligibility</Kicker>
      <Display size={30} style={{ marginTop: 8 }}>Stay eligible.</Display>
      <Text style={st.lead}>Track your core courses and GPA against the NCAA's 16 core course rule.</Text>
      <Chips items={['I', 'II'] as Div[]} value={e.div} onChange={(div) => up({ div })} label={(d) => `Division ${d}`} style={{ paddingHorizontal: 0, marginTop: 16 }} />

      <View style={[st.hero, { borderColor: alpha(status.c, 0.5) }]}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <Text style={[st.big, { color: status.c }]}>{String(total).padStart(2, '0')}<Text style={st.of}>/16</Text></Text>
            <Text style={st.cap}>CORE COURSES</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[st.big, { color: e.gpa === '' ? C.faint : gpaOk ? GOOD : BAD }]}>{e.gpa === '' ? '—' : gpa.toFixed(2)}</Text>
            <Text style={st.cap}>CORE GPA · MIN {MIN_GPA[e.div].toFixed(1)}</Text>
          </View>
        </View>
        <View style={st.track}><View style={[st.fill, { width: `${(total / 16) * 100}%`, backgroundColor: status.c }]} /></View>
        <Text style={[st.status, { color: status.c }]}>{status.t.toUpperCase()}</Text>
      </View>

      <View style={st.panel}>
        {rows.map((r, i) => {
          const n = e.counts[r.id] ?? 0;
          const ok = n >= r.need;
          return (
            <View key={r.id} style={[st.row, i > 0 && st.line]}>
              <View style={{ flex: 1 }}>
                <Text style={st.rowH}>{r.label}</Text>
                <Text style={[st.rowS, ok && { color: GOOD }]}>{ok ? '✓ done' : `${r.need - n} more year${r.need - n === 1 ? '' : 's'}`}</Text>
              </View>
              <Press onPress={() => up({ counts: { ...e.counts, [r.id]: Math.max(0, n - 1) } })} style={st.stepBtn}><Text style={st.stepT}>−</Text></Press>
              <Text style={st.count}>{n}<Text style={{ color: C.faint }}>/{r.need}</Text></Text>
              <Press onPress={() => up({ counts: { ...e.counts, [r.id]: Math.min(8, n + 1) } })} style={st.stepBtn}><Text style={st.stepT}>+</Text></Press>
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <Field label="Core GPA" value={e.gpa} onChange={(gpa) => up({ gpa: gpa.replace(/[^0-9.]/g, '') })} placeholder="3.40" keyboard="decimal-pad" style={{ flex: 1 }} />
        {e.div === 'I' ? (
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={st.fl}>DONE BEFORE SENIOR YR</Text>
            <View style={[st.earlyBox, { borderColor: earlyOk ? alpha(GOOD, 0.5) : C.line }]}>
              <Press onPress={() => up({ early: Math.max(0, e.early - 1) })} hitSlop={8}><Text style={st.stepT}>−</Text></Press>
              <Text style={[st.count, { color: earlyOk ? GOOD : C.text }]}>{e.early}<Text style={{ color: C.faint }}>/10</Text></Text>
              <Press onPress={() => up({ early: Math.min(16, e.early + 1) })} hitSlop={8}><Text style={st.stepT}>+</Text></Press>
            </View>
          </View>
        ) : null}
      </View>

      <Kicker style={{ marginTop: 22, marginBottom: 10 }}>Know this</Kicker>
      <View style={st.panel}>
        {ELIG_NOTES.map((n, i) => (
          <View key={n} style={[st.row, i > 0 && st.line, { alignItems: 'flex-start' }]}>
            <Text style={st.idx}>{String(i + 1).padStart(2, '0')}</Text>
            <Text style={[st.rowH, { fontWeight: '400', fontSize: 14, lineHeight: 20, flex: 1 }]}>{n}</Text>
          </View>
        ))}
      </View>
      {ELIG_SOURCES.map(([t, u]) => (
        <Press key={u} onPress={() => WebBrowser.openBrowserAsync(u)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
          <Text style={{ color: C.faint, fontSize: 12 }}>{t}</Text>
          <Icon name="arrow.up.right" size={9} color={C.faint} />
        </Press>
      ))}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 8 },
  hero: { marginTop: 14, padding: 16, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1 },
  big: { fontFamily: F.monoBold, fontSize: 34 },
  of: { color: C.faint, fontSize: 18 },
  cap: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6, marginTop: 2 },
  track: { height: 6, borderRadius: 3, backgroundColor: C.bg, marginTop: 14, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  status: { fontFamily: F.monoBold, fontSize: 11, letterSpacing: 0.8, marginTop: 10 },
  panel: { marginTop: 14, paddingHorizontal: 14, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  rowH: { color: C.text, fontSize: 14.5, fontWeight: '600' },
  rowS: { color: C.faint, fontFamily: F.mono, fontSize: 10.5, marginTop: 3 },
  stepBtn: { width: 32, height: 32, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  stepT: { color: C.text, fontSize: 18, fontWeight: '500' },
  count: { color: C.text, fontFamily: F.monoBold, fontSize: 14, minWidth: 34, textAlign: 'center' },
  fl: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6 },
  earlyBox: { height: 44, borderRadius: 10, borderWidth: 1, backgroundColor: C.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 },
  idx: { color: C.gold, fontFamily: F.monoBold, fontSize: 12, marginTop: 3 },
});
