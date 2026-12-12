import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Note, PressableScale, SectionTitle, TabHeader } from '@/components/ui';
import { HS_QUESTIONS, IG_QUESTIONS } from '@/data/quizzes';
import { useStore } from '@/lib/store';
import { usePalette } from '@/lib/theme';

const PlayCard = ({ emoji, title, body, foot, colors, onPress }: { emoji: string; title: string; body: string; foot: string; colors: [string, string]; onPress: () => void }) => (
  <PressableScale onPress={onPress} style={{ marginHorizontal: 16, marginBottom: 12 }} accessibilityLabel={title}>
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <Text style={{ fontSize: 40 }}>{emoji}</Text>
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
  const { quizBest, subscribed } = useStore();
  const best = (k: string, total: number) => (quizBest[k] != null ? `Best: ${quizBest[k]}/${Math.min(8, total)} · Play again` : 'Start quiz');

  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <TabHeader title="Play" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}>
        <SectionTitle>Quizzes</SectionTitle>
        <PlayCard
          emoji="🏫"
          title="High school football knowledge"
          body="Alumni, state titles, rivalries and NIL rules."
          foot={best('hs', HS_QUESTIONS.length)}
          colors={['#1a3cff', '#0a1f9e']}
          onPress={() => router.push('/quiz/hs')}
        />
        <PlayCard
          emoji="📋"
          title="In-game knowledge"
          body="Read the diagram: routes, formations, coverages and play concepts."
          foot={best('ig', IG_QUESTIONS.length)}
          colors={['#17803f', '#0b3d1e']}
          onPress={() => router.push('/quiz/ig')}
        />
        <SectionTitle>Games</SectionTitle>
        <PlayCard
          emoji="🏈"
          title="Gridline Arcade"
          body="A retro-style mini football game. Pick any high school and lead it down the field."
          foot={subscribed ? '▶ Play now' : '🔒 Gridline+ · $9.99/month'}
          colors={['#ff4d1a', '#7a1a05']}
          onPress={() => router.push(subscribed ? '/arcade' : '/paywall')}
        />
        <Note>Quiz facts come from public sources. Arcade is an original game made for Gridline.</Note>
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
