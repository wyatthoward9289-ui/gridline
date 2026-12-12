import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClipThumb } from '@/components/clip-thumb';
import { TeamArt } from '@/components/team-art';
import { SchoolShield } from '@/components/school-shield';
import { Card, Chip, CollegeBadge, Display, Note, Pill, PressableScale, SamplePill, SectionTitle, Segmented, Stars } from '@/components/ui';
import { PLAYERS, schoolById } from '@/data';
import { isFlagged } from '@/lib/safety';
import { useStore } from '@/lib/store';
import { BRAND, formatCount, usePalette } from '@/lib/theme';

const GRADES = ['A+', 'A', 'B+', 'B', 'C'];

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { clips, scout, update } = useStore();
  const [tab, setTab] = useState<'clips' | 'recruiting'>('clips');
  const player = PLAYERS.find((x) => x.id === id);
  const [note, setNote] = useState(player ? (scout[player.id]?.note ?? '') : '');

  if (!player) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: p.bg }}>
        <Text style={{ color: p.ink }}>Player not found.</Text>
      </View>
    );
  }
  const school = schoolById(player.school);
  const myClips = clips.filter((c) => c.playerId === player.id);
  const entry = scout[player.id];
  const setGrade = (grade: string) => {
    const next = { ...scout };
    if (entry?.grade === grade) delete next[player.id];
    else next[player.id] = { grade, note: entry?.note ?? note };
    update({ scout: next });
  };
  const saveNote = () => {
    if (!entry) return;
    update({ scout: { ...scout, [player.id]: { ...entry, note: note.trim() } } });
  };
  const noteFlagged = isFlagged(note);

  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={[styles.hero, { paddingTop: insets.top + 44 }]}>
        <TeamArt school={school} variant="hero" animate />
        <View style={[styles.posBig, { backgroundColor: school.colors[0] }]}>
          <Text style={{ color: '#fff', fontWeight: '900', fontSize: 26 }}>{player.pos}</Text>
        </View>
      </View>
      <View style={[styles.sheet, { backgroundColor: p.card, boxShadow: '0 10px 30px rgba(16,24,40,0.10)' }]}>
        <Display size={32} style={{ textAlign: 'center' }}>
          {player.name}
        </Display>
        <PressableScale onPress={() => router.push(`/school/${school.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <SchoolShield school={school} size={28} animate={false} />
          <Text style={{ color: p.mute, fontWeight: '600', fontSize: 15 }}>
            {school.name} · Class of {player.year}
          </Text>
        </PressableScale>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Stars n={player.stars} />
          <SamplePill />
        </View>
      </View>

      <Segmented
        items={[
          ['clips', `Clips (${myClips.length})`],
          ['recruiting', 'Recruiting profile'],
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'clips' ? (
        myClips.length ? (
          <View style={styles.grid}>
            {myClips.map((c) => (
              <View key={c.id} style={styles.tileWrap}>
              <PressableScale onPress={() => router.push(`/comments/${c.id}`)} outerStyle={{ width: '100%' }} style={styles.tile} accessibilityLabel={c.caption}>
                <ClipThumb clip={c} school={school} />
                <View style={{ padding: 8 }}>
                  <Pill label={c.tag.toUpperCase()} color={BRAND.orange} solid />
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12, marginTop: 4 }}>♥ {formatCount(c.likes)}</Text>
                </View>
              </PressableScale>
              </View>
            ))}
          </View>
        ) : (
          <Card style={{ margin: 16, alignItems: 'center', gap: 6 }}>
            <Text style={{ fontSize: 34 }}>🎥</Text>
            <Text style={{ color: p.ink, fontWeight: '800' }}>No clips posted yet</Text>
          </Card>
        )
      ) : (
        <>
          <View style={styles.measure}>
            {[
              ['Rating', String(player.rating)],
              ['Height', player.ht],
              ['Weight', `${player.wt}`],
              ['40 yd', player.forty],
              ['GPA', player.gpa],
              ['NIL value', player.nil],
            ].map(([k, v]) => (
              <Card key={k} style={styles.measureCard}>
                <Text style={{ color: p.mute, fontSize: 12, fontWeight: '700' }}>{k}</Text>
                <Text style={{ color: p.ink, fontSize: 20, fontWeight: '900' }}>{v}</Text>
              </Card>
            ))}
          </View>
          <Card style={{ marginHorizontal: 16, marginTop: 4 }}>
            <Text style={{ color: p.mute, fontWeight: '700', fontSize: 12 }}>THIS SEASON</Text>
            <Text style={{ color: p.ink, fontWeight: '800', fontSize: 17, marginTop: 4 }}>{player.stat}</Text>
          </Card>
          <SectionTitle>{player.committed ? 'Committed' : 'Uncommitted'}</SectionTitle>
          {player.committed ? (
            <Card style={{ marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <CollegeBadge college={player.committed} size={48} />
              <Text style={{ color: p.ink, fontWeight: '900', fontSize: 20, flex: 1 }}>{player.committed}</Text>
              <Pill label="COMMITTED" color={BRAND.green} solid />
            </Card>
          ) : null}
          <SectionTitle>Offers ({player.offers.length})</SectionTitle>
          <View style={styles.offers}>
            {player.offers.map((o) => (
              <View key={o} style={[styles.offer, { backgroundColor: p.card, borderColor: p.line }]}>
                <CollegeBadge college={o} size={26} />
                <Text style={{ color: p.ink, fontWeight: '700' }}>{o}</Text>
              </View>
            ))}
          </View>
          <SectionTitle>Scout board</SectionTitle>
          <Card style={{ marginHorizontal: 16, gap: 10 }}>
            <Text style={{ color: p.mute }}>Grade this player to add them to your private scout board.</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {GRADES.map((g) => (
                <Chip key={g} label={g} small on={entry?.grade === g} onPress={() => setGrade(g)} />
              ))}
            </View>
            {entry ? (
              <>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  onEndEditing={saveNote}
                  placeholder="Notes: footwork, release, motor…"
                  placeholderTextColor={p.mute}
                  multiline
                  style={[styles.note, { color: p.ink, borderColor: noteFlagged ? BRAND.red : p.line, backgroundColor: p.card2 }]}
                />
                {noteFlagged ? <Text style={{ color: BRAND.red, fontWeight: '700' }}>Gridline Safety: please keep notes clean.</Text> : null}
                <Chip label="Save note" small onPress={saveNote} on />
              </>
            ) : null}
          </Card>
          <Note>This is a made-up sample player. Real players will claim their own profile, with a parent&apos;s OK if they are under 18.</Note>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', justifyContent: 'center', paddingBottom: 56, overflow: 'hidden', minHeight: 240 },
  sheet: { marginHorizontal: 16, marginTop: -40, marginBottom: 8, borderRadius: 28, padding: 18, alignItems: 'center', gap: 8, borderCurve: 'continuous' },
  posBig: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#ffffff', boxShadow: '0 6px 16px rgba(16,24,40,0.2)' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 16 },
  tileWrap: { width: '31.8%' },
  tile: { width: '100%', aspectRatio: 0.62, borderRadius: 12, overflow: 'hidden', justifyContent: 'flex-end' },
  measure: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16, paddingBottom: 8 },
  measureCard: { width: '31.5%', padding: 10, gap: 2 },
  offers: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16 },
  offer: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 999, paddingVertical: 5, paddingLeft: 5, paddingRight: 12 },
  note: { minHeight: 80, borderWidth: 1, borderRadius: 12, padding: 10, fontSize: 15, textAlignVertical: 'top' },
});
