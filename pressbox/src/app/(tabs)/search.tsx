import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { openCollege, RankRow, RecruitRow } from '@/components/rows';
import { CollegeLogo, Display, Hairline, Icon, Kicker, Press, SchoolLogo } from '@/components/ui';
import { db, RECRUITS, SCHOOLS, STATE_NAME, ytThumb } from '@/data';
import { C, F } from '@/lib/theme';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '');
const COLLEGES = Array.from(new Set(RECRUITS.map((r) => r.college).filter(Boolean))).sort();
const STATES = Object.entries(SCHOOLS.reduce<Record<string, number>>((m, s) => ((m[s.state] = (m[s.state] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);

export default function Search() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [q, setQ] = useState('');
  const [state, setState] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const dq = useDeferredValue(q);
  const results = useMemo(() => {
    const n = norm(dq.trim());
    if (n.length < 2) return null;
    const words = n.split(' ');
    const hit = (hay: string) => words.every((w) => hay.includes(w));
    return {
      schools: SCHOOLS.filter((s) => hit(norm(`${s.name} ${s.mascot} ${s.city} ${s.state} ${STATE_NAME[s.state] ?? ''}`))).slice(0, 25),
      recruits: RECRUITS.filter((r) => hit(norm(`${r.name} ${r.hs} ${r.city} ${r.pos} ${r.college}`))).slice(0, 25),
      colleges: COLLEGES.filter((c) => hit(norm(c))).slice(0, 8),
    };
  }, [dq]);
  const stateSchools = useMemo(() => (state ? SCHOOLS.filter((s) => s.state === state).sort((a, b) => a.name.localeCompare(b.name)) : []), [state]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 12 }}>
        <Display size={46}>Search</Display>
        <View style={st.box}>
          <Icon name="magnifyingglass" size={16} color={C.sub} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Schools, players, colleges, cities"
            placeholderTextColor={C.faint}
            style={st.input}
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      {results ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 140 }}>
          {results.schools.length ? <Kicker style={st.h}>Schools</Kicker> : null}
          {results.schools.map((s) => <RankRow key={s.id} s={s} right={s.ranks[0] ? `#${s.ranks[0].rank}` : undefined} />)}
          {results.colleges.length ? <Kicker style={st.h}>Colleges</Kicker> : null}
          {results.colleges.map((c) => (
            <Press key={c} onPress={() => openCollege(c)} style={st.cRow}>
              <CollegeLogo name={c} size={36} />
              <Text style={{ color: C.text, fontSize: 16, fontWeight: '700', flex: 1 }}>{c}</Text>
              <Icon name="chevron.right" size={12} color={C.faint} />
            </Press>
          ))}
          {results.recruits.length ? <Kicker style={st.h}>Class of 2027</Kicker> : null}
          {results.recruits.map((r) => <RecruitRow key={r.id} r={r} />)}
          {!results.schools.length && !results.recruits.length && !results.colleges.length ? (
            <Text style={{ color: C.sub, textAlign: 'center', marginTop: 40, fontSize: 15 }}>Nothing found for “{q}”.</Text>
          ) : null}
        </ScrollView>
      ) : state ? (
        <FlatList
          data={stateSchools}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ paddingBottom: 140 }}
          ItemSeparatorComponent={() => <Hairline inset={88} />}
          ListHeaderComponent={
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 8 }}>
              <Display size={28}>{STATE_NAME[state]}</Display>
              <Press onPress={() => setState(null)} hitSlop={10}><Text style={{ color: C.gold, fontWeight: '700' }}>All states</Text></Press>
            </View>
          }
          renderItem={({ item }) => <RankRow s={item} right={item.ranks[0] ? `#${item.ranks[0].rank}` : undefined} />}
        />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
          <View style={st.quick}>
            {([
              ['Texas playoffs', 'trophy.fill', '/playoffs'],
              ['Head to head', 'arrow.up.right', '/compare'],
              ['Recruiting calendar', 'calendar', '/calendar'],
            ] as [string, string, string][]).map(([l, i, href]) => (
              <Press key={l} onPress={() => router.push(href as never)} style={st.quickBtn}>
                <Icon name={i as never} size={18} color={C.gold} />
                <Text style={st.quickText}>{l}</Text>
              </Press>
            ))}
          </View>

          <Kicker style={st.h}>Browse by state · {SCHOOLS.length} ranked programs</Kicker>
          <View style={st.grid}>
            {STATES.map(([code, n]) => {
              const tops = SCHOOLS.filter((s) => s.state === code).sort((a, b) => (a.ranks[0]?.rank ?? 99) - (b.ranks[0]?.rank ?? 99)).slice(0, 3);
              return (
                <Press key={code} onPress={() => setState(code)} style={st.stateTile}>
                  <Text style={st.stateCode}>{code}</Text>
                  <Text style={st.stateName} numberOfLines={1}>{STATE_NAME[code]}</Text>
                  <View style={{ flexDirection: 'row', marginTop: 10 }}>
                    {tops.map((s, i) => (
                      <View key={s.id} style={{ marginLeft: i ? -8 : 0 }}><SchoolLogo id={s.id} name={s.name} colors={s.colors} size={26} /></View>
                    ))}
                  </View>
                  <Text style={st.stateN}>{n} schools</Text>
                </Press>
              );
            })}
          </View>

          <Kicker style={[st.h, params.tab === 'Watch' && { color: C.gold }]}>Watch · {db.highlights.length} game highlights</Kicker>
          <View style={{ paddingHorizontal: 16, gap: 12 }}>
            {db.highlights.slice(0, more ? 200 : 12).map((h) => (
              <Press key={h.yt} onPress={() => router.push({ pathname: '/watch/[id]', params: { id: h.yt } })} style={st.vid}>
                <Image source={{ uri: ytThumb(h.yt) }} style={st.vidThumb} contentFit="cover" />
                <View style={{ flex: 1 }}>
                  <Text style={st.vidTitle} numberOfLines={3}>{h.title}</Text>
                  <Text style={st.vidMeta}>{h.channel} · {h.len}</Text>
                </View>
              </Press>
            ))}
            {!more ? (
              <Press onPress={() => setMore(true)} style={st.more}>
                <Text style={st.moreText}>Show all {db.highlights.length} highlights</Text>
              </Press>
            ) : null}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  more: { height: 48, borderRadius: 14, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  moreText: { color: C.gold, fontWeight: '700', fontSize: 15 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 14, height: 46, marginTop: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  input: { flex: 1, color: C.text, fontSize: 16.5, height: 46, outlineStyle: 'none' } as never,
  h: { paddingHorizontal: 20, marginTop: 24, marginBottom: 10 },
  cRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 10 },
  quick: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 4 },
  quickBtn: { flex: 1, backgroundColor: C.surface, borderRadius: 16, padding: 14, gap: 10, minHeight: 92, justifyContent: 'space-between' },
  quickText: { color: C.text, fontWeight: '800', fontSize: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16 },
  stateTile: { width: '31%', flexGrow: 1, backgroundColor: C.surface, borderRadius: 16, padding: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: C.lineSoft },
  stateCode: { color: C.text, fontFamily: F.display, fontSize: 30, lineHeight: 30 },
  stateName: { color: C.sub, fontSize: 12, fontWeight: '600', marginTop: 2 },
  stateN: { color: C.faint, fontSize: 11, fontWeight: '700', marginTop: 8 },
  vid: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  vidThumb: { width: 140, height: 79, borderRadius: 12, backgroundColor: C.raised },
  vidTitle: { color: C.text, fontSize: 14, fontWeight: '700', lineHeight: 18 },
  vidMeta: { color: C.sub, fontSize: 12, marginTop: 4 },
});
