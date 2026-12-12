import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { PlayerRow, SchoolRow } from '@/components/rows';
import { Chip, Note, PressableScale, Segmented, TabHeader } from '@/components/ui';
import { findSchool, PLAYERS, SCHOOLS, schoolById, STATE_NAME, stateLabel, type Player, type School } from '@/data';
import { useStore } from '@/lib/store';
import { SchoolShield } from '@/components/school-shield';
import { usePalette } from '@/lib/theme';

const POS_GROUPS: Record<string, string[]> = { OL: ['OT', 'OG', 'C'], DL: ['EDGE', 'DT', 'DE'], DB: ['CB', 'S'] };

export default function SearchScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'schools' | 'athletes'>('schools');
  const [q, setQ] = useState('');
  const [stateF, setStateF] = useState('All');
  const [posF, setPosF] = useState('All');
  const [kindF, setKindF] = useState<'All' | 'Public' | 'Private' | 'Ranked nationally'>('All');
  const states = useMemo(() => {
    const count: Record<string, number> = {};
    SCHOOLS.forEach((s) => (count[s.state] = (count[s.state] ?? 0) + 1));
    return ['All', ...Object.keys(count).sort((x, y) => count[y] - count[x] || x.localeCompare(y))];
  }, []);
  const query = q.trim().toLowerCase();
  const router = useRouter();
  const { recent, update } = useStore();
  const recentSchools = recent.map(findSchool).filter((s): s is School => !!s);

  const schools = SCHOOLS.filter((s) => {
    if (stateF !== 'All' && s.state !== stateF) return false;
    if (kindF === 'Public' || kindF === 'Private' ? s.kind !== kindF : kindF !== 'All' && !s.ranks?.some((r) => r.scope === 'National')) return false;
    const hay = `${s.name} ${s.mascot} ${s.city} ${s.state} ${STATE_NAME[s.state] ?? ''}`.toLowerCase();
    return !query || hay.includes(query);
  });
  const athletes = PLAYERS.filter((pl) => {
    if (posF !== 'All') {
      if (/^\d{4}$/.test(posF)) {
        if (pl.year !== posF) return false;
      } else if (pl.pos !== posF && !(POS_GROUPS[posF] ?? []).includes(pl.pos)) return false;
    }
    const hay = `${pl.name} ${pl.pos} ${schoolById(pl.school).name}`.toLowerCase();
    return !query || hay.includes(query);
  });

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <TabHeader title="Explore" />
      <Segmented
        items={[
          ['schools', 'Schools'],
          ['athletes', 'Athletes'],
        ]}
        value={mode}
        onChange={(m) => {
          setMode(m);
          setQ('');
        }}
      />
      <View style={[styles.search, { backgroundColor: p.card, borderColor: p.line }]}>
        <Icon name="magnifyingglass" size={18} color={p.mute} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={mode === 'schools' ? 'Search schools, cities or states' : 'Search athletes by name, school or position'}
          placeholderTextColor={p.mute}
          style={{ flex: 1, color: p.ink, fontSize: 16, minHeight: 48 }}
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 10 }} keyboardShouldPersistTaps="handled">
          {(mode === 'schools' ? states : ['All', 'QB', 'RB', 'WR', 'OL', 'DL', 'LB', 'DB', '2027', '2028']).map((k) => (
            <Chip
              key={k}
              small
              label={mode === 'schools' && k !== 'All' ? stateLabel(k) : k}
              on={(mode === 'schools' ? stateF : posF) === k}
              onPress={() => (mode === 'schools' ? setStateF(k) : setPosF(k))}
            />
          ))}
        </ScrollView>
      </View>
      <FlatList<School | Player>
        data={mode === 'schools' ? schools : athletes}
        keyExtractor={(x) => x.id}
        renderItem={({ item }) => ('mascot' in item ? <SchoolRow school={item} animate={false} /> : <PlayerRow player={item} />)}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        windowSize={7}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
        ListHeaderComponent={
          mode === 'schools' ? (
            <View>
              {!query && recentSchools.length ? (
                <View style={{ paddingBottom: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 6 }}>
                    <Text style={{ color: p.mute, fontSize: 12.5, fontWeight: '800' }}>RECENTLY VIEWED</Text>
                    <Text onPress={() => update({ recent: [] })} style={{ color: p.mute, fontSize: 12.5, fontWeight: '700' }}>
                      Clear
                    </Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
                    {recentSchools.map((s) => (
                      <PressableScale key={s.id} onPress={() => router.push(`/school/${s.id}`)} style={{ width: 72, alignItems: 'center', gap: 4 }} accessibilityLabel={s.name}>
                        <SchoolShield school={s} size={40} animate={false} />
                        <Text style={{ color: p.ink, fontSize: 11, fontWeight: '700', textAlign: 'center' }} numberOfLines={1}>
                          {s.name}
                        </Text>
                      </PressableScale>
                    ))}
                  </ScrollView>
                </View>
              ) : null}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 8 }}>
                {(['All', 'Public', 'Private', 'Ranked nationally'] as const).map((k) => (
                  <Chip key={k} small label={k} on={kindF === k} onPress={() => setKindF(k)} />
                ))}
              </ScrollView>
              <Text style={{ color: p.mute, fontSize: 12.5, fontWeight: '700', paddingHorizontal: 16, paddingBottom: 4 }}>
                {schools.length} {schools.length === 1 ? 'school' : 'schools'}
              </Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <Text style={{ color: p.mute, textAlign: 'center', marginTop: 30, fontSize: 15 }}>
            {mode === 'schools' ? 'No ranked schools match. More states are coming.' : 'No athletes match that search.'}
          </Text>
        }
        ListFooterComponent={
          <Note>
            {mode === 'schools'
              ? 'Ranked public and private programs from the 2026 High School On SI state and national rankings. Mesquite Flats is made up to show an empty school page.'
              : "Athletes are made-up sample profiles. In the full app, players claim their own profile with a parent's OK."}
          </Note>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, marginHorizontal: 16, marginTop: 10, borderCurve: 'continuous' },
});
