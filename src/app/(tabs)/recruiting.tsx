import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolRow } from '@/components/rows';
import { SchoolShield } from '@/components/school-shield';
import { Card, CollegeBadge, Note, Pill, PressableScale, SectionTitle, Segmented, Stars, TabHeader } from '@/components/ui';
import { NIL_DEALS, PLAYERS, playerById, SCHOOLS, stateLabel } from '@/data';
import { CAMPS, CLASS_RANKINGS, CLASS_RANKINGS_SOURCE, KEY_DATES, daysUntil, fmtShort, periodOn, todayIso } from '@/data/recruiting-info';
import { posLabel, RECRUITS, starsFor } from '@/data/recruits';
import { RANK_SOURCES, rankShort, stateRankings } from '@/data/schools-ranked';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

type Mode = 'recruiting' | 'rankings' | 'nil';

// Real, current recruiting info: NCAA calendar right now, the next key date, the next camp, and top college classes.
const RecruitingHub = () => {
  const p = usePalette();
  const router = useRouter();
  const today = todayIso();
  const now = periodOn(today);
  const next = KEY_DATES.find((d) => d.date >= today);
  const camp = CAMPS.find((c) => c.date >= today);
  const tile = (kicker: string, title: string, sub: string, onPress: () => void, accent: string) => (
    <PressableScale key={kicker} onPress={onPress} style={{ width: 200 }} accessibilityLabel={`${kicker}: ${title}`}>
      <Card style={{ gap: 4, minHeight: 118, borderColor: `${accent}55` }}>
        <Text style={{ color: accent, fontWeight: '900', fontSize: 10.5, letterSpacing: 1.2 }}>{kicker.toUpperCase()}</Text>
        <Text style={{ color: p.ink, fontWeight: '900', fontSize: 17 }} numberOfLines={2}>
          {title}
        </Text>
        <Text style={{ color: p.mute, fontSize: 12.5 }} numberOfLines={2}>
          {sub}
        </Text>
      </Card>
    </PressableScale>
  );
  return (
    <>
      <SectionTitle kicker="Real dates · Class of 2027">Recruiting hub</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
        {now ? tile('NCAA calendar', `${now.kind} period`, `Through ${fmtShort(now.end)}. Tap for the full calendar.`, () => router.push('/recruiting-calendar'), now.kind === 'Dead' ? BRAND.red : BRAND.green) : null}
        {next ? tile(`In ${daysUntil(next.date)} days`, next.title, `${fmtShort(next.date)} · ${next.detail}`, () => router.push('/recruiting-calendar'), BRAND.orange) : null}
        {camp ? tile('Next camp', `${camp.org} ${camp.name}`, `${fmtShort(camp.date)} · ${[camp.city, camp.state].filter(Boolean).join(', ') || camp.venue || 'Location TBA'}`, () => router.push('/camps'), BRAND.blue) : null}
        {tile('Top 2027 class', CLASS_RANKINGS[0], `${CLASS_RANKINGS_SOURCE.label}, ${CLASS_RANKINGS_SOURCE.date}`, () => router.push('/recruiting-calendar'), BRAND.green)}
      </ScrollView>
    </>
  );
};

export default function RecruitingScreen() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scout, homeState } = useStore();
  const [mode, setMode] = useState<Mode>('recruiting');
  const boardIds = Object.keys(scout);
  const national = stateRankings(SCHOOLS, 'H300');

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
            <RecruitingHub />
            <SectionTitle kicker="ESPN · Class of 2027" right={<Text onPress={() => router.push('/recruits')} style={{ color: BRAND.blue, fontWeight: '800' }}>Top 100 ›</Text>}>Top recruits</SectionTitle>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
              {RECRUITS.filter((r) => r.rank > 0 && r.rank <= 12).sort((a, b) => a.rank - b.rank).map((r) => (
                <PressableScale key={r.name} onPress={() => router.push('/recruits')} accessibilityLabel={`${r.name}, number ${r.rank}`}>
                  <Card style={{ width: 176, gap: 6 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ color: BRAND.orange, fontWeight: '900', fontSize: 20 }}>#{r.rank}</Text>
                      {r.college ? <CollegeBadge college={r.college} size={34} /> : null}
                    </View>
                    <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }} numberOfLines={1}>
                      {r.name}
                    </Text>
                    <Text style={{ color: p.mute, fontSize: 12.5 }} numberOfLines={1}>
                      {posLabel(r.pos)} · {r.city}, {r.st}
                    </Text>
                    <Stars n={starsFor(r.grade)} />
                    <Text style={{ color: r.status === 'Signed' ? BRAND.green : BRAND.blue, fontSize: 11, fontWeight: '900' }} numberOfLines={1}>
                      {r.college ? `${r.status === 'Signed' ? 'SIGNED' : 'COMMITTED'} · ${r.college}` : 'UNCOMMITTED'}
                    </Text>
                  </Card>
                </PressableScale>
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 12 }}>
              <PressableScale outerStyle={{ flex: 1 }} onPress={() => router.push('/recruits')}>
                <Card style={{ gap: 2 }}>
                  <Text style={{ color: p.ink, fontWeight: '900', fontSize: 16 }}>National top 100</Text>
                  <Text style={{ color: p.mute, fontSize: 12.5 }}>Filter by position</Text>
                </Card>
              </PressableScale>
              <PressableScale outerStyle={{ flex: 1 }} onPress={() => router.push(`/recruits?st=${homeState}`)}>
                <Card style={{ gap: 2 }}>
                  <Text style={{ color: p.ink, fontWeight: '900', fontSize: 16 }}>Top 100 by state</Text>
                  <Text style={{ color: p.mute, fontSize: 12.5 }}>Starts with {homeState}</Text>
                </Card>
              </PressableScale>
            </View>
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
            <SectionTitle kicker="HSFA 300 · Nov 30, 2026" right={<Text onPress={() => router.push('/rankings?list=H300')} style={{ color: BRAND.blue, fontWeight: '800' }}>Top 100 ›</Text>}>National rankings</SectionTitle>
            {national.slice(0, 10).map((s, i) => (
              <SchoolRow key={s.id} school={s} rank={i + 1} animate={false} meta={s.ranks?.find((r) => r.key === 'H300')?.record} />
            ))}
            <PressableScale onPress={() => router.push('/playoffs')} style={{ marginHorizontal: 16, marginTop: 14 }} accessibilityLabel="Texas UIL playoff brackets">
              <Card style={{ gap: 4, borderColor: `${BRAND.orange}66` }}>
                <Text style={{ color: BRAND.orange, fontWeight: '900', fontSize: 10.5, letterSpacing: 1.2 }}>UIL PLAYOFFS · STATE SEMIFINALS</Text>
                <Text style={{ color: p.ink, fontWeight: '900', fontSize: 17 }}>Texas brackets, 6A to 2A</Text>
                <Text style={{ color: p.mute, fontSize: 12.5 }}>Quarterfinal results, this week&apos;s semifinals and the road to AT&amp;T Stadium.</Text>
              </Card>
            </PressableScale>
            <SectionTitle>By state</SectionTitle>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16 }}>
              {RANK_SOURCES.filter((r) => r.scope !== 'National').map((r) => {
                const top = stateRankings(SCHOOLS, r.key)[0];
                return (
                  <PressableScale key={r.key} onPress={() => router.push(`/rankings?list=${r.key}`)} style={{ width: '48%' }}>
                    <Card style={{ gap: 6 }}>
                      <Text style={{ color: p.ink, fontWeight: '900', fontSize: 15 }}>{rankShort(r.key, stateLabel)}</Text>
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
            <Note>Real 2026 rankings from High School On SI and High School Football America, each shown with its date. Tap a state to see its Top 25 plus every other team from that state in the national HSFA 300.</Note>
          </>
        ) : (
          <>
            <Card style={{ marginHorizontal: 16, marginTop: 16, gap: 6, backgroundColor: BRAND.blueDeep, borderColor: BRAND.blueDeep }}>
              <Text style={{ color: BRAND.gold, fontWeight: '900', fontSize: 12 }}>TEXAS RULES</Text>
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
