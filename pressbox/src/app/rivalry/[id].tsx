import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassButton } from '@/components/glass';
import { openSchool } from '@/components/rows';
import { Display, Kicker, Monogram, Press, SchoolLogo } from '@/components/ui';
import { db, school, STATE_NAME } from '@/data';
import { C, alpha } from '@/lib/theme';

export default function RivalryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const r = db.rivalries.find((x) => x.id === id);
  if (!r) return null;
  const side = (x: typeof r.a) => {
    const s = school(x.id);
    return (
      <Press onPress={() => s && openSchool(s.id)} disabled={!s} style={{ flex: 1, alignItems: 'center', gap: 10 }}>
        {s ? <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={92} /> : <Monogram name={x.name} colors={[x.color, '#ffffff']} size={92} />}
        <Text style={{ color: C.text, fontWeight: '800', fontSize: 16, textAlign: 'center' }}>{x.name}</Text>
        <Text style={{ color: C.sub, fontSize: 13 }}>{x.mascot}</Text>
      </Press>
    );
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        <View style={{ paddingTop: insets.top + 70, paddingBottom: 30, overflow: 'hidden' }}>
          <LinearGradient colors={[alpha(r.a.color, 0.85), C.bg, alpha(r.b.color, 0.85)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <Kicker color={C.text} style={{ textAlign: 'center' }}>{STATE_NAME[r.state]} · {r.since}</Kicker>
          <Display size={46} style={{ textAlign: 'center', marginTop: 8, paddingHorizontal: 20 }}>{r.nickname}</Display>
          <View style={{ flexDirection: 'row', marginTop: 28, paddingHorizontal: 20, alignItems: 'center' }}>
            {side(r.a)}
            <Display size={30} color={C.sub}>vs</Display>
            {side(r.b)}
          </View>
        </View>
        <View style={st.panel}>
          <Kicker color={C.gold}>The series</Kicker>
          <Text style={st.body}>{r.series}</Text>
        </View>
        <View style={st.panel}>
          <Kicker color={C.gold}>The story</Kicker>
          <Text style={st.body}>{r.story}</Text>
        </View>
        <View style={st.panel}>
          <Kicker color={C.gold}>2026</Kicker>
          <Text style={st.body}>{r.next}</Text>
        </View>
        <View style={{ paddingHorizontal: 20, gap: 8, marginTop: 12 }}>
          {r.sources.map((s) => (
            <Press key={s.url} onPress={() => WebBrowser.openBrowserAsync(s.url)} haptic={false}><Text style={{ color: C.gold, fontSize: 13.5 }}>{s.label}</Text></Press>
          ))}
        </View>
      </ScrollView>
      <View style={{ position: 'absolute', top: insets.top + 6, left: 16 }}>
        <GlassButton icon="chevron.left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  panel: { marginHorizontal: 16, marginTop: 12, backgroundColor: C.surface, borderRadius: 18, padding: 16, gap: 8 },
  body: { color: C.text, fontSize: 15.5, lineHeight: 22 },
});
