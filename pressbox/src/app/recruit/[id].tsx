import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { openCollege, openSchool, RecruitRow } from '@/components/rows';
import { CollegeLogo, Display, Hairline, Icon, Kicker, Press, SchoolLogo, Stars, thud } from '@/components/ui';
import { db, posLabel, recruit as getRecruit, RECRUITS, school as getSchool, starsFor, STATE_NAME } from '@/data';
import { useStore, type Tier } from '@/lib/store';
import { C, F, alpha, paint } from '@/lib/theme';

const TIERS: Tier[] = ['Must get', 'High', 'Watch'];

export default function RecruitSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = getRecruit(id);
  const { onBoard, toggleBoard, updateBoard } = useStore();
  if (!r) return null;
  const hs = getSchool(r.school);
  const item = onBoard(r.id);
  const stars = starsFor(r.grade);
  const tint = hs ? paint(hs.colors) : '#1b2230';
  const samePos = RECRUITS.filter((x) => x.pos === r.pos && x.id !== r.id && Math.abs(x.rank - r.rank) <= 6 && x.rank <= 300).slice(0, 4);
  const teammates = hs ? RECRUITS.filter((x) => x.school === hs.id && x.id !== r.id) : [];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.surface }} contentContainerStyle={{ paddingBottom: 60 }}>
      <LinearGradient colors={[alpha(tint, 0.75), alpha(tint, 0)]} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 260 }} />
      <View style={{ padding: 22, paddingTop: 30 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Kicker color={C.text}>Class of 2027 · {posLabel(r.pos)}{r.pos !== posLabel(r.pos) ? ` (${r.pos.split('-')[1] === 'DT' ? 'dual threat' : r.pos.split('-')[1] === 'PP' ? 'pocket passer' : r.pos})` : ''}</Kicker>
            <Display size={44} style={{ marginTop: 8 }}>{r.name}</Display>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <Stars n={stars} size={16} />
              <Text style={st.grade}>Grade {r.grade}</Text>
            </View>
          </View>
        </View>

        <View style={st.ranks}>
          {([[r.rank <= 300 ? `#${r.rank}` : '—', 'National'], [`#${r.posRank}`, posLabel(r.pos)], [`#${r.stateRank}`, STATE_NAME[r.st] ?? r.st]] as [string, string][]).map(([v, l], i) => (
            <View key={l} style={[st.rank, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: C.line }]}>
              <Text style={st.rankV}>{v}</Text>
              <Text style={st.rankL} numberOfLines={1}>{l}</Text>
            </View>
          ))}
        </View>

        {r.college ? (
          <Press onPress={() => openCollege(r.college)} style={st.commit}>
            <CollegeLogo name={r.college} size={56} />
            <View style={{ flex: 1 }}>
              <Kicker color={r.status === 'Signed' ? C.gold : C.sub}>{r.status === 'Signed' ? 'Signed' : 'Committed'}</Kicker>
              <Text style={st.commitName}>{r.college}</Text>
            </View>
            <Icon name="chevron.right" size={13} color={C.faint} />
          </Press>
        ) : (
          <View style={st.commit}>
            <View style={st.open}><Text style={{ color: C.gold, fontFamily: F.display, fontSize: 14.4 }}>?</Text></View>
            <View style={{ flex: 1 }}>
              <Kicker>Uncommitted</Kicker>
              <Text style={st.commitName}>Still on the board</Text>
            </View>
          </View>
        )}

        <Press onPress={() => (hs ? openSchool(hs.id) : undefined)} disabled={!hs} style={st.hs}>
          {hs ? <SchoolLogo id={hs.id} name={hs.name} colors={hs.colors} size={44} /> : <View style={st.open}><Icon name="building.columns.fill" size={16} color={C.sub} /></View>}
          <View style={{ flex: 1 }}>
            <Text style={st.hsName}>{r.hs}</Text>
            <Text style={st.hsMeta}>{r.city}, {STATE_NAME[r.st] ?? r.st}{hs?.ranks[0] ? ` · #${hs.ranks[0].rank} in ${hs.ranks[0].key === 'H300' ? 'the HSFA 300' : hs.ranks[0].key === 'US' ? 'the SI Power 25' : STATE_NAME[hs.ranks[0].key] ?? hs.ranks[0].key}` : ''}</Text>
          </View>
          {hs ? <Icon name="chevron.right" size={13} color={C.faint} /> : null}
        </Press>

        {/* Scout board */}
        <View style={st.board}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Display size={22}>My board</Display>
            <Press
              onPress={() => { thud(); toggleBoard(r.id); }}
              style={[st.boardBtn, item ? { backgroundColor: C.raised } : { backgroundColor: C.gold }]}
            >
              <Icon name={item ? 'checkmark' : 'plus'} size={13} color={item ? C.text : '#000'} />
              <Text style={{ color: item ? C.text : '#000', fontWeight: '800' }}>{item ? 'On my board' : 'Add to board'}</Text>
            </Press>
          </View>
          {item ? (
            <>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                {TIERS.map((t) => (
                  <Press key={t} onPress={() => updateBoard(r.id, { tier: t })} style={[st.tier, item.tier === t && { backgroundColor: C.text }]}>
                    <Text style={[st.tierText, item.tier === t && { color: C.bg }]}>{t}</Text>
                  </Press>
                ))}
              </View>
              <TextInput
                value={item.note}
                onChangeText={(note) => updateBoard(r.id, { note })}
                placeholder="Scouting notes: film, measurables, fit..."
                placeholderTextColor={C.faint}
                multiline
                style={st.note}
              />
            </>
          ) : (
            <Text style={{ color: C.sub, marginTop: 8, fontSize: 14, lineHeight: 20 }}>Save players to your own scouting board, rank them in tiers and keep notes. It stays on this phone.</Text>
          )}
        </View>

        {teammates.length ? (
          <>
            <Text style={st.h}>Teammates in the class</Text>
            <View style={st.panel}>{teammates.map((t, i) => <View key={t.id}>{i > 0 ? <Hairline inset={66} /> : null}<RecruitRow r={t} showSchool={false} /></View>)}</View>
          </>
        ) : null}

        {samePos.length ? (
          <>
            <Text style={st.h}>Ranked near him at {posLabel(r.pos)}</Text>
            <View style={st.panel}>{samePos.map((t, i) => <View key={t.id}>{i > 0 ? <Hairline inset={66} /> : null}<RecruitRow r={t} /></View>)}</View>
          </>
        ) : null}

        <Press onPress={() => WebBrowser.openBrowserAsync(r.espn ?? db.recruitsSource.url)} haptic={false} style={{ marginTop: 22 }}>
          <Text style={{ color: C.gold, fontWeight: '600' }}>Rankings from {db.recruitsSource.label} ({db.recruitsSource.date})</Text>
        </Press>
        <Press onPress={() => router.back()} style={{ marginTop: 18, alignSelf: 'center' }} haptic={false}>
          <Text style={{ color: C.sub }}>Close</Text>
        </Press>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  grade: { color: C.text, fontWeight: '800', fontSize: 13 },
  ranks: { flexDirection: 'row', backgroundColor: alpha('#000', 0.35), borderRadius: 18, paddingVertical: 14, marginTop: 20 },
  rank: { flex: 1, alignItems: 'center' },
  rankV: { color: C.text, fontFamily: F.display, fontSize: 25.6, lineHeight: 27.2 },
  rankL: { color: C.sub, fontSize: 11.5, fontWeight: '700', marginTop: 2 },
  commit: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.raised, borderRadius: 18, padding: 14, marginTop: 14 },
  commitName: { color: C.text, fontSize: 20, fontWeight: '800', marginTop: 3 },
  open: { width: 56, height: 56, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  hs: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.raised, borderRadius: 18, padding: 14, marginTop: 10 },
  hsName: { color: C.text, fontSize: 16, fontWeight: '700' },
  hsMeta: { color: C.sub, fontSize: 13, marginTop: 2 },
  board: { backgroundColor: C.bg, borderRadius: 20, padding: 16, marginTop: 18, borderWidth: 1, borderColor: alpha(C.gold, 0.35) },
  boardBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 36, borderRadius: 18 },
  tier: { flex: 1, height: 36, borderRadius: 12, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  tierText: { color: C.text, fontWeight: '800', fontSize: 13 },
  note: { color: C.text, backgroundColor: C.surface, borderRadius: 14, padding: 12, marginTop: 10, minHeight: 80, fontSize: 15, textAlignVertical: 'top' },
  h: { color: C.text, fontFamily: F.display, fontSize: 17.6, textTransform: 'uppercase', marginTop: 26, marginBottom: 10 },
  panel: { backgroundColor: C.bg, borderRadius: 18, overflow: 'hidden', marginHorizontal: -6 },
});
