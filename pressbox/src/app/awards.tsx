import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Shine } from '@/components/shine';
import { openRecruit, openSchool } from '@/components/rows';
import { Display, Icon, Kicker, Press, SchoolLogo } from '@/components/ui';
import { school } from '@/data';
import { AWARD_SOURCES, GATORADE_2026, type Award } from '@/data/awards';
import { FINALISTS, HEISMAN } from '@/data/heisman';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';

const GREEN = '#3DDC84';

const Row = ({ a }: { a: Award }) => {
  const s = school(a.schoolId);
  const open = () => (a.recruitId ? openRecruit(a.recruitId) : s ? openSchool(s.id) : undefined);
  return (
    <Press onPress={open} disabled={!a.recruitId && !s} style={st.row} scaleTo={0.98}>
      <Text style={st.state}>{a.state}</Text>
      {s ? <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={34} /> : <View style={st.noLogo}><Text style={{ color: C.sub, fontFamily: F.display, fontSize: 11.2 }}>{a.hs.slice(0, 2).toUpperCase()}</Text></View>}
      <View style={{ flex: 1 }}>
        <Text style={st.name}>{a.name}</Text>
        <Text style={st.sub} numberOfLines={1}>{a.pos} · {a.hs}</Text>
      </View>
      {a.recruitId || s ? <Icon name="chevron.right" size={12} color={C.faint} /> : null}
    </Press>
  );
};

export default function Awards() {
  const { homeState } = useStore();
  const home = GATORADE_2026.find((a) => a.state === homeState) ?? GATORADE_2026.find((a) => a.state === 'TX')!;
  const hs = school(home.schoolId);
  const heis = FINALISTS.find((f) => f.id === HEISMAN.winner);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic">
      <Animated.View entering={FadeInDown.springify()} style={st.hero}>
        <LinearGradient colors={['#0d5a35', '#0a2a1c', C.bg]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 1 }} style={StyleSheet.absoluteFill} />
        <Shine width={420} strength={0.12} />
        <Kicker color={GREEN}>2026 Gatorade Player of the Year · {home.stateName}</Kicker>
        <Display size={50} style={{ marginTop: 8 }}>{home.name}</Display>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
          {hs ? <SchoolLogo id={hs.id} name={hs.name} colors={hs.colors} size={40} /> : null}
          <Text style={st.heroSub}>{home.pos} · {home.hs}</Text>
        </View>
        {home.recruitId ? (
          <Press onPress={() => openRecruit(home.recruitId!)} style={st.heroBtn}>
            <Text style={{ color: '#000', fontWeight: '900' }}>Open recruiting profile</Text>
          </Press>
        ) : null}
      </Animated.View>

      <Press onPress={() => router.push('/heisman')} style={st.heis}>
        <Icon name="trophy.fill" size={22} color="#E2B45C" />
        <View style={{ flex: 1 }}>
          <Kicker color="#E2B45C">Heisman Trophy</Kicker>
          <Text style={st.name}>{heis ? `${heis.name}, ${heis.college}` : 'Four finalists · ceremony Dec 12'}</Text>
        </View>
        <Icon name="chevron.right" size={12} color={C.faint} />
      </Press>

      <Kicker style={{ paddingHorizontal: 20, marginTop: 26, marginBottom: 10 }}>Gatorade winners · every state</Kicker>
      <View style={st.panel}>
        {GATORADE_2026.map((a) => <Row key={a.state + a.name} a={a} />)}
      </View>
      <View style={{ paddingHorizontal: 20, marginTop: 22, gap: 6 }}>
        <Kicker>Source</Kicker>
        {AWARD_SOURCES.map((s) => (
          <Press key={s.url} onPress={() => WebBrowser.openBrowserAsync(s.url)} haptic={false}><Text style={{ color: C.gold, fontSize: 13.5 }}>{s.label}</Text></Press>
        ))}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { marginHorizontal: 16, marginTop: 8, borderRadius: 26, padding: 22, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(61,220,132,0.35)' },
  heroSub: { color: C.text, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  heroBtn: { marginTop: 16, alignSelf: 'flex-start', backgroundColor: GREEN, paddingHorizontal: 16, height: 40, borderRadius: 20, justifyContent: 'center' },
  heis: { marginHorizontal: 16, marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 20, backgroundColor: '#1c160b', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(226,180,92,0.4)' },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 20, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10 },
  state: { color: GREEN, fontFamily: F.display, fontSize: 16, width: 34 },
  noLogo: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  name: { color: C.text, fontSize: 15.5, fontWeight: '800' },
  sub: { color: C.sub, fontSize: 12.5, marginTop: 2 },
});
