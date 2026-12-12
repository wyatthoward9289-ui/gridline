import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Card, Hud, PressableScale } from '@/components/ui';
import { TX_BRACKETS, withLive } from '@/data/playoffs';
import { agoLabel, useLive } from '@/lib/live';
import { BRAND, FONT, usePalette } from '@/lib/theme';

// All 20 Texas state semifinals as a compact real scoreboard.
export const PlayoffGames = () => {
  const p = usePalette();
  const router = useRouter();
  const { feed } = useLive();
  const brackets = withLive(TX_BRACKETS, feed.games);
  return (
    <Card style={{ marginHorizontal: 16, paddingVertical: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }}>
        <Hud color={BRAND.orange}>UIL state semis · Dec 10-12</Hud>
        <Text style={{ marginLeft: 'auto', color: p.mute, fontSize: 11 }}>updated {agoLabel(feed.updatedAt)}</Text>
      </View>
      {brackets.map((b) =>
        b.rounds[1].games.map((g) => {
          const done = g.status === 'final' && g.sa !== undefined && g.sb !== undefined;
          const aWon = done && g.sa! > g.sb!;
          return (
            <PressableScale key={g.id} onPress={() => router.push(`/playoff/${g.id}`)} haptic={false} style={[styles.row, { borderTopColor: p.line }]} accessibilityLabel={`${b.label}: ${g.a.name} vs ${g.b.name}`}>
              <Text style={{ width: 46, color: p.mute, fontFamily: FONT.mono, fontSize: 10.5 }}>{b.label.replace(' Division ', ' D')}</Text>
              <View style={{ flex: 1, gap: 1 }}>
                {[
                  [g.a.name, g.sa, aWon],
                  [g.b.name, g.sb, done && !aWon],
                ].map(([n, sc, w]) => (
                  <View key={String(n)} style={{ flexDirection: 'row' }}>
                    <Text numberOfLines={1} style={{ flex: 1, color: done && !w ? p.mute : p.ink, fontWeight: w ? '900' : '600', fontSize: 13.5 }}>
                      {String(n)}
                    </Text>
                    {sc !== undefined ? <Text style={{ color: w ? p.ink : p.mute, fontWeight: '900', fontFamily: FONT.mono }}>{String(sc)}</Text> : null}
                  </View>
                ))}
              </View>
              <Text style={{ width: 82, textAlign: 'right', color: done ? p.mute : BRAND.orange, fontFamily: FONT.mono, fontSize: 10.5 }}>{done ? 'FINAL' : (g.when ?? '').toUpperCase()}</Text>
            </PressableScale>
          );
        }),
      )}
    </Card>
  );
};

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth } });
