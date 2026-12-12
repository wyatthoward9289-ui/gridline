import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolShield } from '@/components/school-shield';
import { GameCard } from '@/components/game-card';
import { PlayoffGames } from '@/components/playoff-games';
import { Card, Chip, GlyphTile, Note, PressableScale, SectionTitle, TabHeader } from '@/components/ui';
import { schoolById } from '@/data';
import { useStore } from '@/lib/store';
import { usePalette } from '@/lib/theme';

export default function ScoresScreen() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { follows, games } = useStore();
  const [mode, setMode] = useState<'mine' | 'all'>('mine');
  const list = mode === 'mine' ? games.filter((g) => follows.includes(g.home) || follows.includes(g.away)) : games;
  const order = { live: 0, next: 1, final: 2 } as const;
  const sorted = [...list].sort((a, b) => order[a.status] - order[b.status]);

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <TabHeader title="Scores" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 80 }} contentInsetAdjustmentBehavior="automatic">
        <SectionTitle>Teams you follow</SectionTitle>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
          {follows.map((id) => {
            const s = schoolById(id);
            return (
              <PressableScale key={id} onPress={() => router.push(`/school/${id}`)} style={{ alignItems: 'center', width: 72, gap: 6 }}>
                <SchoolShield school={s} size={54} />
                <Text numberOfLines={1} style={{ color: p.ink, fontWeight: '700', fontSize: 12 }}>
                  {s.name}
                </Text>
              </PressableScale>
            );
          })}
          <PressableScale onPress={() => router.push('/search')} style={{ alignItems: 'center', width: 72, gap: 6 }} accessibilityLabel="Follow more schools">
            <View style={[styles.add, { borderColor: p.line }]}>
              <Text style={{ fontSize: 26, color: p.mute }}>+</Text>
            </View>
            <Text style={{ color: p.mute, fontWeight: '700', fontSize: 12 }}>Add team</Text>
          </PressableScale>
        </ScrollView>

        <SectionTitle kicker="Real results" right={<Text onPress={() => router.push('/playoffs')} style={{ color: '#2b5bff', fontWeight: '800' }}>Brackets</Text>}>
          Texas playoffs
        </SectionTitle>
        <PlayoffGames />

        <SectionTitle kicker="Demo games to try live chat and pick'em">Sample games</SectionTitle>
        <View style={{ flexDirection: 'row', gap: 8, marginHorizontal: 16, marginBottom: 12 }}>
          <Chip label="My teams" on={mode === 'mine'} onPress={() => setMode('mine')} small />
          <Chip label="All games" on={mode === 'all'} onPress={() => setMode('all')} small />
        </View>
        {sorted.length ? (
          sorted.map((g) => <GameCard key={g.id} g={g} />)
        ) : (
          <Card style={{ marginHorizontal: 16, alignItems: 'center', gap: 6 }}>
            <GlyphTile icon="sportscourt.fill" size={52} />
            <Text style={{ color: p.ink, fontWeight: '800' }}>No games for your teams this week</Text>
            <Text style={{ color: p.mute, textAlign: 'center' }}>Follow more schools, or switch to All games.</Text>
          </Card>
        )}
        <Note>Sample games are made up so you can try live chat, play-by-play and pick&apos;em. Real results are in Texas playoffs above.</Note>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  add: { width: 54, height: 54, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
});
