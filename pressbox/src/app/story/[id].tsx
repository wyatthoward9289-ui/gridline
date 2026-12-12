import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, FadeInDown, FadeInUp, runOnJS, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Wordmark, YardLines } from '@/components/brand';
import { GlassButton } from '@/components/glass';
import { openSchool } from '@/components/rows';
import { Avatar, CollegeLogo, Display, Kicker, Monogram, Press, SchoolLogo, Stars, tap } from '@/components/ui';
import { photoFor } from '@/data/photos';
import { schoolForTeam, type Team } from '@/data';
import { FINALISTS, HEISMAN } from '@/data/heisman';
import { useStore } from '@/lib/store';
import { storyById, type Slide } from '@/lib/stories';
import { alpha, C, F, paint } from '@/lib/theme';

const DURATION = 5200;

const TeamMark = ({ t, size }: { t: Team; size: number }) => {
  if (t.name.startsWith('Winner:')) {
    const both = t.name.replace('Winner: ', '').split(' / ').map((n) => schoolForTeam({ name: n }));
    if (both.every(Boolean)) {
      const half = size * 0.62;
      return (
        <View style={{ width: size, height: size }}>
          {both.map((x, k) => x && (
            <View key={x.id} style={{ position: 'absolute', left: k ? size - half : 0, top: k ? size - half : 0 }}>
              <SchoolLogo id={x.id} name={x.name} colors={x.colors} size={half} />
            </View>
          ))}
        </View>
      );
    }
  }
  const s = t.name.startsWith('Winner:') ? undefined : schoolForTeam(t);
  if (s) return <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={size} />;
  if (t.name.startsWith('Winner:')) return <View style={[st.tbd, { width: size, height: size, borderRadius: size * 0.28 }]}><Text style={{ color: C.sub, fontFamily: F.display, fontSize: size * 0.32 }}>?</Text></View>;
  return <Monogram name={t.name} colors={['#2a2e36', '#3a3f48']} size={size} />;
};

const SlideView = ({ slide }: { slide: Slide }) => {
  switch (slide.kind) {
    case 'intro': {
      const s = slide.school;
      return (
        <View style={st.center}>
          <Animated.View entering={ZoomIn.springify().damping(14)}><SchoolLogo id={s.id} name={s.name} colors={s.colors} size={168} /></Animated.View>
          <Animated.View entering={FadeInUp.delay(120)} style={{ alignItems: 'center' }}>
            <Display size={64} style={{ textAlign: 'center', marginTop: 26 }}>{s.name}</Display>
            <Kicker color={C.text} style={{ marginTop: 8 }}>{s.mascot}</Kicker>
            <Text style={st.sub}>{slide.kicker}</Text>
            {s.titles ? <Text style={[st.sub, { color: C.gold, marginTop: 14 }]}>{s.titles}</Text> : null}
          </Animated.View>
        </View>
      );
    }
    case 'ranks':
      return (
        <View style={st.body}>
          <Kicker color={C.gold}>Where they rank</Kicker>
          {slide.ranks.map((r, i) => (
            <Animated.View key={r.list} entering={FadeInDown.delay(80 + i * 90).springify()} style={st.rankRow}>
              <Text style={st.rankNum}>#{r.rank}</Text>
              <Text style={st.rankList}>{r.list}</Text>
            </Animated.View>
          ))}
          {slide.record ? (
            <Animated.View entering={FadeIn.delay(500)} style={{ marginTop: 24 }}>
              <Kicker>Record</Kicker>
              <Text style={st.bigStat}>{slide.record}</Text>
            </Animated.View>
          ) : null}
        </View>
      );
    case 'games':
      return (
        <View style={st.body}>
          <Kicker color={C.gold}>{slide.title}</Kicker>
          {slide.games.map(({ g, label }, i) => {
            const done = g.status === 'final';
            return (
              <Animated.View key={g.id} entering={FadeInDown.delay(80 + i * 90).springify()} style={st.gameRow}>
                <Text style={st.gameLabel}>{label.replace('State ', '')}</Text>
                {[[g.a, g.sa], [g.b, g.sb]].map(([t, sc], k) => {
                  const team = t as Team;
                  const lost = done && ((k === 0 && (g.sa ?? 0) < (g.sb ?? 0)) || (k === 1 && (g.sb ?? 0) < (g.sa ?? 0)));
                  return (
                    <View key={k} style={st.gameTeam}>
                      <TeamMark t={team} size={30} />
                      <Text style={[st.gameName, lost && { color: C.faint }]} numberOfLines={1}>{team.name.replace('Winner: ', '')}</Text>
                      <Text style={[st.gameScore, lost && { color: C.faint }]}>{sc == null ? '' : String(sc)}</Text>
                    </View>
                  );
                })}
                {!done ? <Text style={st.gameWhen}>{g.when} · {g.site}</Text> : null}
              </Animated.View>
            );
          })}
        </View>
      );
    case 'recruits':
      return (
        <View style={st.body}>
          <Kicker color={C.gold}>Class of 2027 · ESPN</Kicker>
          {slide.list.map((r, i) => (
            <Animated.View key={r.name} entering={FadeInDown.delay(80 + i * 90).springify()} style={st.recRow}>
              <View style={{ flex: 1 }}>
                <Text style={st.recName}>{r.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <Text style={st.recPos}>{r.pos}</Text>
                  <Stars n={r.stars} size={12} />
                  {r.rank <= 300 ? <Text style={st.recRank}>#{r.rank} nationally</Text> : null}
                </View>
              </View>
              {r.college ? <CollegeLogo name={r.college} size={44} /> : null}
            </Animated.View>
          ))}
        </View>
      );
    case 'alumni':
      return (
        <View style={st.body}>
          <Kicker color={C.gold}>Came through here</Kicker>
          {slide.list.map((a, i) => (
            <Animated.View key={a.name} entering={FadeInDown.delay(80 + i * 90).springify()} style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Avatar uri={photoFor(a.name, slide.school.id)} name={a.name} size={58} />
              <View style={{ flex: 1 }}>
                <Display size={30}>{a.name}</Display>
                <Text style={st.sub2}>{a.line}</Text>
              </View>
            </Animated.View>
          ))}
        </View>
      );
    case 'final': {
      const { g } = slide;
      return (
        <View style={st.center}>
          <Kicker color={C.gold}>UIL state final · AT&T Stadium</Kicker>
          <Display size={46} style={{ textAlign: 'center', marginTop: 8 }}>{slide.label}</Display>
          <View style={st.vs}>
            {[g.a, g.b].map((t, k) => (
              <Animated.View key={k} entering={(k ? FadeInDown : FadeInUp).delay(100).springify()} style={{ alignItems: 'center', width: 140 }}>
                <TeamMark t={t} size={112} />
                <Text style={[st.vsName, t.name.startsWith('Winner:') && { fontSize: 20, lineHeight: 22 }]} numberOfLines={3}>{t.name.replace('Winner: ', '').replace(' / ', ' or ')}</Text>
                {t.record ? <Text style={st.sub2}>{t.record}</Text> : null}
              </Animated.View>
            ))}
            <Text style={st.vsText}>VS</Text>
          </View>
          <Text style={st.sub}>{g.status === 'final' ? `Final: ${g.sa}-${g.sb}` : g.when}</Text>
        </View>
      );
    }
    case 'heisman': {
      const f = FINALISTS[slide.idx];
      const won = HEISMAN.winner === f.id;
      return (
        <View style={st.body}>
          <Kicker color="#E2B45C">{won ? '2026 Heisman winner' : `Heisman finalist ${slide.idx + 1} of 4`}</Kicker>
          <Animated.View entering={ZoomIn.springify()} style={{ marginTop: 22, flexDirection: 'row', alignItems: 'flex-end' }}>
            <Avatar uri={photoFor(f.name)} name={f.name} size={150} ring="rgba(255,255,255,0.85)" />
            <View style={{ marginLeft: -26 }}><CollegeLogo name={f.college} size={56} /></View>
          </Animated.View>
          <Display size={60} style={{ marginTop: 18 }}>{f.name}</Display>
          <Text style={st.sub2}>{f.pos} · {f.college}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 22, marginTop: 24 }}>
            {f.stats.map((x, i) => (
              <Animated.View key={x.label} entering={FadeInDown.delay(150 + i * 80)}>
                <Text style={st.bigStat}>{x.value}</Text>
                <Kicker>{x.label}</Kicker>
              </Animated.View>
            ))}
          </View>
          <Text style={[st.sub2, { marginTop: 24, color: C.text }]}>High school: {f.hs}, {f.hsCity}</Text>
        </View>
      );
    }
  }
};

const slideColor = (slide: Slide) => {
  if (slide.kind === 'final') return paint(slide.colors);
  if (slide.kind === 'heisman') return FINALISTS[slide.idx].color;
  return paint(slide.school.colors);
};

export default function StoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { following, homeState } = useStore();
  const insets = useSafeAreaInsets();
  const story = useMemo(() => storyById(id, following, homeState), [id, following, homeState]);
  const [i, setI] = useState(0);
  const progress = useSharedValue(0);
  const paused = useRef(false);
  const slide = story.slides[Math.min(i, story.slides.length - 1)];

  const next = () => {
    tap();
    if (i >= story.slides.length - 1) router.back();
    else setI((x) => x + 1);
  };
  const prev = () => {
    tap();
    setI((x) => Math.max(0, x - 1));
  };

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: DURATION, easing: Easing.linear }, (done) => {
      if (done) runOnJS(next)();
    });
    return () => cancelAnimation(progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, story.id]);

  const pause = () => {
    paused.current = true;
    cancelAnimation(progress);
  };
  const resume = () => {
    if (!paused.current) return;
    paused.current = false;
    const left = (1 - progress.value) * DURATION;
    progress.value = withTiming(1, { duration: left, easing: Easing.linear }, (done) => {
      if (done) runOnJS(next)();
    });
  };

  const bar = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const color = slideColor(slide);
  const schoolId = 'school' in slide ? slide.school.id : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <LinearGradient colors={[alpha(color, 0.95), alpha(color, 0.35), '#07080A']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      <YardLines width={500} height={1000} color="rgba(255,255,255,0.05)" every={30} />

      <View style={[st.bars, { top: insets.top + 8 }]}>
        {story.slides.map((_, k) => (
          <View key={k} style={st.barBg}>
            {k < i ? <View style={[st.barFill, { width: '100%' }]} /> : k === i ? <Animated.View style={[st.barFill, bar]} /> : null}
          </View>
        ))}
      </View>
      <View style={[st.head, { top: insets.top + 22 }]}>
        <Wordmark size={18} />
        <Text style={st.headTitle} numberOfLines={1}>{story.title}</Text>
        <View style={{ flex: 1 }} />
        <GlassButton icon="xmark" onPress={() => router.back()} />
      </View>

      <Animated.View key={`${story.id}-${i}`} entering={FadeIn.duration(220)} style={{ flex: 1, paddingTop: insets.top + 90, paddingBottom: insets.bottom + 90 }}>
        <SlideView slide={slide} />
      </Animated.View>

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <View style={{ flex: 1, flexDirection: 'row', marginTop: insets.top + 80, marginBottom: insets.bottom + 90 }}>
          <Pressable style={{ flex: 1 }} onPress={prev} onLongPress={pause} onPressOut={resume} delayLongPress={180} />
          <Pressable style={{ flex: 2 }} onPress={next} onLongPress={pause} onPressOut={resume} delayLongPress={180} />
        </View>
      </View>

      {schoolId ? (
        <View style={[st.foot, { bottom: insets.bottom + 24 }]}>
          <Press onPress={() => { router.back(); setTimeout(() => openSchool(schoolId), 250); }} style={st.cta}>
            <Text style={st.ctaText}>Open team page</Text>
          </Press>
        </View>
      ) : story.id === 'heisman' ? (
        <View style={[st.foot, { bottom: insets.bottom + 24 }]}>
          <Press onPress={() => { router.back(); setTimeout(() => router.push('/heisman'), 250); }} style={st.cta}>
            <Text style={st.ctaText}>Make your Heisman pick</Text>
          </Press>
        </View>
      ) : story.id === 'finals' ? (
        <View style={[st.foot, { bottom: insets.bottom + 24 }]}>
          <Press onPress={() => { router.back(); setTimeout(() => router.push('/playoffs'), 250); }} style={st.cta}>
            <Text style={st.ctaText}>Pick the title games</Text>
          </Press>
        </View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  bars: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', gap: 4, zIndex: 5 },
  barBg: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.28)', overflow: 'hidden' },
  barFill: { height: 3, backgroundColor: '#fff' },
  head: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10, zIndex: 5 },
  headTitle: { color: '#fff', fontWeight: '800', fontSize: 14, flexShrink: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 26 },
  sub: { color: 'rgba(255,255,255,0.78)', fontSize: 15, fontWeight: '700', marginTop: 10, textAlign: 'center' },
  sub2: { color: 'rgba(255,255,255,0.75)', fontSize: 15, fontWeight: '600', marginTop: 4 },
  rankRow: { flexDirection: 'row', alignItems: 'baseline', gap: 14, marginTop: 16 },
  rankNum: { color: '#fff', fontFamily: F.display, fontSize: 57.6, lineHeight: 57.6, minWidth: 110 },
  rankList: { color: 'rgba(255,255,255,0.85)', fontSize: 17, fontWeight: '800', flexShrink: 1 },
  bigStat: { color: '#fff', fontFamily: F.display, fontSize: 44.8, lineHeight: 46.4 },
  gameRow: { marginTop: 16, backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 18, padding: 14, gap: 6 },
  gameLabel: { color: C.gold, fontSize: 11, fontWeight: '900', letterSpacing: 1.2, textTransform: 'uppercase' },
  gameTeam: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  gameName: { color: '#fff', fontSize: 16, fontWeight: '800', flex: 1 },
  gameScore: { color: '#fff', fontFamily: F.display, fontSize: 24, lineHeight: 25.6 },
  gameWhen: { color: 'rgba(255,255,255,0.65)', fontSize: 12, fontWeight: '600' },
  recRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 18, padding: 14 },
  recName: { color: '#fff', fontSize: 19, fontWeight: '800' },
  recPos: { color: '#000', backgroundColor: '#fff', fontSize: 11, fontWeight: '900', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, overflow: 'hidden' },
  recRank: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '700' },
  vs: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 40, marginTop: 34, marginBottom: 20 },
  vsName: { color: '#fff', fontFamily: F.display, fontSize: 22.4, lineHeight: 24, textAlign: 'center', marginTop: 14, textTransform: 'uppercase' },
  vsText: { position: 'absolute', top: 38, color: C.gold, fontFamily: F.display, fontSize: 27.2 },
  tbd: { borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.4)', alignItems: 'center', justifyContent: 'center' },
  foot: { position: 'absolute', left: 20, right: 20, zIndex: 6 },
  cta: { height: 52, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#000', fontWeight: '900', fontSize: 16 },
});
