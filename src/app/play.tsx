import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlyphTile, Note, PressableScale, SectionTitle } from '@/components/ui';
import type { SFSymbol } from 'expo-symbols';
import { HS_QUESTIONS, IG_QUESTIONS } from '@/data/quizzes';
import { useStore } from '@/lib/store';
import { usePalette } from '@/lib/theme';

const PlayCard = ({ icon, title, body, foot, colors, onPress }: { icon: SFSymbol; title: string; body: string; foot: string; colors: [string, string]; onPress: () => void }) => (
  <PressableScale onPress={onPress} style={{ marginHorizontal: 16, marginBottom: 12 }} accessibilityLabel={title}>
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <GlyphTile icon={icon} size={52} colors={['#ffffff33', '#ffffff11']} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <View style={styles.foot}>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{foot}</Text>
      </View>
    </LinearGradient>
  </PressableScale>
);

export default function PlayScreen() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { quizBest } = useStore();
  const best = (k: string, total: number) => (quizBest[k] != null ? `Best: ${quizBest[k]}/${Math.min(8, total)} · Play again` : 'Start quiz');

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} contentInsetAdjustmentBehavior="automatic">
        <SectionTitle>Quizzes</SectionTitle>
        <PlayCard
          icon="brain.head.profile"
          title="High school football knowledge"
          body="Alumni, state titles, rivalries and NIL rules."
          foot={best('hs', HS_QUESTIONS.length)}
          colors={['#1a3cff', '#0a1f9e']}
          onPress={() => router.push('/quiz/hs')}
        />
        <PlayCard
          icon="list.bullet.clipboard.fill"
          title="In-game knowledge"
          body="Read the diagram: routes, formations, coverages and play concepts."
          foot={best('ig', IG_QUESTIONS.length)}
          colors={['#17803f', '#0b3d1e']}
          onPress={() => router.push('/quiz/ig')}
        />
        <PlayCard
          icon="building.columns.fill"
          title="Know your schools"
          body="Mascots, cities and states of the 2026 ranked programs. New questions every time."
          foot={best('sch', 8)}
          colors={['#ff4d1a', '#7a1a05']}
          onPress={() => router.push('/quiz/sch')}
        />
        <Note>Quiz facts come from public sources and the High School On SI 2026 rankings.</Note>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, padding: 18, gap: 6, borderCurve: 'continuous', overflow: 'hidden' },
  title: { color: '#fff', fontWeight: '900', fontSize: 22, fontStyle: 'italic' },
  body: { color: '#ffffffd9', fontSize: 14.5, lineHeight: 20 },
  foot: { alignSelf: 'flex-start', backgroundColor: '#0004', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, marginTop: 8 },
});
