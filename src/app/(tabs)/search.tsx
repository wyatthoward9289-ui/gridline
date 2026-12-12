import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { PlayerRow, SchoolRow } from '@/components/rows';
import { Chip, Note, Segmented, TabHeader } from '@/components/ui';
import { PLAYERS, SCHOOLS, schoolById, STATE_NAME, stateLabel } from '@/data';
import { usePalette } from '@/lib/theme';

const POS_GROUPS: Record<string, string[]> = { OL: ['OT', 'OG', 'C'], DL: ['EDGE', 'DT', 'DE'], DB: ['CB', 'S'] };

export default function SearchScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'schools' | 'athletes'>('schools');
  const [q, setQ] = useState('');
  const [stateF, setStateF] = useState('All');
  const [posF, setPosF] = useState('All');
  const states = useMemo(() => ['All', ...Array.from(new Set(SCHOOLS.map((s) => s.state)))], []);
  const query = q.trim().toLowerCase();

  const schools = SCHOOLS.filter((s) => {
    if (stateF !== 'All' && s.state !== stateF) return false;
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
      <TabHeader title="Search" />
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
      <ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}>
        {mode === 'schools' ? schools.map((s) => <SchoolRow key={s.id} school={s} />) : athletes.map((pl) => <PlayerRow key={pl.id} player={pl} />)}
        {(mode === 'schools' ? schools : athletes).length === 0 ? (
          <Text style={{ color: p.mute, textAlign: 'center', marginTop: 30, fontSize: 15 }}>
            {mode === 'schools' ? 'No schools match. The full app will have every school in the country.' : 'No athletes match that search.'}
          </Text>
        ) : null}
        <Note>
          {mode === 'schools'
            ? 'Real schools with facts from public sources. Mesquite Flats is made up to show what a school with no video game alumni looks like.'
            : "Athletes are made-up sample profiles. In the full app, players claim their own profile with a parent's OK."}
        </Note>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, marginHorizontal: 16, marginTop: 10, borderCurve: 'continuous' },
});
