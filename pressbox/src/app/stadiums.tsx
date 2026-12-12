import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { YardLines } from '@/components/brand';
import { Display, Icon, Kicker, Press } from '@/components/ui';
import { db } from '@/data';
import { directions } from '@/lib/game-actions';
import { alpha, C, F } from '@/lib/theme';

export default function Stadiums() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 90, gap: 14 }} contentInsetAdjustmentBehavior="automatic">
      <Text style={st.lead}>Where Texas high school football gets played in December. Tap Directions for Apple Maps.</Text>
      {db.venues.map((v, i) => (
        <Animated.View key={v.id} entering={FadeInDown.delay(i * 50)} style={st.card}>
          <LinearGradient colors={[alpha(v.colors[0], 0.7), alpha(v.colors[0], 0.1), 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <YardLines width={420} height={260} color="rgba(255,255,255,0.05)" every={22} />
          <Kicker color={C.gold}>{v.kind}</Kicker>
          <Display size={30} style={{ marginTop: 4 }}>{v.name}</Display>
          <Text style={st.city}>{v.city}, {v.state} · Opened {v.opened}</Text>
          <View style={st.capRow}>
            <Text style={st.cap}>{v.capacity.split(' ')[0]}</Text>
            <Text style={st.capL}>seats{v.capacity.includes('(') ? ` ${v.capacity.slice(v.capacity.indexOf('('))}` : ''}</Text>
          </View>
          <Text style={st.hosts}>{v.hosts}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <Press onPress={() => directions(v.address)} style={[st.btn, { backgroundColor: C.gold, borderColor: C.gold }]}>
              <Icon name="map.fill" size={14} color="#000" />
              <Text style={[st.btnText, { color: '#000' }]}>Directions</Text>
            </Press>
            <Press onPress={() => WebBrowser.openBrowserAsync(v.source.url)} style={st.btn}>
              <Text style={st.btnText}>Source</Text>
            </Press>
          </View>
        </Animated.View>
      ))}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 15, lineHeight: 21, paddingHorizontal: 4 },
  card: { borderRadius: 24, padding: 18, overflow: 'hidden', backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.12)' },
  city: { color: C.sub, fontSize: 14, fontWeight: '600', marginTop: 4 },
  capRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 12 },
  cap: { color: C.text, fontFamily: F.display, fontSize: 32, lineHeight: 33.6 },
  capL: { color: C.sub, fontSize: 13, fontWeight: '700', flexShrink: 1 },
  hosts: { color: C.text, fontSize: 14.5, lineHeight: 20, marginTop: 8 },
  btn: { height: 38, paddingHorizontal: 16, borderRadius: 19, borderWidth: 1, borderColor: C.line, flexDirection: 'row', gap: 6, alignItems: 'center' },
  btnText: { color: C.text, fontWeight: '800', fontSize: 14 },
});
