import * as WebBrowser from 'expo-web-browser';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, Text, TextInput, View } from 'react-native';

import { Avatar, Card, Chip, CollegeBadge, Note, Segmented, Stars } from '@/components/ui';
import { POS_GROUPS, posLabel, Recruit, RECRUITS, RECRUITS_SOURCE, starsFor } from '@/data/recruits';
import { useStore } from '@/lib/store';
import { BRAND, usePalette, useShadow } from '@/lib/theme';

type Scope = 'national' | 'state';
// Initials badge colored by position group (ESPN publishes no recruit photos).
const POS_COLOR: Record<string, string> = Object.fromEntries(
  POS_GROUPS.slice(1).flatMap(([, list], i) => list.map((ps) => [ps, ['#2f6bff', '#ff5a26', '#12b76a', '#7a5af8', '#0b1b4d', '#e31b54', '#f79009', '#0e9384', '#6172f3', '#667085'][i]])),
);
const STATES = [...new Set(RECRUITS.map((r) => r.st))].sort();

const RecruitRow = ({ r, n }: { r: Recruit; n: number }) => {
  const p = usePalette();
  const shadow = useShadow();
  const stars = starsFor(r.grade);
  return (
    <View style={[{ marginHorizontal: 16, marginBottom: 8, backgroundColor: p.card, borderRadius: 20, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, boxShadow: shadow }]}>
      <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: n <= 10 ? BRAND.orange : p.card2, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: n <= 10 ? '#fff' : p.ink, fontWeight: '900', fontSize: n > 99 ? 13 : 15, fontVariant: ['tabular-nums'] }}>{n}</Text>
      </View>
      <Avatar name={r.name} size={42} color={POS_COLOR[r.pos] ?? BRAND.navy} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15.5 }} numberOfLines={1}>
          {r.name}
        </Text>
        <Text style={{ color: p.mute, fontSize: 12.5 }} numberOfLines={1}>
          {posLabel(r.pos)} · {r.hs.replace(/ High School$/, ' HS')} · {r.city}, {r.st}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Stars n={stars} />
          <Text style={{ color: p.mute, fontSize: 11.5, fontWeight: '700' }}>
            {r.grade} · #{r.posRank} {r.pos}
          </Text>
        </View>
      </View>
      <View style={{ alignItems: 'center', width: 64, gap: 3 }}>
        {r.college ? (
          <>
            <CollegeBadge college={r.college} size={34} />
            <Text style={{ color: r.status === 'Signed' ? '#12b76a' : BRAND.blue, fontSize: 10, fontWeight: '800' }} numberOfLines={1}>
              {r.status === 'Signed' ? 'SIGNED' : 'COMMITTED'}
            </Text>
          </>
        ) : (
          <Text style={{ color: p.mute, fontSize: 11, fontWeight: '800', textAlign: 'center' }}>UNCOMMITTED</Text>
        )}
      </View>
    </View>
  );
};

export default function RecruitsScreen() {
  const p = usePalette();
  const params = useLocalSearchParams<{ st?: string }>();
  const { homeState } = useStore();
  const [scope, setScope] = useState<Scope>(params.st ? 'state' : 'national');
  const [st, setSt] = useState(params.st ?? (STATES.includes(homeState) ? homeState : 'TX'));
  const [pos, setPos] = useState('All');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const group = POS_GROUPS.find(([k]) => k === pos)?.[1] ?? [];
    let list = scope === 'national' ? RECRUITS.filter((r) => r.rank > 0 && r.rank <= 100 + (pos === 'All' ? 0 : 200)).sort((a, b) => a.rank - b.rank) : RECRUITS.filter((r) => r.st === st).sort((a, b) => a.stateRank - b.stateRank);
    if (group.length) list = list.filter((r) => group.includes(r.pos));
    if (scope === 'national') list = list.slice(0, 100);
    const needle = q.trim().toLowerCase();
    if (needle) list = list.filter((r) => `${r.name} ${r.hs} ${r.city} ${r.college}`.toLowerCase().includes(needle));
    return list;
  }, [scope, st, pos, q]);

  const header = (
    <View style={{ gap: 12, paddingTop: 12, paddingBottom: 6 }}>
      <View style={{ paddingHorizontal: 16, gap: 4 }}>
        <Text style={{ color: BRAND.orange, fontWeight: '900', fontSize: 11, letterSpacing: 1.2 }}>CLASS OF 2027 · REAL RANKINGS</Text>
        <Text style={{ color: p.ink, fontWeight: '900', fontSize: 26, letterSpacing: -0.5 }}>{scope === 'national' ? 'National top 100' : `Top 100 in ${st}`}</Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <Segmented<Scope> items={[['national', 'National'], ['state', 'By state']]} value={scope} onChange={setScope} />
      </View>
      {scope === 'state' && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
          {STATES.map((s) => (
            <Chip key={s} label={s} small on={s === st} onPress={() => setSt(s)} />
          ))}
        </ScrollView>
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {POS_GROUPS.map(([k]) => (
          <Chip key={k} label={k} on={k === pos} onPress={() => setPos(k)} />
        ))}
      </ScrollView>
      <View style={{ marginHorizontal: 16, backgroundColor: p.card2, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 }}>
        <TextInput value={q} onChangeText={setQ} placeholder="Search name, school or college" placeholderTextColor={p.mute} style={{ color: p.ink, fontSize: 15 }} accessibilityLabel="Search recruits" />
      </View>
      <Text style={{ color: p.mute, fontSize: 12, paddingHorizontal: 16 }}>
        {rows.length} players{pos !== 'All' ? ` · ${pos}` : ''}
        {scope === 'national' && pos !== 'All' ? ' · ranked by national rank among top 300' : ''}
      </Text>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: p.bg }}
      data={rows}
      keyExtractor={(r) => `${r.name}-${r.hs}`}
      ListHeaderComponent={header}
      renderItem={({ item, index }) => <RecruitRow r={item} n={scope === 'national' && pos === 'All' && !q ? item.rank : scope === 'state' && pos === 'All' && !q ? item.stateRank : index + 1} />}
      initialNumToRender={14}
      ListEmptyComponent={<Card style={{ marginHorizontal: 16 }}><Text style={{ color: p.mute }}>No players match.</Text></Card>}
      ListFooterComponent={
        <View style={{ paddingVertical: 16 }}>
          <Note>
            Source: {RECRUITS_SOURCE.label}, {RECRUITS_SOURCE.date}. Stars come from ESPN&apos;s grade. Commitments change often.{' '}
            <Text onPress={() => WebBrowser.openBrowserAsync(RECRUITS_SOURCE.url)} style={{ color: BRAND.blue, fontWeight: '800' }}>
              View on ESPN
            </Text>
          </Note>
        </View>
      }
    />
  );
}
