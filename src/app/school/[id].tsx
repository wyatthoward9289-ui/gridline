import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FieldArt } from '@/components/field-art';
import { PlayerRow } from '@/components/rows';
import { SchoolShield } from '@/components/school-shield';
import { Card, CollegeBadge, Display, Note, Pill, PressableScale, SamplePill, SectionTitle } from '@/components/ui';
import { findSchool, PLAYERS, STATE_NAME, stateLabel } from '@/data';
import { rankSource } from '@/data/schools-ranked';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

export default function SchoolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { follows, toggleFollow, clips } = useStore();
  const school = findSchool(id);

  if (!school) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: p.bg }}>
        <Text style={{ color: p.ink }}>School not found.</Text>
      </View>
    );
  }
  const following = follows.includes(school.id);
  const stateRank = school.ranks?.find((r) => r.scope === 'State');
  const roster = PLAYERS.filter((pl) => pl.school === school.id);
  const schoolClips = clips.filter((c) => c.school === school.id);

  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} contentInsetAdjustmentBehavior="never">
      <LinearGradient colors={[school.colors[0], BRAND.navy]} style={[styles.hero, { paddingTop: insets.top + 50 }]}>
        <SchoolShield school={school} size={96} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Display size={38} color="#fff" style={{ textAlign: 'center' }}>
            {school.name}
          </Display>
        </View>
        <Text style={styles.heroSub}>
          {school.mascot ? `${school.mascot} · ` : ''}
          {school.city}, {stateLabel(school.state)}
          {school.kind ? ` · ${school.kind}` : ''}
        </Text>
        {school.sample ? <SamplePill /> : null}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{stateRank ? `#${stateRank.rank}` : school.titlesShort}</Text>
            <Text style={styles.statLabel}>{stateRank ? `In ${STATE_NAME[school.state] ?? school.state}` : 'Titles'}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{school.alumniPending && !school.gameAlumni.length ? '?' : school.gameAlumni.length}</Text>
            <Text style={styles.statLabel}>In Madden 27</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{school.collegeAlumni.length}</Text>
            <Text style={styles.statLabel}>College alumni</Text>
          </View>
        </View>
        <PressableScale
          onPress={() => toggleFollow(school.id)}
          accessibilityLabel={following ? 'Unfollow' : 'Follow'}
          style={[styles.follow, { backgroundColor: following ? '#ffffff26' : BRAND.orange }]}>
          <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>{following ? '✓ Following' : 'Follow'}</Text>
        </PressableScale>
        <Text style={{ color: '#ffffffb3', fontSize: 13, textAlign: 'center' }}>{school.titles}</Text>
      </LinearGradient>

      {school.ranks?.length ? (
        <>
          <SectionTitle>2026 rankings</SectionTitle>
          <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16 }}>
            {school.ranks.map((r) => {
              const src = rankSource(r.key);
              return (
                <PressableScale key={r.key} onPress={() => router.push(`/rankings?list=${r.key}`)} style={{ flex: 1 }} accessibilityLabel={`See the ${src.label}`}>
                  <Card style={{ gap: 2 }}>
                    <Text style={{ color: BRAND.orange, fontWeight: '900', fontSize: 12 }}>{r.scope === 'National' ? '🇺🇸 NATIONAL' : `${stateLabel(r.key)} STATE`}</Text>
                    <Display size={34}>#{r.rank}</Display>
                    <Text style={{ color: p.mute, fontSize: 12 }}>{src.date} · See list ›</Text>
                  </Card>
                </PressableScale>
              );
            })}
          </View>
        </>
      ) : null}
      {!school.sample ? (
        <PressableScale onPress={() => router.push(`/compare?a=${school.id}`)} style={{ marginHorizontal: 16, marginTop: 12 }} accessibilityLabel="Compare with another school">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 22 }}>⚖️</Text>
            <Text style={{ color: p.ink, fontWeight: '800', flex: 1 }}>Compare {school.name} with another school</Text>
            <Text style={{ color: p.mute, fontSize: 20 }}>›</Text>
          </Card>
        </PressableScale>
      ) : null}

      <SectionTitle>Alumnis Featured in Video Games</SectionTitle>
      {school.gameAlumni.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
          {school.gameAlumni.map((a) => (
            <LinearGradient key={a.name} colors={['#1b1f2e', '#05081c']} style={styles.gameCard}>
              <Text style={{ color: BRAND.gold, fontWeight: '900', fontSize: 11 }}>MADDEN NFL 27</Text>
              <Text style={styles.ovr}>{a.ovr}</Text>
              <Text style={{ color: '#ffffffaa', fontSize: 11, fontWeight: '800' }}>OVR</Text>
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15, marginTop: 8 }} numberOfLines={1}>
                {a.name}
              </Text>
              <Text style={{ color: '#ffffffaa', fontSize: 12 }}>
                {a.pos}
                {a.team ? ` · ${a.team}` : ''}
              </Text>
            </LinearGradient>
          ))}
        </ScrollView>
      ) : school.alumniPending ? (
        <Card style={{ marginHorizontal: 16, alignItems: 'center', gap: 6, paddingVertical: 22 }}>
          <Text style={{ fontSize: 40 }}>🔎</Text>
          <Display size={22}>Checking the roster</Display>
          <Text style={{ color: p.mute, textAlign: 'center' }}>We haven&apos;t matched {school.name} alumni to Madden 27 and College Football 27 yet.</Text>
        </Card>
      ) : (
        <Card style={{ marginHorizontal: 16, alignItems: 'center', gap: 6, paddingVertical: 22 }}>
          <Text style={{ fontSize: 40 }}>🎮</Text>
          <Display size={24}>You&apos;re Out of Luck</Display>
          <Text style={{ color: p.mute, textAlign: 'center' }}>No alumni from {school.name} are in Madden 27 or College Football 27 yet.</Text>
        </Card>
      )}

      <SectionTitle>Players in College Programs</SectionTitle>
      <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
        {school.collegeAlumni.length === 0 ? (
          <Text style={{ color: p.mute, paddingVertical: 12, lineHeight: 20 }}>
            No alumni added yet. Former {school.name} players will be able to add their college program when accounts launch.
          </Text>
        ) : null}
        {school.collegeAlumni.map((a, i) => (
          <View key={a.name} style={[styles.alumRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
            <CollegeBadge college={a.college} size={34} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }}>{a.name}</Text>
              <Text style={{ color: p.mute, fontSize: 13 }}>
                {a.pos} · {a.college}
              </Text>
            </View>
            <Pill label={a.division ?? 'D1'} color={(a.division ?? 'D1') === 'D1' ? BRAND.blue : a.division === 'D2' ? BRAND.green : BRAND.orange} />
          </View>
        ))}
      </Card>

      {roster.length ? (
        <>
          <SectionTitle>Current players</SectionTitle>
          {roster.map((pl) => (
            <PlayerRow key={pl.id} player={pl} />
          ))}
        </>
      ) : null}

      {schoolClips.length ? (
        <>
          <SectionTitle>Clips</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
            {schoolClips.map((c) => (
              <PressableScale key={c.id} onPress={() => router.push(`/comments/${c.id}`)} style={styles.thumb}>
                <FieldArt colors={school.colors} num={c.num} compact />
                <Text style={styles.thumbText} numberOfLines={2}>
                  {c.caption}
                </Text>
              </PressableScale>
            ))}
          </ScrollView>
        </>
      ) : null}

      {school.sources.length ? (
        <Note>
          Sources:{' '}
          {school.sources.map((s) => (
            <Text key={s.url} style={{ color: BRAND.blue, fontWeight: '700' }} onPress={() => WebBrowser.openBrowserAsync(s.url).catch(() => {})}>
              {s.label}{' '}
            </Text>
          ))}
          {school.alumniPending ? '' : "and EA's Madden NFL 27 ratings. "}The shield is a generated badge
          {school.colorsGuess ? ' in placeholder colors until the school confirms theirs' : ' in school colors'}, not the official logo.
        </Note>
      ) : (
        <Note>Mesquite Flats is a made-up school.</Note>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingBottom: 22 },
  heroSub: { color: '#ffffffcc', fontWeight: '700', fontSize: 15 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 8 },
  stat: { backgroundColor: '#ffffff1a', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center', minWidth: 96 },
  statNum: { color: '#fff', fontWeight: '900', fontSize: 20, fontStyle: 'italic' },
  statLabel: { color: '#ffffffb3', fontSize: 11.5, fontWeight: '700' },
  follow: { minHeight: 48, borderRadius: 999, paddingHorizontal: 34, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  gameCard: { width: 140, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#ffc23355' },
  ovr: { color: '#fff', fontSize: 46, fontWeight: '900', fontStyle: 'italic', lineHeight: 50, marginTop: 6 },
  alumRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  thumb: { width: 120, height: 170, borderRadius: 14, overflow: 'hidden', justifyContent: 'flex-end' },
  thumbText: { color: '#fff', fontSize: 12, fontWeight: '700', padding: 8 },
});
