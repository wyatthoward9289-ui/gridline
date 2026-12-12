import * as WebBrowser from 'expo-web-browser';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RankRow } from '@/components/rows';
import { Chips, Display, Hairline, Kicker, Press } from '@/components/ui';
import { db, listName, rankingList, source, STATE_NAME } from '@/data';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

const KEYS = db.sources.map((s) => s.key);

export default function Rankings() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ list?: string }>();
  const { homeState } = useStore();
  const [key, setKey] = useState<string>(params.list && KEYS.includes(params.list) ? params.list : KEYS.includes(homeState) ? homeState : 'H300');
  useEffect(() => {
    if (params.list && KEYS.includes(params.list)) setKey(params.list);
  }, [params.list]);
  const [filter, setFilter] = useState<'All' | 'Public' | 'Private'>('All');
  const src = source(key);
  const rows = useMemo(() => rankingList(key).filter((r) => filter === 'All' || r.school.kind === filter), [key, filter]);
  const ordered = useMemo(() => {
    // Home state first, then the national lists, then the rest alphabetically.
    const rest = KEYS.filter((k) => k !== 'H300' && k !== 'US' && k !== homeState).sort((a, b) => listName(a).localeCompare(listName(b)));
    return [...(KEYS.includes(homeState) ? [homeState] : []), 'H300', 'US', ...rest];
  }, [homeState]);

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      data={rows}
      keyExtractor={(r) => r.school.id}
      initialNumToRender={14}
      windowSize={9}
      ItemSeparatorComponent={() => <Hairline inset={88} />}
      ListHeaderComponent={
        <View style={{ paddingTop: insets.top + 10, backgroundColor: C.bg }}>
          <View style={{ paddingHorizontal: 20 }}>
            <Kicker>2026 season · final weeks</Kicker>
            <Display size={46} style={{ marginTop: 6 }}>Rankings</Display>
          </View>
          <Chips items={ordered} value={key} onChange={setKey} label={(k) => (STATE_NAME[k] && k !== 'MW' ? STATE_NAME[k] : listName(k))} style={{ paddingVertical: 14 }} />
          <View style={st.meta}>
            <View style={{ flex: 1 }}>
              <Text style={st.listTitle}>{src?.label}</Text>
              <Press onPress={() => src && WebBrowser.openBrowserAsync(src.url)} haptic={false}>
                <Text style={st.src}>Published {src?.date} · View source</Text>
              </Press>
            </View>
          </View>
          <Chips items={['All', 'Public', 'Private'] as const} value={filter} onChange={setFilter} style={{ paddingBottom: 10 }} />
        </View>
      }
      renderItem={({ item }) => <RankRow s={item.school} rank={item.rank} record={item.record} />}
      ListEmptyComponent={<Text style={st.none}>No {filter.toLowerCase()} schools in this list.</Text>}
    />
  );
}

const st = StyleSheet.create({
  meta: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 12, gap: 12, alignItems: 'center' },
  listTitle: { color: C.text, fontSize: 15, fontWeight: '700' },
  src: { color: C.gold, fontSize: 13, marginTop: 3, fontWeight: '600' },
  none: { color: C.sub, textAlign: 'center', marginTop: 40, fontSize: 15 },
});
