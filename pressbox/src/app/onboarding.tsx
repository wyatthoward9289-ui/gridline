import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Mark, Wordmark, YardLines } from '@/components/brand';
import { Display, Icon, Kicker, Press, SchoolLogo, thud } from '@/components/ui';
import { SCHOOLS, STATE_NAME } from '@/data';
import { useStore } from '@/lib/store';
import { C, F, alpha, ink } from '@/lib/theme';

const STATES = Object.entries(SCHOOLS.reduce<Record<string, number>>((m, s) => ((m[s.state] = (m[s.state] ?? 0) + 1), m), {}))
  .filter(([, n]) => n >= 4)
  .sort((a, b) => b[1] - a[1])
  .map(([s]) => s);

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { set, homeState } = useStore();
  const [step, setStep] = useState(0);
  const [st8, setSt8] = useState(homeState || 'TX');
  const [picked, setPicked] = useState<string[]>([]);
  const schools = useMemo(() => SCHOOLS.filter((s) => s.state === st8).sort((a, b) => (a.ranks.find((r) => r.scope !== 'National')?.rank ?? 99) - (b.ranks.find((r) => r.scope !== 'National')?.rank ?? 99)), [st8]);

  const finish = () => {
    thud();
    set({ onboarded: true, homeState: st8, following: picked });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  if (step === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <LinearGradient colors={['#14213d', '#0a0f1c', C.bg]} style={StyleSheet.absoluteFill} />
        <YardLines width={width} height={height} color="rgba(255,255,255,0.05)" every={34} />
        <View style={{ flex: 1, justifyContent: 'flex-end', padding: 28, paddingBottom: insets.bottom + 30 }}>
          <Animated.View entering={FadeInUp.duration(500)}><Mark size={76} /></Animated.View>
          <Animated.View entering={FadeInUp.delay(120).duration(500)} style={{ marginTop: 22 }}><Wordmark size={56} /></Animated.View>
          <Animated.View entering={FadeInUp.delay(240).duration(500)}>
            <Display size={30} color={C.sub} style={{ marginTop: 10 }}>The best seat in{'\n'}high school football.</Display>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(380).duration(500)} style={{ marginTop: 26, gap: 12 }}>
            {[
              ['list.number', `${SCHOOLS.length} ranked programs with real logos`],
              ['star.fill', 'Every ESPN-ranked 2027 recruit and where he signed'],
              ['trophy.fill', 'Texas playoff brackets, scores and title-game picks'],
              ['bookmark.fill', 'Your own scouting board with tiers and notes'],
            ].map(([i, t]) => (
              <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Icon name={i as never} size={16} color={C.gold} />
                <Text style={{ color: C.text, fontSize: 15.5, fontWeight: '600', flex: 1 }}>{t}</Text>
              </View>
            ))}
          </Animated.View>
          <Press onPress={() => setStep(1)} style={st.cta}>
            <Text style={st.ctaText}>Get started</Text>
          </Press>
        </View>
      </View>
    );
  }

  if (step === 1) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 20 }}>
        <View style={{ paddingHorizontal: 24 }}>
          <Kicker color={C.gold}>Step 1 of 2</Kicker>
          <Display size={42} style={{ marginTop: 8 }}>Where's home?</Display>
          <Text style={st.lead}>Pressbox shows your state's rankings, recruits and playoff games first.</Text>
        </View>
        <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 20, paddingBottom: 140 }}>
          {STATES.map((s) => (
            <Press key={s} onPress={() => setSt8(s)} style={[st.state, st8 === s && { borderColor: C.gold, backgroundColor: alpha(C.gold, 0.12) }]}>
              <Text style={[st.stateCode, st8 === s && { color: C.gold }]}>{s}</Text>
              <Text style={st.stateName} numberOfLines={1}>{STATE_NAME[s]}</Text>
            </Press>
          ))}
        </ScrollView>
        <View style={[st.footer, { paddingBottom: insets.bottom + 16 }]}>
          <Press onPress={() => setStep(2)} style={st.cta}><Text style={st.ctaText}>Continue with {STATE_NAME[st8]}</Text></Press>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 20 }}>
      <View style={{ paddingHorizontal: 24 }}>
        <Kicker color={C.gold}>Step 2 of 2</Kicker>
        <Display size={42} style={{ marginTop: 8 }}>Follow your teams</Display>
        <Text style={st.lead}>Pick as many as you want. You can change this any time.</Text>
      </View>
      <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 20, paddingBottom: 160 }}>
        {schools.map((s) => {
          const on = picked.includes(s.id);
          return (
            <Press key={s.id} onPress={() => setPicked((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]))} style={[st.team, on && { borderColor: ink(s.colors), backgroundColor: alpha(ink(s.colors), 0.16) }]}>
              <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={52} />
              <Text style={st.teamName} numberOfLines={2}>{s.name}</Text>
              {on ? <View style={st.check}><Icon name="checkmark" size={11} color="#000" /></View> : null}
            </Press>
          );
        })}
      </ScrollView>
      <View style={[st.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Press onPress={finish} style={st.cta}><Text style={st.ctaText}>{picked.length ? `Follow ${picked.length} and start` : 'Skip for now'}</Text></Press>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  cta: { marginTop: 28, height: 56, borderRadius: 28, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#000', fontFamily: F.display, fontSize: 17.6, textTransform: 'uppercase', letterSpacing: -0.4 },
  lead: { color: C.sub, fontSize: 15.5, lineHeight: 22, marginTop: 8 },
  state: { width: '31%', flexGrow: 1, borderRadius: 16, padding: 14, backgroundColor: C.surface, borderWidth: 1.5, borderColor: 'transparent' },
  stateCode: { color: C.text, fontFamily: F.display, fontSize: 24, lineHeight: 24 },
  stateName: { color: C.sub, fontSize: 12.5, marginTop: 4, fontWeight: '600' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24, backgroundColor: alpha(C.bg, 0.94) },
  team: { width: '31%', flexGrow: 1, maxWidth: '32%', borderRadius: 18, padding: 12, backgroundColor: C.surface, alignItems: 'center', borderWidth: 1.5, borderColor: 'transparent', minHeight: 128 },
  teamName: { color: C.text, fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 10 },
  check: { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
});
