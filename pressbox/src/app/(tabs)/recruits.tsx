import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { openCollege, RecruitRow } from '@/components/rows';
import { Chips, CollegeLogo, Display, Hairline, Icon, Kicker, Press } from '@/components/ui';
import { commitsTo, db, POS_GROUPS, RECRUITS, starsFor, STATE_NAME } from '@/data';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';

const VIEWS = ['National', 'By state', 'Colleges'] as const;
type View_ = (typeof VIEWS)[number];
const STATES = Array.from(new Set(RECRUITS.map((r) => r.st))).sort((a, b) => (STATE_NAME[a] ?? a).localeCompare(STATE_NAME[b] ?? b));
const COLLEGE_COUNTS = Object.entries(
  RECRUITS.filter((r) => r.rank <= 300 && r.college).reduce<Record<string, number>>((m, r) => ((m[r.college] = (m[r.college] ?? 0) + 1), m), {}),
).sort((a, b) => b[1] - a[1]);

export default function Recruits() {
  const insets = useSafeAreaInsets();
  const { homeState } = useStore();
  const [view, setView] = useState<View_>('National');
  const [pos, setPos] = useState('All');
  const [st, setSt] = useState(STATES.includes(homeState) ? homeState : 'TX');
  const [status, setStatus] = useState<'All' | 'Uncommitted' | '5 stars'>('All');

  const list = useMemo(() => {
    const group = POS_GROUPS.find(([g]) => g === pos)?.[1] ?? [];
    let l = view === 'National' ? RECRUITS.filter((r) => r.rank <= 300) : RECRUITS.filter((r) => r.st === st).sort((a, b) => a.stateRank - b.stateRank);
    if (group.length) l = l.filter((r) => group.includes(r.pos));
    if (status === 'Uncommitted') l = l.filter((r) => !r.college);
    if (status === '5 stars') l = l.filter((r) => starsFor(r.grade) === 5);
    return l;
  }, [view, pos, st, status]);

  const header = (
    <View style={{ paddingTop: insets.top + 10 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <Kicker>ESPN rankings · updated {db.recruitsSource.date}</Kicker>
        <Display size={46} style={{ marginTop: 6 }}>Class of 2027</Display>
      </View>
      <View style={s.seg}>
        {VIEWS.map((v) => (
          <Press key={v} onPress={() => setView(v)} style={[s.segBtn, view === v && s.segOn]}>
            <Text style={[s.segText, view === v && { color: C.bg }]}>{v}</Text>
          </Press>
        ))}
      </View>
      {view !== 'Colleges' ? (
        <>
          {view === 'By state' ? <Chips items={STATES} value={st} onChange={setSt} label={(x) => STATE_NAME[x] ?? x} style={{ paddingBottom: 10 }} /> : null}
          <Chips items={POS_GROUPS.map(([g]) => g)} value={pos} onChange={setPos} style={{ paddingBottom: 10 }} />
          <Chips items={['All', 'Uncommitted', '5 stars'] as const} value={status} onChange={setStatus} style={{ paddingBottom: 8 }} />
          <Text style={s.count}>{list.length} players{view === 'By state' ? ` from ${STATE_NAME[st] ?? st}` : ''}</Text>
        </>
      ) : (
        <View style={{ paddingHorizontal: 20, paddingBottom: 6 }}>
          <Text style={s.note}>ESPN class rankings as of {db.classSource.date}, then every school with players in the national top 300.</Text>
        </View>
      )}
    </View>
  );

  if (view === 'Colleges') {
    return (
      <FlatList
        style={{ flex: 1, backgroundColor: C.bg }}
        contentContainerStyle={{ paddingBottom: 140 }}
        data={db.classRankings.map((c, i) => ({ name: typeof c === 'string' ? (c as unknown as string) : c.school, rank: i + 1 }))}
        keyExtractor={(c) => c.name}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <Hairline inset={78} />}
        renderItem={({ item }) => {
          const n = commitsTo(item.name).filter((r) => r.rank <= 300).length;
          const all = commitsTo(item.name).length;
          return (
            <Press onPress={() => openCollege(item.name)} style={s.cRow}>
              <Text style={s.cRank}>{item.rank}</Text>
              <CollegeLogo name={item.name} size={40} />
              <View style={{ flex: 1 }}>
                <Text style={s.cName}>{item.name}</Text>
                <Text style={s.cMeta}>{all} signees and commits in Pressbox · {n} in the top 300</Text>
              </View>
              <Icon name="chevron.right" size={12} color={C.faint} />
            </Press>
          );
        }}
        ListFooterComponent={
          <View style={{ paddingHorizontal: 20, paddingTop: 24 }}>
            <Kicker>Most top-300 signees</Kicker>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
              {COLLEGE_COUNTS.slice(0, 24).map(([c, n]) => (
                <Press key={c} onPress={() => openCollege(c)} style={s.tile}>
                  <CollegeLogo name={c} size={34} />
                  <Text style={s.tileN}>{n}</Text>
                </Press>
              ))}
            </View>
            <Press onPress={() => WebBrowser.openBrowserAsync(db.classSource.url)} haptic={false}>
              <Text style={s.src}>Source: {db.classSource.label}</Text>
            </Press>
          </View>
        }
      />
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingBottom: 140 }}
      data={list}
      keyExtractor={(r) => r.id}
      initialNumToRender={14}
      windowSize={9}
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <Hairline inset={66} />}
      renderItem={({ item }) => <RecruitRow r={item} index={view === 'By state' ? item.stateRank : undefined} />}
      ListEmptyComponent={<Text style={s.none}>No players match these filters.</Text>}
      ListFooterComponent={
        <Press onPress={() => router.push('/calendar')} style={s.calLink}>
          <Icon name="calendar" size={16} color={C.gold} />
          <Text style={{ color: C.text, fontWeight: '700', flex: 1 }}>Recruiting calendar, camps and all-star games</Text>
          <Icon name="chevron.right" size={12} color={C.faint} />
        </Press>
      }
    />
  );
}

const s = StyleSheet.create({
  seg: { flexDirection: 'row', marginHorizontal: 20, marginTop: 16, marginBottom: 14, backgroundColor: C.surface, borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.text },
  segText: { color: C.sub, fontWeight: '800', fontSize: 13.5 },
  count: { color: C.faint, fontSize: 12.5, paddingHorizontal: 20, paddingTop: 6, paddingBottom: 4, fontWeight: '600' },
  note: { color: C.sub, fontSize: 13.5, lineHeight: 19 },
  cRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 12 },
  cRank: { color: C.text, fontFamily: F.display, fontSize: 20.8, width: 30, textAlign: 'center' },
  cName: { color: C.text, fontSize: 16.5, fontWeight: '700' },
  cMeta: { color: C.sub, fontSize: 12.5, marginTop: 2 },
  tile: { width: 72, height: 72, borderRadius: 16, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', gap: 4 },
  tileN: { color: C.text, fontFamily: F.displayBold, fontSize: 12.8 },
  src: { color: C.gold, fontSize: 13, marginTop: 18, fontWeight: '600' },
  none: { color: C.sub, textAlign: 'center', marginTop: 40, fontSize: 15 },
  calLink: { flexDirection: 'row', alignItems: 'center', gap: 12, margin: 16, marginTop: 24, padding: 16, borderRadius: 16, backgroundColor: C.surface },
});
