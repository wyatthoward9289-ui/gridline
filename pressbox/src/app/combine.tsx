import { useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Display, Field, Icon, Kicker, Press, thud } from '@/components/ui';
import { COMBINE_POS, COMBINE_SOURCE, DRILLS, NFL_AVG, vsAvg, type Drill } from '@/data/combine';
import { useStore, type CombineEntry } from '@/lib/store';
import { C, F, alpha } from '@/lib/theme';

const GOOD = '#3DF5A6';
const BAD = '#FF5A4E';
const fmt = (d: Drill, v: number) => (d === 'forty' || d === 'shuttle' ? v.toFixed(2) : String(v));

const Bars = ({ e }: { e: CombineEntry }) => (
  <View style={{ gap: 10, marginTop: 12 }}>
    {DRILLS.map((d) => {
      const v = e[d.id];
      if (v == null) return null;
      const c = vsAvg(e.pos, d.id, v);
      const w = c ? Math.max(0.08, Math.min(1, (c.pct - 0.8) / 0.4)) : 0.5;
      const good = c ? c.diff >= 0 : true;
      return (
        <View key={d.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={st.dl}>{d.label.toUpperCase()}</Text>
            <Text style={st.dv}>
              {fmt(d.id, v)}
              <Text style={{ color: C.faint }}> {d.unit}</Text>
              {c ? <Text style={{ color: good ? GOOD : BAD }}>  {good ? '+' : '−'}{fmt(d.id, Math.abs(Number(c.diff.toFixed(2))))}</Text> : null}
            </Text>
          </View>
          <View style={st.track}>
            <View style={[st.fill, { width: `${w * 100}%`, backgroundColor: good ? GOOD : BAD }]} />
            {c ? <View style={st.mid} /> : null}
          </View>
        </View>
      );
    })}
  </View>
);

export default function Combine() {
  const { combine = [], set, position } = useStore();
  const [name, setName] = useState('');
  const [pos, setPos] = useState(COMBINE_POS.includes(position ?? '') ? position! : 'WR');
  const [vals, setVals] = useState<Record<Drill, string>>({ forty: '', shuttle: '', vert: '', broad: '', bench: '' });
  const save = () => {
    const n = (s: string) => (s.trim() && !Number.isNaN(Number(s)) ? Number(s) : undefined);
    const e: CombineEntry = { id: String(Date.now()), name: name.trim() || 'Unnamed', pos, forty: n(vals.forty), shuttle: n(vals.shuttle), vert: n(vals.vert), broad: n(vals.broad), bench: n(vals.bench), date: new Date().toISOString() };
    if (!DRILLS.some((d) => e[d.id] != null)) return;
    thud();
    set({ combine: [e, ...combine] });
    setName('');
    setVals({ forty: '', shuttle: '', vert: '', broad: '', bench: '' });
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <Kicker color={C.gold}>Combine tracker</Kicker>
      <Display size={30} style={{ marginTop: 8 }}>Measure up.</Display>
      <Text style={st.lead}>Log testing numbers for yourself or any player and compare them with NFL Combine averages at the position. The center line is the NFL average.</Text>

      <View style={st.panel}>
        <Field label="Player" value={name} onChange={setName} placeholder="Name" />
        <Text style={[st.dl, { marginTop: 14, marginBottom: 8 }]}>POSITION</Text>
        <View style={st.wrap}>
          {COMBINE_POS.map((p) => (
            <Press key={p} onPress={() => setPos(p)} style={[st.chip, pos === p && { borderColor: C.gold, backgroundColor: alpha(C.gold, 0.12) }]}>
              <Text style={[st.chipT, pos === p && { color: C.gold }]}>{p}</Text>
            </Press>
          ))}
        </View>
        <View style={[st.wrap, { marginTop: 14 }]}>
          {DRILLS.map((d) => (
            <Field key={d.id} label={`${d.label}${NFL_AVG[pos]?.[d.id] ? ` · NFL ${NFL_AVG[pos]![d.id]}` : ''}`} value={vals[d.id]} onChange={(v) => setVals({ ...vals, [d.id]: v })} placeholder={d.unit} keyboard="decimal-pad" style={{ width: '48%', flexGrow: 1 }} />
          ))}
        </View>
        <Press onPress={save} style={st.btn}><Text style={st.btnT}>Save numbers</Text></Press>
      </View>

      {combine.map((e) => (
        <Animated.View key={e.id} entering={FadeInDown} style={st.panel}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={st.name}>{e.name}</Text>
              <Text style={st.meta}>{e.pos} · {new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
            </View>
            <Press onPress={() => set({ combine: combine.filter((x) => x.id !== e.id) })} hitSlop={10}><Icon name="xmark" size={14} color={C.faint} /></Press>
          </View>
          <Bars e={e} />
        </Animated.View>
      ))}

      <Press onPress={() => WebBrowser.openBrowserAsync(COMBINE_SOURCE.url)} style={{ marginTop: 18 }}>
        <Text style={st.src}>Averages: {COMBINE_SOURCE.label} ↗</Text>
      </Press>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 8 },
  panel: { marginTop: 16, padding: 16, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 11, height: 32, borderRadius: 8, borderWidth: 1, borderColor: C.line, justifyContent: 'center', backgroundColor: C.bg },
  chipT: { color: C.sub, fontFamily: F.monoBold, fontSize: 12 },
  btn: { marginTop: 16, height: 46, borderRadius: 12, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  btnT: { color: '#000', fontWeight: '700', fontSize: 15 },
  name: { color: C.text, fontSize: 17, fontWeight: '700' },
  meta: { color: C.faint, fontFamily: F.mono, fontSize: 11, marginTop: 2 },
  dl: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6 },
  dv: { color: C.text, fontFamily: F.monoBold, fontSize: 12.5 },
  track: { height: 6, borderRadius: 3, backgroundColor: C.bg, marginTop: 6, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  mid: { position: 'absolute', left: '50%', top: -2, width: 1, height: 10, backgroundColor: C.text },
  src: { color: C.faint, fontSize: 12 },
});
