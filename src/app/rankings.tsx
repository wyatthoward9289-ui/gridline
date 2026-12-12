import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { SectionList, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolRow } from '@/components/rows';
import { Chip, Hud, Note } from '@/components/ui';
import { SCHOOLS, STATE_NAME, stateLabel, type School } from '@/data';
import { RANK_SOURCES, rankPublisher, rankSource, stateRankings } from '@/data/schools-ranked';
import { BRAND, FONT, usePalette } from '@/lib/theme';

type Mode = 'national' | 'state';
type Row = { school: School; rank?: number; meta?: string };
type Section = { title: string; sub: string; sourceKey: string; data: Row[] };

const rankIn = (s: School, key: string) => s.ranks?.find((r) => r.key === key);

// States that have at least one ranked team, most teams first.
const RANKED_STATES = (() => {
  const count = new Map<string, number>();
  for (const s of SCHOOLS) if (s.ranks?.length && !s.sample) count.set(s.state, (count.get(s.state) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([st]) => st);
})();

// The key of a state's own list (Mountain West states share one regional list).
const MW = ['UT', 'ID', 'WY', 'MT', 'SD', 'ND'];
const stateListKey = (st: string) => (RANK_SOURCES.some((s) => s.key === st) ? st : MW.includes(st) ? 'MW' : undefined);

function nationalSections(list: 'H300' | 'US', showAll: boolean): Section[] {
  const rows = stateRankings(SCHOOLS, list);
  const src = rankSource(list);
  const top = list === 'H300' && !showAll ? rows.slice(0, 100) : rows;
  return [
    {
      title: list === 'H300' ? (showAll ? 'National Top 300' : 'National Top 100') : 'National Power 25',
      sub: `${src.label} · ${src.date}`,
      sourceKey: list,
      data: top.map((s) => {
        const r = rankIn(s, list)!;
        return { school: s, rank: r.rank, meta: r.record ? `${r.record}` : undefined };
      }),
    },
  ];
}

function stateSections(st: string): Section[] {
  const out: Section[] = [];
  const key = stateListKey(st);
  const listed = new Set<string>();
  if (key) {
    const rows = stateRankings(SCHOOLS, key).filter((s) => key !== 'MW' || s.state === st);
    const src = rankSource(key);
    rows.forEach((s) => listed.add(s.id));
    const by = key === 'TN' || key === 'NC';
    out.push({
      title: by ? `${STATE_NAME[st] ?? st} teams in the national HSFA 300` : key === 'MW' ? `Mountain West Top 25 (${st} teams)` : `${STATE_NAME[st] ?? st} Top 25`,
      sub: `${src.label} · ${src.date}`,
      sourceKey: key,
      data: rows.map((s) => {
        const r = rankIn(s, key)!;
        const nat = rankIn(s, 'H300');
        return { school: s, rank: r.rank, meta: [r.record, nat ? `No. ${nat.rank} nationally` : ''].filter(Boolean).join(' · ') || undefined };
      }),
    });
  }
  const more = stateRankings(SCHOOLS, 'H300').filter((s) => s.state === st && !listed.has(s.id));
  if (more.length) {
    out.push({
      title: key ? `More ${st} teams in the national HSFA 300` : `${STATE_NAME[st] ?? st} teams in the national HSFA 300`,
      sub: `Ordered by national rank · ${rankSource('H300').date}`,
      sourceKey: 'H300',
      data: more.map((s) => {
        const r = rankIn(s, 'H300')!;
        return { school: s, meta: [`No. ${r.rank} nationally`, r.record].filter(Boolean).join(' · ') };
      }),
    });
  }
  return out;
}

export default function RankingsScreen() {
  const { list: raw } = useLocalSearchParams<{ list?: string }>();
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const startState = raw && raw !== 'US' && raw !== 'H300' ? (raw === 'MW' ? 'UT' : raw) : undefined;
  const [mode, setMode] = useState<Mode>(startState ? 'state' : 'national');
  const [natList, setNatList] = useState<'H300' | 'US'>(raw === 'US' ? 'US' : 'H300');
  const [showAll, setShowAll] = useState(false);
  const [st, setSt] = useState(startState && RANKED_STATES.includes(startState) ? startState : 'TX');
  const [kind, setKind] = useState<'All' | 'Public' | 'Private'>('All');

  const sections = useMemo(() => {
    const base = mode === 'national' ? nationalSections(natList, showAll) : stateSections(st);
    return base.map((s) => ({ ...s, data: kind === 'All' ? s.data : s.data.filter((r) => r.school.kind === kind) }));
  }, [mode, natList, showAll, st, kind]);
  const total = sections.reduce((n, s) => n + s.data.length, 0);
  const sources = [...new Set(sections.map((s) => s.sourceKey))].map(rankSource);

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <Stack.Screen options={{ title: mode === 'national' ? 'National rankings' : `${STATE_NAME[st] ?? st} rankings` }} />
      <View style={{ paddingTop: 12, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16 }}>
          <Chip label="National" on={mode === 'national'} onPress={() => setMode('national')} />
          <Chip label="By state" on={mode === 'state'} onPress={() => setMode('state')} />
        </View>
        {mode === 'national' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
            <Chip small label="Top 100 · HSFA" on={natList === 'H300' && !showAll} onPress={() => (setNatList('H300'), setShowAll(false))} />
            <Chip small label="Top 300 · HSFA" on={natList === 'H300' && showAll} onPress={() => (setNatList('H300'), setShowAll(true))} />
            <Chip small label="Power 25 · SI" on={natList === 'US'} onPress={() => setNatList('US')} />
          </ScrollView>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
            {RANKED_STATES.map((s) => (
              <Chip key={s} small label={stateLabel(s)} on={st === s} onPress={() => setSt(s)} />
            ))}
          </ScrollView>
        )}
        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 6, alignItems: 'center' }}>
          {(['All', 'Public', 'Private'] as const).map((k) => (
            <Chip key={k} small label={k} on={kind === k} onPress={() => setKind(k)} />
          ))}
          <Text style={{ marginLeft: 'auto', color: p.mute, fontFamily: FONT.mono, fontSize: 11 }}>{total} TEAMS</Text>
        </View>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(r) => r.school.id}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6, gap: 2 }}>
            <Hud color={BRAND.orange}>{section.sub.toUpperCase()}</Hud>
            <Text style={{ color: p.ink, fontSize: 20, fontWeight: '900' }}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => <SchoolRow school={item.school} rank={item.rank} meta={item.meta} animate={false} />}
        contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}
        ListEmptyComponent={<Note>No ranked teams match this filter.</Note>}
        ListFooterComponent={
          <Note>
            How these rankings work: Gridline doesn&apos;t make its own picks. Every number comes from a published poll, shown with its date.{' '}
            {sources.map((src, i) => (
              <Text key={src.key}>
                {i ? ' · ' : ''}
                <Text style={{ color: BRAND.blue, fontWeight: '700' }} onPress={() => WebBrowser.openBrowserAsync(src.url).catch(() => {})}>
                  {src.label}
                </Text>{' '}
                ({rankPublisher(src.key)}, {src.date})
              </Text>
            ))}
            . No outlet publishes a full Top 100 for every state, so state pages show the state&apos;s own Top 25 plus every other team from that state in the national HSFA 300.
          </Note>
        }
      />
    </View>
  );
}
