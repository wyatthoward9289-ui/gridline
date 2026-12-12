import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { SchoolShield } from '@/components/school-shield';
import { CollegeBadge, Pill, PressableScale, SamplePill, Stars } from '@/components/ui';
import { schoolById, stateLabel, type Player, type School } from '@/data';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

export const SchoolRow = ({ school }: { school: School }) => {
  const p = usePalette();
  const router = useRouter();
  const { follows } = useStore();
  return (
    <PressableScale onPress={() => router.push(`/school/${school.id}`)} style={[styles.row, { borderBottomColor: p.line }]} accessibilityLabel={`${school.name} ${school.mascot}`}>
      <SchoolShield school={school} size={46} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[styles.title, { color: p.ink }]} numberOfLines={1}>
            {school.name} {school.mascot}
          </Text>
          {school.sample ? <SamplePill /> : null}
        </View>
        <Text style={{ color: p.mute, fontSize: 13 }}>
          {school.city}, {stateLabel(school.state)} · {school.gameAlumni.length} in Madden 27
        </Text>
      </View>
      {follows.includes(school.id) ? <Pill label="FOLLOWING" color={BRAND.blue} /> : null}
    </PressableScale>
  );
};

export const PlayerRow = ({ player, rank }: { player: Player; rank?: number }) => {
  const p = usePalette();
  const router = useRouter();
  const school = schoolById(player.school);
  return (
    <PressableScale onPress={() => router.push(`/player/${player.id}`)} style={[styles.row, { borderBottomColor: p.line }]} accessibilityLabel={player.name}>
      {rank ? <Text style={[styles.rank, { color: p.mute }]}>{rank}</Text> : null}
      <View style={[styles.pos, { backgroundColor: school.colors[0] }]}>
        <Text style={{ color: '#fff', fontWeight: '900', fontSize: 13 }}>{player.pos}</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[styles.title, { color: p.ink }]} numberOfLines={1}>
            {player.name}
          </Text>
          <SamplePill />
        </View>
        <Text style={{ color: p.mute, fontSize: 13 }} numberOfLines={1}>
          {school.name} · Class of {player.year} · {player.ht}, {player.wt}
        </Text>
        <Stars n={player.stars} />
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        {player.committed ? <CollegeBadge college={player.committed} size={30} /> : <Pill label="OPEN" color={BRAND.green} />}
        <Text style={{ color: p.ink, fontWeight: '900', fontSize: 15 }}>{player.rating}</Text>
      </View>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  title: { fontWeight: '800', fontSize: 16, flexShrink: 1 },
  rank: { width: 22, fontWeight: '900', fontSize: 16, textAlign: 'center' },
  pos: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
