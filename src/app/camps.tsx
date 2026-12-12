import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { SectionList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip, Hud, Note, Pill, PressableScale } from '@/components/ui';
import { STATE_NAME } from '@/data';
import { ALL_STAR, CAMPS, daysUntil, fmtShort, todayIso, type Camp } from '@/data/recruiting-info';
import { useStore } from '@/lib/store';
import { BRAND, FONT, usePalette } from '@/lib/theme';

const ORGS = ['All', 'UA Next', 'Offense-Defense', 'Gridiron Football', 'All-star games'] as const;
type Org = (typeof ORGS)[number];

const where = (c: Camp) => [c.venue, [c.city, c.state].filter(Boolean).join(', ')].filter(Boolean).join(' · ') || 'Location to be announced';

const CampRow = ({ c }: { c: Camp }) => {
  const p = usePalette();
  const d = daysUntil(c.date);
  const month = new Date(`${c.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const day = c.date.slice(8).replace(/^0/, '');
  return (
    <PressableScale onPress={() => WebBrowser.openBrowserAsync(c.url).catch(() => {})} style={[styles.row, { borderBottomColor: p.line }]} accessibilityLabel={`${c.name}, ${where(c)}, ${fmtShort(c.date)}`}>
      <View style={[styles.date, { backgroundColor: p.card2 }]}>
        <Text style={{ color: BRAND.orange, fontFamily: FONT.mono, fontSize: 10, letterSpacing: 1 }}>{month}</Text>
        <Text style={{ color: p.ink, fontSize: 20, fontWeight: '900', fontVariant: ['tabular-nums'] }}>{day}</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }} numberOfLines={1}>
            {c.org === 'All-star game' ? c.name : `${c.org} ${c.name}`}
          </Text>
          {c.status === 'Proposed' ? <Pill label="PROPOSED" color={p.mute} /> : null}
        </View>
        <Text style={{ color: p.mute, fontSize: 13 }} numberOfLines={2}>
          {where(c)}
        </Text>
        <Text style={{ color: p.mute, fontSize: 11.5, fontFamily: FONT.mono }}>
          {c.end ? `${fmtShort(c.date)} - ${fmtShort(c.end)}` : fmtShort(c.date)} · {d > 0 ? `IN ${d} DAYS` : d === 0 ? 'TODAY' : 'DONE'}
        </Text>
      </View>
    </PressableScale>
  );
};

export default function CampsScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { homeState } = useStore();
  const [org, setOrg] = useState<Org>('All');
  const [near, setNear] = useState(false);
  const today = todayIso();

  const sections = useMemo(() => {
    const pool = org === 'All-star games' ? ALL_STAR : org === 'All' ? [...ALL_STAR, ...CAMPS] : CAMPS.filter((c) => c.org === org);
    const list = pool.filter((c) => (c.end ?? c.date) >= today && (!near || c.state === homeState)).sort((a, b) => a.date.localeCompare(b.date));
    const by = new Map<string, Camp[]>();
    for (const c of list) {
      const m = new Date(`${c.date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      by.set(m, [...(by.get(m) ?? []), c]);
    }
    return [...by.entries()].map(([title, data]) => ({ title, data }));
  }, [org, near, homeState, today]);

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={{ paddingTop: 12, gap: 8 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
          {ORGS.map((o) => (
            <Chip key={o} small label={o} on={org === o} onPress={() => setOrg(o)} />
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 4 }}>
          <Chip small label={`Only in ${STATE_NAME[homeState] ?? homeState}`} on={near} onPress={() => setNear(!near)} />
        </View>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(c, i) => `${c.date}-${c.city}-${c.org}-${i}`}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 }}>
            <Hud color={BRAND.orange}>{section.title}</Hud>
          </View>
        )}
        renderItem={({ item }) => <CampRow c={item} />}
        ListEmptyComponent={<Note>No announced camps match. Try All, or turn off the state filter.</Note>}
        contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}
        ListFooterComponent={
          <Note>
            Dates and places come straight from each organizer&apos;s own schedule. Tap any camp to open it and register there. Organizers say dates can change, and camps marked Proposed aren&apos;t locked in yet. College-hosted camps usually post their summer dates in the spring, so check back.
          </Note>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  date: { width: 52, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderCurve: 'continuous' },
});
