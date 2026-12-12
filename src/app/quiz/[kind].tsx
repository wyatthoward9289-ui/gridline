import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlayDiagram } from '@/components/play-diagram';
import { Button, Display, PressableScale, tap, GlyphTile } from '@/components/ui';
import { buildQuiz, type QuizKind } from '@/data/quizzes';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

export default function QuizScreen() {
  const { kind: raw } = useLocalSearchParams<{ kind: string }>();
  const kind: QuizKind = raw === 'ig' ? 'ig' : raw === 'sch' ? 'sch' : 'hs';
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { quizBest, update } = useStore();
  const [questions, setQuestions] = useState(() => buildQuiz(kind));
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= questions.length;
  const q = questions[i];

  const choose = (k: number) => {
    if (chosen !== null) return;
    setChosen(k);
    tap();
    if (k === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    const ni = i + 1;
    if (ni >= questions.length) {
      const final = score;
      if (final > (quizBest[kind] ?? -1)) update({ quizBest: { ...quizBest, [kind]: final } });
    }
    setI(ni);
    setChosen(null);
  };
  const restart = () => {
    setQuestions(buildQuiz(kind));
    setI(0);
    setScore(0);
    setChosen(null);
  };

  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 30, gap: 14 }} contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title: kind === 'hs' ? 'HS football knowledge' : kind === 'sch' ? 'Know your schools' : 'In-game knowledge' }} />
      {done ? (
        <Animated.View entering={FadeIn} style={{ alignItems: 'center', gap: 12, paddingTop: 30 }}>
          <GlyphTile icon={score >= questions.length - 1 ? 'trophy.fill' : score >= questions.length / 2 ? 'flame.fill' : 'book.fill'} size={88} colors={[BRAND.orange, '#5a1505']} />
          <Display size={44}>
            {score} / {questions.length}
          </Display>
          <Text style={{ color: p.mute, fontSize: 16 }}>Best score: {Math.max(score, quizBest[kind] ?? 0)}</Text>
          <Button label="Play again" onPress={restart} style={{ alignSelf: 'stretch', marginTop: 10 }} />
          <Button label="Done" kind="ghost" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
        </Animated.View>
      ) : (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: p.mute, fontWeight: '800' }}>
              Question {i + 1} of {questions.length}
            </Text>
            <Text style={{ color: BRAND.orange, fontWeight: '900' }}>Score {score}</Text>
          </View>
          <View style={[styles.track, { backgroundColor: p.card2 }]}>
            <View style={{ width: `${(i / questions.length) * 100}%`, height: '100%', backgroundColor: BRAND.orange, borderRadius: 3 }} />
          </View>
          {q.diagram ? <PlayDiagram d={q.diagram} /> : null}
          <Text style={{ color: p.ink, fontSize: 21, fontWeight: '800', lineHeight: 27 }}>{q.q}</Text>
          {q.options.map((o, k) => {
            const isRight = chosen !== null && k === q.answer;
            const isWrong = chosen === k && k !== q.answer;
            return (
              <PressableScale
                key={`${i}-${k}`}
                onPress={() => choose(k)}
                accessibilityRole="button"
                style={[
                  styles.opt,
                  { backgroundColor: p.card, borderColor: p.line },
                  isRight && { borderColor: BRAND.green, backgroundColor: `${BRAND.green}1f` },
                  isWrong && { borderColor: BRAND.red, backgroundColor: `${BRAND.red}1a` },
                ]}>
                <Text style={{ color: p.ink, fontSize: 16.5, fontWeight: '700', flex: 1 }}>{o}</Text>
                {isRight ? <Text style={{ color: BRAND.green, fontWeight: '900' }}>✓</Text> : isWrong ? <Text style={{ color: BRAND.red, fontWeight: '900' }}>✕</Text> : null}
              </PressableScale>
            );
          })}
          {chosen !== null ? <Button label={i + 1 === questions.length ? 'See score' : 'Next'} onPress={next} kind="orange" /> : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  opt: { minHeight: 56, borderRadius: 16, borderWidth: 2, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', borderCurve: 'continuous' },
});
