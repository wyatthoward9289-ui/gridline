import { useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Wordmark } from '@/components/brand';
import { CollegeLogo, Display, Field, Icon, Kicker, Press, thud } from '@/components/ui';
import { posLabel, RECRUITS } from '@/data';
import { gradeColor, overall, SCALE, scaleLabel, TRAITS, traitGroup } from '@/data/grades';
import { shareView } from '@/lib/share-image';
import { useStore, type Grade } from '@/lib/store';
import { C, F, alpha } from '@/lib/theme';

const STEPS = [20, 30, 40, 50, 60, 70, 80];

export default function Grades() {
  const { grades = {}, set } = useStore();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<{ id: string; g: Grade } | null>(null);
  const card = useRef<any>(null);
  const results = useMemo(() => (q.trim().length < 2 ? [] : RECRUITS.filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6)), [q]);
  const saved = Object.entries(grades).sort((a, b) => overall(b[1].traits) - overall(a[1].traits));

  const start = (id: string, name: string, pos: string) => {
    const existing = grades[id];
    const traits = Object.fromEntries(TRAITS[traitGroup(pos)].map((t) => [t, existing?.traits[t] ?? 50]));
    setEditing({ id, g: existing ? { ...existing, traits } : { name, pos, traits, note: '', updated: '' } });
    setQ('');
  };
  const save = () => {
    if (!editing) return;
    thud();
    set({ grades: { ...grades, [editing.id]: { ...editing.g, updated: new Date().toISOString() } } });
    setEditing(null);
  };

  if (editing) {
    const g = editing.g;
    const ovr = overall(g.traits);
    const r = RECRUITS.find((x) => x.id === editing.id);
    return (
      <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
        <View ref={card} collapsable={false} style={st.report}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Kicker color={C.gold}>Scouting report · {posLabel(g.pos)}</Kicker>
              <Display size={28} style={{ marginTop: 6 }}>{g.name}</Display>
              {r ? <Text style={st.meta}>{r.hs} · {r.st} · ESPN #{r.rank}</Text> : null}
            </View>
            <View style={[st.ovr, { borderColor: gradeColor(ovr) }]}>
              <Text style={[st.ovrN, { color: gradeColor(ovr) }]}>{ovr}</Text>
              <Text style={st.ovrL}>OVR</Text>
            </View>
          </View>
          <Text style={[st.label, { color: gradeColor(ovr) }]}>{scaleLabel(ovr).toUpperCase()}</Text>
          <View style={{ marginTop: 14, gap: 14 }}>
            {Object.entries(g.traits).map(([t, v]) => (
              <View key={t}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={st.trait}>{t}</Text>
                  <Text style={[st.traitV, { color: gradeColor(v) }]}>{v}</Text>
                </View>
                <View style={st.steps}>
                  {STEPS.map((n) => (
                    <Press key={n} onPress={() => setEditing({ id: editing.id, g: { ...g, traits: { ...g.traits, [t]: n } } })} scaleTo={0.9} haptic style={[st.step, n <= v && { backgroundColor: alpha(gradeColor(v), 0.85) }]}>
                      <Text style={[st.stepT, n <= v && { color: '#000' }]}>{n}</Text>
                    </Press>
                  ))}
                </View>
              </View>
            ))}
          </View>
          {g.note ? <Text style={st.noteOut}>“{g.note}”</Text> : null}
          <View style={st.footer}>
            <Wordmark size={14} />
            {r?.college ? <CollegeLogo name={r.college} size={22} /> : null}
          </View>
        </View>
        <Field label="Scout notes" value={g.note} onChange={(note) => setEditing({ id: editing.id, g: { ...g, note } })} placeholder="What jumps off the film?" multiline style={{ marginTop: 16 }} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <Press onPress={() => setEditing(null)} style={[st.btn, st.ghost]}><Text style={st.ghostT}>Cancel</Text></Press>
          <Press onPress={() => shareView(card, `${g.name} (${g.pos}) · Pressbox grade ${ovr} (${scaleLabel(ovr)})\n${Object.entries(g.traits).map(([t, v]) => `${t}: ${v}`).join('\n')}${g.note ? `\n\n${g.note}` : ''}`)} style={[st.btn, st.ghost]}><Text style={st.ghostT}>Share</Text></Press>
          <Press onPress={save} style={[st.btn, { flex: 1.4 }]}><Text style={st.btnT}>Save grade</Text></Press>
        </View>
        <View style={[st.panel, { marginTop: 18 }]}>
          <Kicker style={{ marginBottom: 8 }}>The 20-80 scale</Kicker>
          {SCALE.map(([n, l]) => (
            <View key={n} style={{ flexDirection: 'row', gap: 12, paddingVertical: 3 }}>
              <Text style={[st.traitV, { color: gradeColor(n), width: 26 }]}>{n}</Text>
              <Text style={{ color: C.sub, fontSize: 13 }}>{l}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <Kicker color={C.gold}>Scout grades</Kicker>
      <Display size={30} style={{ marginTop: 8 }}>Grade like a pro.</Display>
      <Text style={st.lead}>Use the 20-80 scale NFL and MLB scouts use. 50 is an average starter and 80 is elite. Grade any 2027 recruit or a player you saw in person.</Text>
      <View style={st.search}>
        <Icon name="magnifyingglass" size={15} color={C.faint} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search 2027 recruits" placeholderTextColor={C.faint} style={st.input} />
      </View>
      {results.map((r) => (
        <Animated.View key={r.id} entering={FadeIn}>
          <Press onPress={() => start(r.id, r.name, r.pos)} style={st.result}>
            <Text style={st.rank}>#{r.rank}</Text>
            <View style={{ flex: 1 }}>
              <Text style={st.rName}>{r.name}</Text>
              <Text style={st.meta}>{posLabel(r.pos)} · {r.hs} · {r.st}</Text>
            </View>
            <Icon name="plus" size={14} color={C.gold} />
          </Press>
        </Animated.View>
      ))}
      {q.trim().length >= 2 ? (
        <Press onPress={() => start(`custom-${Date.now()}`, q.trim(), 'ATH')} style={st.result}>
          <Icon name="plus" size={14} color={C.gold} />
          <Text style={st.rName}>Grade “{q.trim()}” as a custom player</Text>
        </Press>
      ) : null}

      <Kicker style={{ marginTop: 24, marginBottom: 10 }}>Your grades · {saved.length}</Kicker>
      {saved.length ? (
        <View style={st.panel}>
          {saved.map(([id, g], i) => {
            const o = overall(g.traits);
            return (
              <Animated.View key={id} entering={FadeInDown.delay(i * 30)}>
                <Press onPress={() => setEditing({ id, g })} style={[st.row, i > 0 && st.line]}>
                  <Text style={[st.ovrSmall, { color: gradeColor(o) }]}>{o}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={st.rName}>{g.name}</Text>
                    <Text style={st.meta}>{posLabel(g.pos)} · {scaleLabel(o)}</Text>
                  </View>
                  <Press onPress={() => { const n = { ...grades }; delete n[id]; set({ grades: n }); }} hitSlop={10}><Icon name="xmark" size={13} color={C.faint} /></Press>
                </Press>
              </Animated.View>
            );
          })}
        </View>
      ) : (
        <Text style={st.empty}>No grades yet. Search for a player above.</Text>
      )}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 8 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18, paddingHorizontal: 12, height: 46, borderRadius: 12, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  input: { flex: 1, color: C.text, fontSize: 15 },
  result: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginTop: 8, borderRadius: 12, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  rank: { color: C.gold, fontFamily: F.monoBold, fontSize: 12, width: 40 },
  rName: { color: C.text, fontSize: 15, fontWeight: '600' },
  meta: { color: C.faint, fontSize: 12, marginTop: 2 },
  panel: { padding: 14, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  ovrSmall: { fontFamily: F.monoBold, fontSize: 20, width: 34 },
  empty: { color: C.faint, fontSize: 13 },
  report: { padding: 18, borderRadius: 18, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  ovr: { width: 70, height: 70, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  ovrN: { fontFamily: F.monoBold, fontSize: 28 },
  ovrL: { color: C.faint, fontFamily: F.mono, fontSize: 9.5, letterSpacing: 1 },
  label: { fontFamily: F.monoBold, fontSize: 11, letterSpacing: 1, marginTop: 10 },
  trait: { color: C.text, fontSize: 14, fontWeight: '600' },
  traitV: { fontFamily: F.monoBold, fontSize: 13 },
  steps: { flexDirection: 'row', gap: 4, marginTop: 6 },
  step: { flex: 1, height: 28, borderRadius: 6, backgroundColor: C.bg, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  stepT: { color: C.faint, fontFamily: F.mono, fontSize: 10.5 },
  noteOut: { color: C.sub, fontSize: 14, fontStyle: 'italic', marginTop: 16, lineHeight: 20 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  btn: { flex: 1, height: 46, borderRadius: 12, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  btnT: { color: '#000', fontWeight: '700', fontSize: 15 },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.line },
  ghostT: { color: C.text, fontWeight: '600', fontSize: 14 },
});
