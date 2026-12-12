import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { SchoolShield } from '@/components/school-shield';
import { Card, Pill, PressableScale } from '@/components/ui';
import { schoolById, stateLabel, type Game } from '@/data';
import { BRAND, usePalette } from '@/lib/theme';

const TeamLine = ({ id, score, win, showScore }: { id: string; score?: number; win: boolean; showScore: boolean }) => {
  const p = usePalette();
  const s = schoolById(id);
  return (
    <View style={styles.team}>
      <SchoolShield school={s} size={34} animate={false} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.ink, fontWeight: win ? '900' : '700', fontSize: 16 }}>{s.name}</Text>
        <Text style={{ color: p.mute, fontSize: 12 }}>
          {s.mascot} · {stateLabel(s.state)}
        </Text>
      </View>
      {showScore ? <Text style={{ color: win ? p.ink : p.mute, fontWeight: '900', fontSize: 24, fontVariant: ['tabular-nums'] }}>{score}</Text> : null}
    </View>
  );
};

export const GameCard = ({ g }: { g: Game }) => {
  const p = usePalette();
  const router = useRouter();
  const showScore = g.status !== 'next';
  const homeWin = (g.homeScore ?? 0) > (g.awayScore ?? 0);
  return (
    <PressableScale onPress={() => router.push(`/game/${g.id}`)} accessibilityLabel={`${schoolById(g.away).name} at ${schoolById(g.home).name}`}>
      <Card style={{ marginHorizontal: 16, marginBottom: 10, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {g.status === 'live' ? <Pill label="● LIVE" color={BRAND.red} solid /> : g.status === 'final' ? <Pill label="FINAL" color={p.mute} /> : <Pill label="UPCOMING" color={BRAND.blue} />}
          <Text style={{ color: p.mute, fontWeight: '700', fontSize: 13, flex: 1 }}>{g.label}</Text>
          {g.status === 'final' ? <Text style={{ color: BRAND.green, fontWeight: '800', fontSize: 12 }}>✓ Verified</Text> : null}
          <Text style={{ color: p.mute, fontSize: 18 }}>›</Text>
        </View>
        <TeamLine id={g.away} score={g.awayScore} win={showScore && !homeWin} showScore={showScore} />
        <TeamLine id={g.home} score={g.homeScore} win={showScore && homeWin} showScore={showScore} />
      </Card>
    </PressableScale>
  );
};

const styles = StyleSheet.create({ team: { flexDirection: 'row', alignItems: 'center', gap: 10 } });
