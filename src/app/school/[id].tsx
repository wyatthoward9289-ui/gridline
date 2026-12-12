import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ClipThumb } from '@/components/clip-thumb';
import { TeamArt } from '@/components/team-art';
import { PlayerRow } from '@/components/rows';
import { SchoolShield } from '@/components/school-shield';
import { Card, CollegeBadge, Display, GlyphTile, Note, Pill, PressableScale, SamplePill, SectionTitle } from '@/components/ui';
import { findSchool, PLAYERS, SCHOOLS, STATE_NAME, stateLabel } from '@/data';
import { playoffRunFor } from '@/data/playoffs';
import { rankShort, rankSource } from '@/data/schools-ranked';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

// This school's 2026 UIL playoff run, if it's in the state quarterfinals or later.
const SchoolPlayoff = ({ name, state }: { name: string; state: string }) => {
  const p = usePalette();
  const router = useRouter();
  const run = state === 'TX' ? playoffRunFor(name) : null;
  if (!run) return null;
  return (
    <PressableScale onPress={() => router.push('/playoffs')} style={{ marginHorizontal: 16, marginTop: 12 }} accessibilityLabel="Open playoff bracket">
      <Card style={{ gap: 6, borderColor: `${BRAND.orange}66` }}>
        <Text style={{ color: BRAND.orange, fontWeight: '900', fontSize: 11, letterSpacing: 1 }}>UIL {run.label.toUpperCase()} PLAYOFFS · 2026</Text>
        {run.games.map((g) => (
          <Text key={g.id} style={{ color: p.ink, fontSize: 14 }}>
            <Text style={{ color: p.mute }}>{g.round}: </Text>
            {g.text}
          </Text>
        ))}
        <Text style={{ color: BRAND.blue, fontWeight: '700', fontSize: 12.5 }}>Full bracket ›</Text>
      </Card>
    </PressableScale>
  );
};

export default function SchoolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { follows, toggleFollow, clips, addRecent } = useStore();
  const school = findSchool(id);
  useEffect(() => {
    if (school) addRecent(school.id);
  }, [school, addRecent]);

  if (!school) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: p.bg }}>
        <Text style={{ color: p.ink }}>School not found.</Text>
      </View>
    );
  }
  const following = follows.includes(school.id);
  const stateRank = school.ranks?.find((r) => r.scope === 'State');
  const regionRank = school.ranks?.find((r) => r.scope === 'Regional');
  const sameState = SCHOOLS.filter((s) => s.state === school.state && s.id !== school.id && !s.sample)
    .sort((x, y) => (x.ranks?.find((r) => r.scope !== 'National')?.rank ?? 99) - (y.ranks?.find((r) => r.scope !== 'National')?.rank ?? 99))
    .slice(0, 10);
  const share = () => {
    const rank = school.titles ? ` ${school.titles}.` : '';
    Share.share({ message: `Check out ${school.name}${school.mascot ? ` ${school.mascot}` : ''} (${school.city}, ${school.state}) on Gridline.${rank}` }).catch(() => {});
  };
  const roster = PLAYERS.filter((pl) => pl.school === school.id);
  const schoolClips = clips.filter((c) => c.school === school.id);

  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} contentInsetAdjustmentBehavior="never">
      <View style={[styles.hero, { paddingTop: insets.top + 44 }]}>
        <TeamArt school={school} variant="hero" animate />
        <SchoolShield school={school} size={104} />
      </View>
      <View style={[styles.sheet, { backgroundColor: p.card, boxShadow: '0 10px 30px rgba(16,24,40,0.10)' }]}>
        <Display size={34} style={{ textAlign: 'center' }}>
          {school.name}
        </Display>
        <Text style={[styles.heroSub, { color: p.mute }]}>
          {school.mascot ? `${school.mascot} · ` : ''}
          {school.city}, {STATE_NAME[school.state] ?? school.state}
          {school.kind ? ` · ${school.kind}` : ''}
        </Text>
        {school.sample ? <SamplePill /> : null}
        <View style={styles.stats}>
          <View style={[styles.stat, { backgroundColor: p.card2 }]}>
            <Text style={[styles.statNum, { color: p.ink }]}>{stateRank ? `#${stateRank.rank}` : regionRank ? `#${regionRank.rank}` : school.titlesShort}</Text>
            <Text style={[styles.statLabel, { color: p.mute }]}>{stateRank ? `In ${STATE_NAME[school.state] ?? school.state}` : regionRank ? 'Mountain West' : 'Titles'}</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: p.card2 }]}>
            <Text style={[styles.statNum, { color: p.ink }]}>{school.alumniPending && !school.gameAlumni.length ? '–' : school.gameAlumni.length}</Text>
            <Text style={[styles.statLabel, { color: p.mute }]}>In Madden 27</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: p.card2 }]}>
            <Text style={[styles.statNum, { color: p.ink }]}>{school.collegeAlumni.length}</Text>
            <Text style={[styles.statLabel, { color: p.mute }]}>College alumni</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
          <PressableScale
            onPress={() => toggleFollow(school.id)}
            accessibilityLabel={following ? 'Unfollow' : 'Follow'}
            style={[styles.follow, { backgroundColor: following ? p.card2 : BRAND.orange }]}>
            <Text style={{ color: following ? p.ink : '#fff', fontWeight: '800', fontSize: 16 }}>{following ? '✓ Following' : 'Follow'}</Text>
          </PressableScale>
          <PressableScale onPress={share} accessibilityLabel="Share" style={[styles.follow, { backgroundColor: p.card2, paddingHorizontal: 22 }]}>
            <Text style={{ color: p.ink, fontWeight: '800', fontSize: 16 }}>↗ Share</Text>
          </PressableScale>
        </View>
        {school.titles ? <Text style={{ color: p.mute, fontSize: 13, textAlign: 'center' }}>{school.titles}</Text> : null}
      </View>

      {school.ranks?.length ? (
        <>
          <SectionTitle>2026 rankings</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
            {school.ranks.map((r) => {
              const src = rankSource(r.key);
              return (
                <PressableScale key={r.key} onPress={() => router.push(`/rankings?list=${r.key === 'MW' ? school.state : r.key}`)} style={{ width: 150 }} accessibilityLabel={`See the ${src.label}`}>
                  <Card style={{ gap: 2 }}>
                    <Text style={{ color: BRAND.orange, fontWeight: '900', fontSize: 12 }} numberOfLines={1}>
                      {(r.key === 'H300' ? 'National · HSFA' : r.key === 'US' ? 'National · SI' : rankShort(r.key, stateLabel)).toUpperCase()}
                    </Text>
                    <Display size={34}>#{r.rank}</Display>
                    <Text style={{ color: p.mute, fontSize: 12 }}>{[r.record, src.date].filter(Boolean).join(' · ')}</Text>
                    <Text style={{ color: BRAND.blue, fontSize: 12, fontWeight: '700' }}>See list ›</Text>
                  </Card>
                </PressableScale>
              );
            })}
          </ScrollView>
          <SchoolPlayoff name={school.name} state={school.state} />
        </>
      ) : null}
      {!school.sample ? (
        <PressableScale onPress={() => router.push(`/compare?a=${school.id}`)} style={{ marginHorizontal: 16, marginTop: 12 }} accessibilityLabel="Compare with another school">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <GlyphTile icon="scalemass.fill" size={36} />
            <Text style={{ color: p.ink, fontWeight: '800', flex: 1 }}>Compare {school.name} with another school</Text>
            <Text style={{ color: p.mute, fontSize: 20 }}>›</Text>
          </Card>
        </PressableScale>
      ) : null}
      {!school.sample ? (
        <PressableScale onPress={() => router.push(`/report/${school.id}`)} style={{ marginHorizontal: 16, marginTop: 10 }} accessibilityLabel="Open scouting report">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <GlyphTile icon="list.bullet.clipboard.fill" size={36} colors={['#17b26a', '#0a6b3e']} />
            <Text style={{ color: p.ink, fontWeight: '800', flex: 1 }}>Scouting report · print or share</Text>
            <Text style={{ color: p.mute, fontSize: 20 }}>›</Text>
          </Card>
        </PressableScale>
      ) : null}

      <SectionTitle>Alumnis Featured in Video Games</SectionTitle>
      {school.gameAlumni.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
          {school.gameAlumni.map((a) => (
            <LinearGradient key={a.name} colors={['#2f6bff', '#7aa3ff']} style={styles.gameCard}>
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
          <GlyphTile icon="magnifyingglass" size={56} colors={[school.colors[0], '#9aa6bd']} />
          <Display size={22}>Checking the roster</Display>
          <Text style={{ color: p.mute, textAlign: 'center' }}>We haven&apos;t matched {school.name} alumni to Madden 27 and College Football 27 yet.</Text>
        </Card>
      ) : (
        <Card style={{ marginHorizontal: 16, alignItems: 'center', gap: 6, paddingVertical: 22 }}>
          <GlyphTile icon="gamecontroller.fill" size={56} colors={[BRAND.orange, '#ffb08f']} />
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
                <ClipThumb clip={c} school={school} />
                <Text style={styles.thumbText} numberOfLines={2}>
                  {c.caption}
                </Text>
              </PressableScale>
            ))}
          </ScrollView>
        </>
      ) : null}

      {sameState.length ? (
        <>
          <SectionTitle>More in {STATE_NAME[school.state] ?? school.state}</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
            {sameState.map((s) => (
              <PressableScale key={s.id} onPress={() => router.push(`/school/${s.id}`)} style={{ width: 96 }} accessibilityLabel={s.name}>
                <Card style={{ alignItems: 'center', gap: 6, paddingHorizontal: 6 }}>
                  <SchoolShield school={s} size={44} animate={false} />
                  <Text style={{ color: p.ink, fontSize: 12, fontWeight: '800', textAlign: 'center' }} numberOfLines={2}>
                    {s.name}
                  </Text>
                </Card>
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
  hero: { alignItems: 'center', justifyContent: 'center', paddingBottom: 56, overflow: 'hidden', minHeight: 250 },
  sheet: { marginHorizontal: 16, marginTop: -40, borderRadius: 28, padding: 18, alignItems: 'center', gap: 8, borderCurve: 'continuous' },
  heroSub: { fontWeight: '600', fontSize: 15, textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 8, marginTop: 8 },
  stat: { borderRadius: 18, paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center', minWidth: 96 },
  statNum: { fontWeight: '800', fontSize: 20 },
  statLabel: { fontSize: 11.5, fontWeight: '600' },
  follow: { minHeight: 48, borderRadius: 999, paddingHorizontal: 34, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  gameCard: { width: 140, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#ffc23355' },
  ovr: { color: '#fff', fontSize: 46, fontWeight: '900', fontStyle: 'italic', lineHeight: 50, marginTop: 6 },
  alumRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  thumb: { width: 120, height: 170, borderRadius: 14, overflow: 'hidden', justifyContent: 'flex-end' },
  thumbText: { color: '#fff', fontSize: 12, fontWeight: '700', padding: 8 },
});
