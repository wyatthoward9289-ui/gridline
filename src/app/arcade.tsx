import { Redirect, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArcadeView } from '@/components/arcade-view';
import { Icon } from '@/components/icon';
import { SchoolShield } from '@/components/school-shield';
import { PressableScale } from '@/components/ui';
import { SCHOOLS, stateLabel, type School } from '@/data';
import { arcadeHtml } from '@/lib/arcade-html';
import { useStore } from '@/lib/store';

const PIXEL = { fontFamily: 'Menlo', fontWeight: '900' } as const;

export default function Arcade() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { subscribed } = useStore();
  const [team, setTeam] = useState<School | null>(null);
  const [round, setRound] = useState(0);
  const html = useMemo(() => {
    if (!team) return '';
    const others = SCHOOLS.filter((s) => s.id !== team.id);
    const opp = others[(round + team.id.charCodeAt(0)) % others.length];
    return arcadeHtml({ name: team.name, c: team.colors }, { name: opp.name, c: opp.colors });
  }, [team, round]);

  if (!subscribed) return <Redirect href="/paywall" />;

  return (
    <View style={{ flex: 1, backgroundColor: '#000', paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View style={styles.top}>
        <Pressable onPress={() => (team ? setTeam(null) : router.back())} accessibilityLabel={team ? 'Pick another team' : 'Exit arcade'} hitSlop={10} style={styles.x}>
          <Icon name={team ? 'chevron.left' : 'xmark'} size={18} />
        </Pressable>
        <Text style={[PIXEL, { color: '#ffd84a', fontSize: 15, flex: 1, textAlign: 'center' }]}>GRIDLINE ARCADE</Text>
        <View style={{ width: 40 }} />
      </View>
      {team ? (
        <ArcadeView key={`${team.id}-${round}`} html={html} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
          <Text style={[PIXEL, { color: '#fff', fontSize: 18, textAlign: 'center', marginVertical: 10 }]}>PICK YOUR SCHOOL</Text>
          {SCHOOLS.map((s) => (
            <PressableScale
              key={s.id}
              onPress={() => {
                setRound((r) => r + 1);
                setTeam(s);
              }}
              style={[styles.team, { borderColor: s.colors[0] }]}>
              <SchoolShield school={s} size={40} animate={false} />
              <View style={{ flex: 1 }}>
                <Text style={[PIXEL, { color: '#fff', fontSize: 15 }]}>{s.name.toUpperCase()}</Text>
                <Text style={{ color: '#aaa', fontSize: 12 }}>{stateLabel(s.state)}</Text>
              </View>
              <Text style={[PIXEL, { color: '#ffd84a' }]}>PLAY ▶</Text>
            </PressableScale>
          ))}
          <Text style={{ color: '#888', fontSize: 12, textAlign: 'center', marginTop: 8, lineHeight: 18 }}>
            Tap SNAP, then tap a receiver to throw. After the catch, hold left or right of your runner to juke. 4 drives per game.
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8 },
  x: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  team: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderWidth: 3, backgroundColor: '#111' },
});
