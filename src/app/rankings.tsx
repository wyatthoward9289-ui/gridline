import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolRow } from '@/components/rows';
import { Chip, Note } from '@/components/ui';
import { SCHOOLS, stateLabel } from '@/data';
import { RANK_SOURCES, rankSource, stateRankings } from '@/data/schools-ranked';
import { BRAND, usePalette } from '@/lib/theme';

export default function RankingsScreen() {
  const { list: raw } = useLocalSearchParams<{ list?: string }>();
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const [list, setList] = useState(RANK_SOURCES.some((s) => s.key === raw) ? raw! : 'US');
  const [kind, setKind] = useState<'All' | 'Public' | 'Private'>('All');
  const src = rankSource(list);
  const rows = useMemo(() => stateRankings(SCHOOLS, list), [list]);
  const shown = kind === 'All' ? rows : rows.filter((s) => s.kind === kind);

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <Stack.Screen options={{ title: list === 'US' ? 'National Top 25' : `${stateLabel(list)} Top 25` }} />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingTop: 12 }}>
          {RANK_SOURCES.map((s) => (
            <Chip key={s.key} small label={s.key === 'US' ? '🇺🇸 National' : stateLabel(s.key)} on={list === s.key} onPress={() => setList(s.key)} />
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 }}>
          {(['All', 'Public', 'Private'] as const).map((k) => (
            <Chip key={k} small label={k} on={kind === k} onPress={() => setKind(k)} />
          ))}
        </View>
      </View>
      <FlatList
        data={shown}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => <SchoolRow school={item} rank={item.ranks?.find((r) => r.key === list)?.rank} animate={false} />}
        contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}
        ListFooterComponent={
          <Note>
            Rankings from{' '}
            <Text style={{ color: BRAND.blue, fontWeight: '700' }} onPress={() => WebBrowser.openBrowserAsync(src.url).catch(() => {})}>
              {src.label}
            </Text>
            , {src.date}. Gridline shows them for reference and doesn&apos;t make its own picks.
          </Note>
        }
      />
    </View>
  );
}
