import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { openSchool } from '@/components/rows';
import { Chips, Display, Icon, Kicker, Press, SchoolLogo } from '@/components/ui';
import { nationalRank, SCHOOLS, stateRank, type School } from '@/data';
import { useStore } from '@/lib/store';
import { C, F, alpha, ink } from '@/lib/theme';

type Rarity = 'Legendary' | 'Epic' | 'Rare' | 'Common';
const RC: Record<Rarity, string> = { Legendary: '#FFC53D', Epic: '#A78BFA', Rare: '#5AC8FA', Common: '#8A93A0' };
const rarity = (s: School): Rarity => {
  const n = nationalRank(s)?.rank ?? 999;
  const r = stateRank(s)?.rank ?? 999;
  if (n <= 25) return 'Legendary';
  if (r <= 5 || n <= 100) return 'Epic';
  if (r <= 15) return 'Rare';
  return 'Common';
};
const ALL = SCHOOLS.map((s) => ({ s, r: rarity(s) })).sort((a, b) => ['Legendary', 'Epic', 'Rare', 'Common'].indexOf(a.r) - ['Legendary', 'Epic', 'Rare', 'Common'].indexOf(b.r) || a.s.name.localeCompare(b.s.name));

type Filter = 'All' | 'Collected' | Rarity;

export default function Collection() {
  const { following, checkins = [] } = useStore();
  const { width } = useWindowDimensions();
  const [f, setF] = useState<Filter>('All');
  const [hint, setHint] = useState('');
  const owned = useMemo(() => new Set([...following, ...checkins]), [following, checkins]);
  const data = ALL.filter(({ s, r }) => (f === 'All' ? true : f === 'Collected' ? owned.has(s.id) : r === f));
  const w = (width - 16 * 2 - 10 * 2) / 3;
  const counts = (['Legendary', 'Epic', 'Rare', 'Common'] as Rarity[]).map((r) => [r, ALL.filter((x) => x.r === r && owned.has(x.s.id)).length, ALL.filter((x) => x.r === r).length] as const);

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      contentInsetAdjustmentBehavior="automatic"
      data={data}
      keyExtractor={(x) => x.s.id}
      numColumns={3}
      columnWrapperStyle={{ gap: 10, paddingHorizontal: 16 }}
      contentContainerStyle={{ gap: 10, paddingBottom: 90 }}
      initialNumToRender={18}
      windowSize={7}
      ListHeaderComponent={
        <View style={{ paddingTop: 16 }}>
          <View style={{ paddingHorizontal: 16 }}>
            <Kicker color={C.gold}>Card collection</Kicker>
            <Display size={30} style={{ marginTop: 8 }}>Collect every program.</Display>
            <Text style={st.lead}>Follow a team or check in at one of its games to unlock its card. Rarity comes from the real rankings.</Text>
            <View style={st.progress}>
              <Text style={st.big}>{owned.size}<Text style={st.of}> / {SCHOOLS.length}</Text></Text>
              <View style={st.track}><View style={[st.fill, { width: `${(owned.size / SCHOOLS.length) * 100}%` }]} /></View>
              <View style={{ flexDirection: 'row', marginTop: 12 }}>
                {counts.map(([r, have, total]) => (
                  <View key={r} style={{ flex: 1 }}>
                    <Text style={[st.cN, { color: RC[r] }]}>{have}/{total}</Text>
                    <Text style={st.cL}>{r.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          <Chips items={['All', 'Collected', 'Legendary', 'Epic', 'Rare', 'Common'] as Filter[]} value={f} onChange={setF} style={{ marginTop: 16, marginBottom: 6 }} />
          {hint ? <Text style={st.hint}>{hint}</Text> : null}
          <View style={{ height: 10 }} />
        </View>
      }
      renderItem={({ item: { s, r } }) => {
        const have = owned.has(s.id);
        const c = RC[r];
        return (
          <Press onPress={() => (have ? openSchool(s.id) : setHint(`${s.name} is locked. Follow them or check in at their next game.`))} scaleTo={0.95} style={[st.card, { width: w, borderColor: have ? c : C.line }]}>
            {have ? <LinearGradient colors={[alpha(ink(s.colors), 0.45), alpha(c, 0.08), 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
            <Text style={[st.rar, { color: have ? c : C.faint }]}>{r.toUpperCase()}</Text>
            <View style={[{ marginTop: 10, alignItems: 'center' }, !have && { opacity: 0.18 }]}>
              <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={w * 0.5} />
            </View>
            {!have ? <View style={st.lock}><Icon name="lock.fill" size={14} color={C.sub} /></View> : null}
            <Text style={[st.name, !have && { color: C.faint }]} numberOfLines={1}>{have ? s.name : '???'}</Text>
            <Text style={st.meta}>{s.state}{stateRank(s) ? ` · #${stateRank(s)!.rank}` : ''}</Text>
          </Press>
        );
      }}
    />
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 8 },
  progress: { marginTop: 16, padding: 16, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  big: { color: C.gold, fontFamily: F.monoBold, fontSize: 30 },
  of: { color: C.faint, fontSize: 16 },
  track: { height: 6, borderRadius: 3, backgroundColor: C.bg, marginTop: 10, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.gold },
  cN: { fontFamily: F.monoBold, fontSize: 13 },
  cL: { color: C.faint, fontFamily: F.mono, fontSize: 9, letterSpacing: 0.5, marginTop: 2 },
  hint: { color: C.gold, fontSize: 12.5, paddingHorizontal: 20, marginTop: 6 },
  card: { borderRadius: 14, padding: 10, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1, aspectRatio: 0.72 },
  rar: { fontFamily: F.monoBold, fontSize: 8.5, letterSpacing: 0.8 },
  lock: { position: 'absolute', top: '42%', alignSelf: 'center' },
  name: { color: C.text, fontSize: 12.5, fontWeight: '700', marginTop: 'auto' },
  meta: { color: C.faint, fontFamily: F.mono, fontSize: 9.5, marginTop: 2 },
});
