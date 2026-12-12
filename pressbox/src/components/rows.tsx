import { router } from 'expo-router';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CollegeLogo, Icon, Press, SchoolLogo, Stars } from '@/components/ui';
import { posLabel, school as schoolById, starsFor, type Recruit, type School } from '@/data';
import { C, F, ink } from '@/lib/theme';

export const openSchool = (id: string) => router.push({ pathname: '/school/[id]', params: { id } });
export const openRecruit = (id: string) => router.push({ pathname: '/recruit/[id]', params: { id } });
export const openCollege = (name: string) => router.push({ pathname: '/college/[name]', params: { name } });

// Broadcast-style ranking row: big numeral, logo, name, record.
export const RankRow = memo(({ s, rank, record, move, right }: { s: School; rank?: number; record?: string; move?: number; right?: string }) => (
  <Press onPress={() => openSchool(s.id)} scaleTo={0.985} style={st.row}>
    {rank != null ? (
      <View style={st.rankBox}>
        <Text style={[st.rankNum, rank <= 3 && { color: C.gold }]}>{rank}</Text>
        {move ? <Text style={[st.move, { color: move > 0 ? C.win : C.live }]}>{move > 0 ? `▲${move}` : `▼${-move}`}</Text> : null}
      </View>
    ) : null}
    <View style={[st.bar, { backgroundColor: ink(s.colors) }]} />
    <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={44} />
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text style={st.name} numberOfLines={1}>{s.name}</Text>
      <Text style={st.meta} numberOfLines={1}>{s.mascot} · {s.city}, {s.state}</Text>
    </View>
    {record || right ? <Text style={st.record}>{right ?? record}</Text> : null}
    <Icon name="chevron.right" size={12} color={C.faint} />
  </Press>
));

export const RecruitRow = memo(({ r, showSchool = true, index }: { r: Recruit; showSchool?: boolean; index?: number }) => {
  const s = schoolById(r.school);
  return (
    <Press onPress={() => openRecruit(r.id)} scaleTo={0.985} style={st.row}>
      <View style={st.rankBox}>
        {index != null || (r.rank > 0 && r.rank <= 300) ? (
          <Text style={[st.rankNum, { fontSize: 24 }]}>{index ?? r.rank}</Text>
        ) : (
          <>
            <Text style={[st.rankNum, { fontSize: 20 }]}>{r.stateRank}</Text>
            <Text style={st.rankSub}>{r.st}</Text>
          </>
        )}
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={st.name} numberOfLines={1}>{r.name}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={st.pos}>{posLabel(r.pos)}</Text>
          <Stars n={starsFor(r.grade)} size={10} />
          {showSchool ? <Text style={st.meta} numberOfLines={1}>{s ? s.name : r.hs.replace(/ High School$/, '')}, {r.st}</Text> : null}
        </View>
      </View>
      {r.college ? (
        <View style={{ alignItems: 'center', gap: 3, width: 54 }}>
          <CollegeLogo name={r.college} size={32} />
          <Text style={[st.status, r.status === 'Signed' && { color: C.gold }]}>{r.status === 'Signed' ? 'SIGNED' : 'COMMIT'}</Text>
        </View>
      ) : (
        <View style={{ alignItems: 'center', width: 54 }}>
          <Text style={[st.status, { color: C.sub }]}>OPEN</Text>
        </View>
      )}
    </Press>
  );
});

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 11, minHeight: 66 },
  rankBox: { width: 34, alignItems: 'center' },
  rankNum: { color: C.text, fontFamily: F.display, fontSize: 28, lineHeight: 30 },
  move: { fontSize: 9.5, fontWeight: '800', marginTop: -1 },
  bar: { width: 3, height: 36, borderRadius: 2, marginRight: -4 },
  name: { color: C.text, fontSize: 16.5, fontWeight: '700', letterSpacing: -0.2, flexShrink: 1 },
  meta: { color: C.sub, fontSize: 13, marginTop: 1, flexShrink: 1 },
  record: { color: C.text, fontFamily: F.displayBold, fontSize: 19, letterSpacing: 0.4 },
  rankSub: { color: C.faint, fontSize: 9.5, fontWeight: '800', marginTop: -2 },
  pos: { flexShrink: 0, color: C.text, fontSize: 11, fontWeight: '800', backgroundColor: C.raised, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, overflow: 'hidden', letterSpacing: 0.5 },
  status: { color: C.text, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
});
