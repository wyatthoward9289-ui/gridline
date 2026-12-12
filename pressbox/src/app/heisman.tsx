import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { YardLines } from '@/components/brand';
import { Shine } from '@/components/shine';
import { openCollege, openSchool } from '@/components/rows';
import { Avatar, CollegeLogo, Display, Icon, Kicker, Press, SchoolLogo, thud } from '@/components/ui';
import { photoFor } from '@/data/photos';
import { school } from '@/data';
import { FINALISTS, HEISMAN, RECENT_WINNERS, TEXAS_WINNERS, type PastWinner } from '@/data/heisman';
import { useStore } from '@/lib/store';
import { alpha, C, F } from '@/lib/theme';

const BRONZE = '#C9963B';

const useClock = () => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
};

const Countdown = () => {
  const now = useClock();
  const left = new Date(HEISMAN.ceremony).getTime() - now;
  if (HEISMAN.winner) return null;
  if (left <= 0) return <Text style={st.live}>Ceremony is on now · ABC</Text>;
  const h = Math.floor(left / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  const parts = h >= 48 ? [[Math.floor(h / 24), 'days']] : [[h, 'hrs'], [m, 'min'], [s, 'sec']];
  return (
    <View style={{ flexDirection: 'row', gap: 18, marginTop: 18 }}>
      {parts.map(([v, l]) => (
        <View key={l}>
          <Text style={st.clock}>{String(v).padStart(2, '0')}</Text>
          <Kicker color={C.text}>{l}</Kicker>
        </View>
      ))}
    </View>
  );
};

const HsLine = ({ hs, city, schoolId }: { hs: string; city: string; schoolId?: string }) => {
  const s = school(schoolId);
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {s ? <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={26} /> : <View style={st.hsDot}><Icon name="graduationcap.fill" size={12} color={C.sub} /></View>}
      <Text style={st.hsText} numberOfLines={1}>{hs} High · {city}</Text>
      {s ? <Icon name="chevron.right" size={11} color={C.sub} /> : null}
    </View>
  );
  return s ? <Press onPress={() => openSchool(s.id)}>{body}</Press> : body;
};

const WinnerRow = ({ w }: { w: PastWinner }) => (
  <View style={st.wRow}>
    <Text style={st.wYear}>{w.year}</Text>
    <View>
      <Avatar uri={photoFor(w.name)} name={w.name} size={46} />
      <Press onPress={() => openCollege(w.college)} haptic={false} style={{ position: 'absolute', right: -6, bottom: -4 }}><CollegeLogo name={w.college} size={22} /></Press>
    </View>
    <View style={{ flex: 1 }}>
      <Text style={st.wName}>{w.name}</Text>
      <HsLine hs={w.hs} city={w.hsCity} schoolId={w.schoolId} />
    </View>
  </View>
);

export default function Heisman() {
  const { heismanPick, set } = useStore();
  const winner = FINALISTS.find((f) => f.id === HEISMAN.winner);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic">
      <View style={st.hero}>
        <LinearGradient colors={['rgba(226,180,92,0.16)', C.surface, C.bg]} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={StyleSheet.absoluteFill} />
        <YardLines width={420} height={260} color="rgba(255,215,140,0.07)" every={24} />
        <Shine width={420} strength={0.12} />
        <Kicker color={BRONZE}>{HEISMAN.ceremonyLabel}</Kicker>
        <Display size={52} style={{ marginTop: 6 }}>{winner ? `${winner.name} wins` : 'Heisman\nWatch'}</Display>
        <Text style={st.heroSub}>{winner ? `${winner.pos} · ${winner.college} · from ${winner.hs}, ${winner.hsCity}` : 'Four finalists in New York. Every one of them started on a Friday night. Pick yours.'}</Text>
        <Countdown />
      </View>

      <Kicker style={st.h}>The finalists</Kicker>
      <View style={{ paddingHorizontal: 16, gap: 14 }}>
        {FINALISTS.map((f, i) => {
          const picked = heismanPick === f.id;
          return (
            <Animated.View key={f.id} entering={FadeInDown.delay(i * 70).springify()} style={[st.card, { borderColor: picked ? BRONZE : alpha(f.color, 0.35) }]}>
              <LinearGradient colors={[alpha(f.color, 0.55), alpha(f.color, 0.08), 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <Text style={st.ghost} numberOfLines={1}>{f.pos}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View>
                  <Avatar uri={photoFor(f.name)} name={f.name} size={76} ring={alpha(f.color, 0.9)} />
                  <Press onPress={() => openCollege(f.college)} style={{ position: 'absolute', right: -6, bottom: -4 }}><CollegeLogo name={f.college} size={30} /></Press>
                </View>
                <View style={{ flex: 1 }}>
                  <Kicker color={C.text}>{f.pos} · {f.college}</Kicker>
                  <Display size={32} style={{ marginTop: 2 }}>{f.name}</Display>
                </View>
              </View>
              <Text style={st.line}>{f.line}</Text>
              <View style={st.stats}>
                {f.stats.map((s) => (
                  <View key={s.label} style={{ flex: 1 }}>
                    <Text style={st.statV}>{s.value}</Text>
                    <Text style={st.statL}>{s.label}</Text>
                  </View>
                ))}
              </View>
              <Text style={st.note}>{f.note}</Text>
              <View style={{ marginTop: 12, gap: 6 }}>
                <HsLine hs={f.hs} city={f.hsCity} schoolId={f.schoolId} />
                {f.path ? <Text style={st.path}>College path: {f.path}</Text> : null}
              </View>
              {!HEISMAN.winner ? (
                <Press
                  onPress={() => { thud(); set({ heismanPick: picked ? undefined : f.id }); }}
                  style={[st.pickBtn, picked && { backgroundColor: BRONZE, borderColor: BRONZE }]}
                >
                  <Icon name={picked ? 'checkmark' : 'trophy'} size={14} color={picked ? '#000' : C.text} />
                  <Text style={[st.pickText, picked && { color: '#000' }]}>{picked ? 'Your pick' : 'Pick to win'}</Text>
                </Press>
              ) : HEISMAN.winner === f.id ? (
                <View style={[st.pickBtn, { backgroundColor: BRONZE, borderColor: BRONZE }]}>
                  <Icon name="trophy.fill" size={14} color="#000" />
                  <Text style={[st.pickText, { color: '#000' }]}>{heismanPick === f.id ? 'Winner. You called it.' : 'Winner'}</Text>
                </View>
              ) : null}
            </Animated.View>
          );
        })}
      </View>

      <Kicker style={st.h}>Texas high schools with a Heisman</Kicker>
      <View style={st.panel}>
        {TEXAS_WINNERS.map((w) => <WinnerRow key={w.year} w={w} />)}
      </View>
      <Text style={st.fact}>11 Heisman winners played high school ball in Texas, from Davey O’Brien in 1938 to Kyler Murray in 2018.</Text>

      <Kicker style={st.h}>Recent winners and where they played high school ball</Kicker>
      <View style={st.panel}>
        {RECENT_WINNERS.map((w) => <WinnerRow key={w.year} w={w} />)}
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 26, gap: 6 }}>
        <Kicker>Sources</Kicker>
        {HEISMAN.sources.map((s) => (
          <Press key={s.url} onPress={() => WebBrowser.openBrowserAsync(s.url)} haptic={false}>
            <Text style={st.src}>{s.label}</Text>
          </Press>
        ))}
        <Text style={st.srcNote}>High schools from each player’s Wikipedia page.</Text>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { marginHorizontal: 16, marginTop: 8, borderRadius: 26, padding: 22, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,215,140,0.25)' },
  heroSub: { color: C.sub, fontSize: 15, lineHeight: 21, marginTop: 10, fontWeight: '600' },
  clock: { color: BRONZE, fontFamily: F.display, fontSize: 36.8, lineHeight: 38.4, fontVariant: ['tabular-nums'] },
  live: { color: C.live, fontWeight: '800', fontSize: 15, marginTop: 16 },
  h: { paddingHorizontal: 20, marginTop: 28, marginBottom: 12 },
  card: { borderRadius: 24, padding: 18, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1 },
  ghost: { position: 'absolute', right: -6, top: -18, fontFamily: F.display, fontSize: 96, color: 'rgba(255,255,255,0.05)' },
  line: { color: C.text, fontSize: 15, lineHeight: 21, marginTop: 14, fontWeight: '600' },
  stats: { flexDirection: 'row', marginTop: 14, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.12)' },
  statV: { color: C.text, fontFamily: F.display, fontSize: 22.4, lineHeight: 24 },
  statL: { color: C.sub, fontSize: 11, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 2 },
  note: { color: C.sub, fontSize: 13.5, lineHeight: 19, marginTop: 12 },
  hsDot: { width: 26, height: 26, borderRadius: 8, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  hsText: { color: C.text, fontSize: 14, fontWeight: '700', flexShrink: 1 },
  path: { color: C.faint, fontSize: 12.5 },
  pickBtn: { marginTop: 16, height: 44, borderRadius: 22, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(255,255,255,0.06)' },
  pickText: { color: C.text, fontWeight: '800', fontSize: 15 },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 20, paddingVertical: 4, borderWidth: StyleSheet.hairlineWidth, borderColor: C.lineSoft },
  wRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 11 },
  wYear: { color: BRONZE, fontFamily: F.display, fontSize: 17.6, width: 46 },
  wName: { color: C.text, fontSize: 16, fontWeight: '800', marginBottom: 4 },
  fact: { color: C.sub, fontSize: 13, lineHeight: 18, paddingHorizontal: 22, marginTop: 10 },
  src: { color: C.gold, fontSize: 13.5, fontWeight: '600' },
  srcNote: { color: C.faint, fontSize: 12, marginTop: 4 },
});
