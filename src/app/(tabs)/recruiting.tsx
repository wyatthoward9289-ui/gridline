import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlayerRow, SchoolRow } from '@/components/rows';
import { SchoolShield } from '@/components/school-shield';
import { Card, CollegeBadge, Note, Pill, PressableScale, SectionTitle, Segmented, TabHeader } from '@/components/ui';
import { COMMITS, NIL_DEALS, PLAYERS, playerById, schoolById, SCHOOLS, stateLabel } from '@/data';
import { RANK_SOURCES, stateRankings } from '@/data/schools-ranked';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

type Mode = 'recruiting' | 'rankings' | 'nil';

export default function RecruitingScreen() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scout } = useStore();
  const [mode, setMode] = useState<Mode>('recruiting');
  const ranked = [...PLAYERS].sort((a, b) => b.rating - a.rating);
  const boardIds = Object.keys(scout);
  const national = stateRankings(SCHOOLS, 'US');

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <TabHeader title="Recruiting" />
      <Segmented<Mode>
        items={[
          ['recruiting', 'Recruiting'],
          ['rankings', 'Rankings'],
          ['nil', 'NIL'],
        ]}
        value={mode}
        onChange={setMode}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}>
        {mode === 'recruiting' ? (
          <>
            <SectionTitle>Latest commits</SectionTitle>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
              {COMMITS.map(([pid, college, when]) => {
                const pl = playerById(pid);
                return (
                  <PressableScale key={pid} onPress={() => router.push(`/player/${pid}`)}>
                    <Card style={{ width: 170, gap: 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <CollegeBadge college={college} size={38} />
                        <Text style={{ color: BRAND.green, fontWeight: '900', fontSize: 12 }}>COMMITTED</Text>
                      </View>
                      <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }} numberOfLines={1}>
                        {pl.name}
                      </Text>
                      <Text style={{ color: p.mute, fontSize: 12.5 }}>
                        {pl.pos} · {schoolById(pl.school).name} → {college}
                      </Text>
                      <Text style={{ color: p.mute, fontSize: 12 }}>{when}</Text>
                    </Card>
                  </PressableScale>
                );
              })}
            </ScrollView>
            <SectionTitle right={<Text style={{ color: p.mute, fontWeight: '700' }}>Class of 2027–28</Text>}>Top prospects</SectionTitle>
            {ranked.map((pl, i) => (
              <PlayerRow key={pl.id} player={pl} rank={i + 1} />
            ))}
            <SectionTitle>Your scout board</SectionTitle>
            {boardIds.length ? (
              boardIds.map((id) => (
                <PressableScale key={id} onPress={() => router.push(`/player/${id}`)}>
                  <Card style={{ marginHorizontal: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Pill label={scout[id].grade} color={BRAND.orange} solid />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: p.ink, fontWeight: '800' }}>{playerById(id).name}</Text>
                      <Text style={{ color: p.mute, fontSize: 13 }} numberOfLines={1}>
                        {scout[id].note || 'No notes yet'}
                      </Text>
                    </View>
                  </Card>
                </PressableScale>
              ))
            ) : (
              <Card style={{ marginHorizontal: 16 }}>
                <Text style={{ color: p.mute, lineHeight: 20 }}>Open any player and give them a grade to add them to your board. Only you can see it.</Text>
              </Card>
            )}
          </>
        ) : mode === 'rankings' ? (
          <>
            <SectionTitle right={<Text onPress={() => router.push('/rankings?list=US')} style={{ color: BRAND.blue, fontWeight: '800' }}>See all ›</Text>}>National Top 25</SectionTitle>
            {national.slice(0, 10).map((s, i) => (
              <SchoolRow key={s.id} school={s} rank={i + 1} animate={false} />
            ))}
            <SectionTitle>State Top 25s</SectionTitle>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16 }}>
              {RANK_SOURCES.filter((r) => r.scope === 'State').map((r) => {
                const top = stateRankings(SCHOOLS, r.key)[0];
                return (
                  <PressableScale key={r.key} onPress={() => router.push(`/rankings?list=${r.key}`)} style={{ width: '48%' }}>
                    <Card style={{ gap: 6 }}>
                      <Text style={{ color: p.ink, fontWeight: '900', fontSize: 15 }}>{stateLabel(r.key)}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <SchoolShield school={top} size={26} animate={false} />
                        <Text style={{ color: p.mute, fontSize: 12.5, flex: 1 }} numberOfLines={1}>
                          #1 {top.name}
                        </Text>
                      </View>
                    </Card>
                  </PressableScale>
                );
              })}
            </View>
            <Note>Real 2026 rankings from High School On SI. Tap a state to see its full Top 25.</Note>
          </>
        ) : (
          <>
            <Card style={{ marginHorizontal: 16, marginTop: 16, gap: 6, backgroundColor: BRAND.blueDeep, borderColor: BRAND.blueDeep }}>
              <Text style={{ color: BRAND.gold, fontWeight: '900', fontSize: 12 }}>🤠 TEXAS RULES</Text>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 17 }}>NIL deals are allowed at 17 and older</Text>
              <Text style={{ color: '#ffffffcc', lineHeight: 20 }}>
                No school logos, uniforms or team names in a deal. Rules are different in every state, so check yours (and talk to a parent) before you sign anything.
              </Text>
            </Card>
            <SectionTitle>Local deals</SectionTitle>
            {NIL_DEALS.map(([brand, ask, pay, who]) => (
              <Card key={brand} style={{ marginHorizontal: 16, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15.5 }}>{brand}</Text>
                  <Text style={{ color: p.mute, fontSize: 13 }}>{ask}</Text>
                  <Text style={{ color: p.mute, fontSize: 12 }}>{who}</Text>
                </View>
                <Pill label={pay} color={BRAND.green} solid />
              </Card>
            ))}
            <SectionTitle>Top NIL values</SectionTitle>
            {[...PLAYERS]
              .sort((a, b) => parseInt(b.nil.replace(/\D/g, ''), 10) - parseInt(a.nil.replace(/\D/g, ''), 10))
              .slice(0, 6)
              .map((pl) => (
                <PressableScale key={pl.id} onPress={() => router.push(`/player/${pl.id}`)} style={[styles.rankRow, { borderBottomColor: p.line }]}>
                  <Text style={{ color: p.ink, fontWeight: '800', flex: 1 }}>{pl.name}</Text>
                  <Text style={{ color: BRAND.green, fontWeight: '900' }}>{pl.nil}</Text>
                </PressableScale>
              ))}
            <Note>Deals and values are sample data, not real offers.</Note>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  rankNum: { width: 24, fontWeight: '900', fontSize: 18, textAlign: 'center', fontStyle: 'italic' },
});
