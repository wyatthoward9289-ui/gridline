import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolShield } from '@/components/school-shield';
import { Display, Note, Pill, PressableScale } from '@/components/ui';
import { NEWS, schoolById } from '@/data';
import { BRAND, usePalette } from '@/lib/theme';

export default function NewsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const n = NEWS.find((x) => x.id === id);
  if (!n) return null;
  const s = schoolById(n.school);
  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} contentInsetAdjustmentBehavior="automatic">
      <LinearGradient colors={[s.colors[0], BRAND.navy]} style={{ height: 180, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 70 }}>{n.emoji}</Text>
      </LinearGradient>
      <View style={{ padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pill label={n.kicker.toUpperCase()} color={BRAND.orange} solid />
          <Pill label={n.real ? 'FACT-CHECKED' : 'SAMPLE STORY'} color={n.real ? BRAND.green : p.mute} />
        </View>
        <Display size={32}>{n.title}</Display>
        <Text style={{ color: p.mute }}>Gridline News · {n.when}</Text>
        <Text style={{ color: p.ink, fontSize: 17, lineHeight: 26 }}>{n.body}</Text>
        <PressableScale onPress={() => router.push(`/school/${s.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
          <SchoolShield school={s} size={40} />
          <Text style={{ color: BRAND.blue, fontWeight: '800', fontSize: 16 }}>Open {s.name} ›</Text>
        </PressableScale>
      </View>
      {n.real ? <Note>Facts in this story come from public sources such as Wikipedia, local news and EA&apos;s Madden 27 ratings.</Note> : null}
    </ScrollView>
  );
}
