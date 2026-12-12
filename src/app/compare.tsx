import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolShield } from '@/components/school-shield';
import { Button, Card, Display, Note, PressableScale, SectionTitle } from '@/components/ui';
import { findSchool, SCHOOLS, STATE_NAME, stateLabel, type School } from '@/data';
import { BRAND, usePalette } from '@/lib/theme';

const rankOf = (s: School, scope: 'National' | 'State' | 'Regional') => s.ranks?.find((r) => r.scope === scope)?.rank;

const Picker = ({ onPick, not }: { onPick: (id: string) => void; not?: string }) => {
  const p = usePalette();
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const list = SCHOOLS.filter((s) => !s.sample && s.id !== not && (!query || `${s.name} ${s.mascot} ${s.city} ${s.state} ${STATE_NAME[s.state] ?? ''}`.toLowerCase().includes(query)));
  return (
    <View style={{ flex: 1 }}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search a school to compare"
        placeholderTextColor={p.mute}
        autoCorrect={false}
        style={[styles.input, { color: p.ink, backgroundColor: p.card, borderColor: p.line }]}
      />
      <FlatList
        data={list}
        keyExtractor={(s) => s.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <PressableScale onPress={() => onPick(item.id)} style={[styles.pickRow, { borderBottomColor: p.line }]}>
            <SchoolShield school={item} size={34} animate={false} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: p.ink, fontWeight: '800' }}>{item.name}</Text>
              <Text style={{ color: p.mute, fontSize: 12.5 }}>
                {item.city}, {stateLabel(item.state)}
              </Text>
            </View>
          </PressableScale>
        )}
      />
    </View>
  );
};

export default function CompareScreen() {
  const params = useLocalSearchParams<{ a?: string; b?: string }>();
  const router = useRouter();
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const a = findSchool(params.a ?? '');
  const b = findSchool(params.b ?? '');

  if (!a || !b) {
    return (
      <View style={{ flex: 1, backgroundColor: p.bg, paddingBottom: insets.bottom }}>
        <Stack.Screen options={{ title: a ? `Compare ${a.name} with…` : 'Compare schools' }} />
        <Picker not={a?.id} onPick={(id) => router.setParams(a ? { b: id } : { a: id })} />
      </View>
    );
  }

  const rows: [string, (s: School) => string, ((s: School) => number | undefined)?, boolean?][] = [
    ['National rank', (s) => (rankOf(s, 'National') ? `#${rankOf(s, 'National')}` : '–'), (s) => rankOf(s, 'National'), true],
    ['State rank', (s) => (rankOf(s, 'State') ? `#${rankOf(s, 'State')} in ${s.state}` : rankOf(s, 'Regional') ? `#${rankOf(s, 'Regional')} Mtn West` : '–')],
    ['Type', (s) => s.kind ?? '–'],
    ['In Madden 27', (s) => (s.alumniPending && !s.gameAlumni.length ? 'Not checked' : String(s.gameAlumni.length)), (s) => (s.alumniPending && !s.gameAlumni.length ? undefined : s.gameAlumni.length)],
    ['Top Madden OVR', (s) => (s.gameAlumni.length ? String(Math.max(...s.gameAlumni.map((g) => g.ovr))) : '–'), (s) => (s.gameAlumni.length ? Math.max(...s.gameAlumni.map((g) => g.ovr)) : undefined)],
    ['Alumni listed', (s) => String(s.collegeAlumni.length), (s) => s.collegeAlumni.length],
  ];

  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}>
      <Stack.Screen options={{ title: 'Compare' }} />
      <View style={styles.heads}>
        {[a, b].map((s, i) => (
          <PressableScale key={s.id} onPress={() => router.push(`/school/${s.id}`)} style={{ flex: 1 }}>
            <Card style={{ alignItems: 'center', gap: 6 }}>
              <SchoolShield school={s} size={64} />
              <Display size={22} style={{ textAlign: 'center' }}>
                {s.name}
              </Display>
              <Text style={{ color: p.mute, fontSize: 12.5, textAlign: 'center' }}>
                {s.mascot ? `${s.mascot} · ` : ''}
                {s.city}, {stateLabel(s.state)}
              </Text>
              <Text onPress={() => router.setParams(i === 0 ? { a: b.id, b: '' } : { b: '' })} style={{ color: BRAND.blue, fontWeight: '700', padding: 4 }}>
                Change
              </Text>
            </Card>
          </PressableScale>
        ))}
      </View>
      <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
        {rows.map(([label, show, num, lowerWins], i) => {
          const na = num?.(a);
          const nb = num?.(b);
          const win = na == null || nb == null || na === nb ? 0 : (lowerWins ? na < nb : na > nb) ? 1 : 2;
          return (
            <View key={label} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
              <Text style={[styles.val, { color: win === 1 ? BRAND.green : p.ink }]}>{show(a)}</Text>
              <Text style={[styles.label, { color: p.mute }]}>{label}</Text>
              <Text style={[styles.val, { color: win === 2 ? BRAND.green : p.ink }]}>{show(b)}</Text>
            </View>
          );
        })}
      </Card>
      <SectionTitle>Notable alumni</SectionTitle>
      <View style={styles.heads}>
        {[a, b].map((s) => (
          <Card key={s.id} style={{ flex: 1, gap: 4 }}>
            {s.collegeAlumni.slice(0, 5).map((al) => (
              <Text key={al.name} style={{ color: p.ink, fontSize: 13.5 }} numberOfLines={1}>
                <Text style={{ fontWeight: '800' }}>{al.name}</Text> · {al.pos}
              </Text>
            ))}
            {s.collegeAlumni.length === 0 ? <Text style={{ color: p.mute, fontSize: 13 }}>None added yet</Text> : null}
          </Card>
        ))}
      </View>
      <Button label="Swap sides" kind="ghost" onPress={() => router.setParams({ a: b.id, b: a.id })} style={{ marginHorizontal: 16, marginTop: 16 }} />
      <Note>Green marks the better number. Rankings are from High School On SI (2026).</Note>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: { margin: 16, minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  heads: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  val: { flex: 1, textAlign: 'center', fontWeight: '900', fontSize: 15 },
  label: { width: 110, textAlign: 'center', fontSize: 12, fontWeight: '700' },
});
