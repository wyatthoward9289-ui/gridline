import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { GridBg, Wordmark } from '@/components/brand';
import { Display, Field, Icon, Kicker, Press, SchoolLogo } from '@/components/ui';
import { SCHOOLS } from '@/data';
import { shareView } from '@/lib/share-image';
import { useStore, type PlayerCard } from '@/lib/store';
import { C, F, alpha, ink } from '@/lib/theme';

const EMPTY: PlayerCard = { name: '', school: '', pos: '', gradYear: '', gpa: '', film: '', handle: '', forty: '', offers: '' };

export default function Card() {
  const { card, set, position, gradYear } = useStore();
  const c = { ...EMPTY, pos: position ?? '', gradYear: gradYear ?? '', ...card };
  const up = (p: Partial<PlayerCard>) => set({ card: { ...c, ...p } });
  const ref = useRef<any>(null);
  const hs = SCHOOLS.find((s) => s.name.toLowerCase() === c.school.trim().toLowerCase());
  const tint = hs ? ink(hs.colors) : C.gold;
  const qr = c.film.trim() || `${c.name} · ${c.pos} · Class of ${c.gradYear}${c.handle ? ` · ${c.handle}` : ''}`;
  const text = `${c.name || 'Your Name'} | ${c.pos} | Class of ${c.gradYear}\n${c.school}${c.gpa ? `\nGPA ${c.gpa}` : ''}${c.forty ? `\n40: ${c.forty}` : ''}${c.offers ? `\nOffers: ${c.offers}` : ''}${c.film ? `\nFilm: ${c.film}` : ''}${c.handle ? `\n${c.handle}` : ''}`;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <View ref={ref} collapsable={false} style={[st.card, { borderColor: alpha(tint, 0.5) }]}>
        <GridBg width={400} height={560} color={alpha(tint, 0.06)} strong={alpha(tint, 0.12)} />
        <LinearGradient colors={[alpha(tint, 0.28), 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 0.8, y: 0.7 }} style={StyleSheet.absoluteFill} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Kicker color={tint}>Class of {c.gradYear || '20XX'} · {c.pos || 'POS'}</Kicker>
          {hs ? <SchoolLogo id={hs.id} name={hs.name} colors={hs.colors} size={44} /> : null}
        </View>
        <Display size={36} style={{ marginTop: 10 }}>{c.name || 'Your Name'}</Display>
        <Text style={st.school}>{c.school || 'Your High School'}</Text>
        <View style={st.stats}>
          {[['GPA', c.gpa || '—'], ['40', c.forty || '—'], ['OFFERS', c.offers ? String(c.offers.split(',').filter((x) => x.trim()).length) : '0']].map(([l, v]) => (
            <View key={l} style={{ flex: 1 }}>
              <Text style={st.statN}>{v}</Text>
              <Text style={st.statL}>{l}</Text>
            </View>
          ))}
        </View>
        <View style={st.bottom}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={st.scan}>SCAN FOR FILM</Text>
            {c.handle ? <Text style={st.handle}>{c.handle}</Text> : null}
            <View style={{ marginTop: 8 }}><Wordmark size={14} /></View>
          </View>
          <View style={st.qr}><QRCode value={qr} size={96} backgroundColor="#FFFFFF" color="#000000" /></View>
        </View>
      </View>
      <Press onPress={() => shareView(ref, text)} style={st.btn}>
        <Icon name="square.and.arrow.up" size={14} color="#000" />
        <Text style={st.btnT}>Share card</Text>
      </Press>
      <Press onPress={() => router.push('/emails')} style={[st.btn, st.ghost]}>
        <Icon name="envelope.fill" size={14} color={C.text} />
        <Text style={[st.btnT, { color: C.text }]}>Email it to a coach</Text>
      </Press>

      <Kicker style={{ marginTop: 24, marginBottom: 10 }}>Your info</Kicker>
      <View style={{ gap: 12 }}>
        <Field label="Name" value={c.name} onChange={(name) => up({ name })} placeholder="First Last" />
        <Field label="High school" value={c.school} onChange={(school) => up({ school })} placeholder="Westlake" />
        <View style={st.two}>
          <Field label="Position" value={c.pos} onChange={(pos) => up({ pos })} placeholder="WR" style={{ flex: 1 }} />
          <Field label="Class" value={c.gradYear} onChange={(gradYear) => up({ gradYear })} placeholder="2028" keyboard="number-pad" style={{ flex: 1 }} />
        </View>
        <View style={st.two}>
          <Field label="GPA" value={c.gpa} onChange={(gpa) => up({ gpa })} placeholder="3.6" keyboard="decimal-pad" style={{ flex: 1 }} />
          <Field label="40 time" value={c.forty} onChange={(forty) => up({ forty })} placeholder="4.58" keyboard="decimal-pad" style={{ flex: 1 }} />
        </View>
        <Field label="Offers (comma separated)" value={c.offers} onChange={(offers) => up({ offers })} placeholder="Texas State, UTSA" />
        <Field label="Film link (Hudl, YouTube, X)" value={c.film} onChange={(film) => up({ film })} placeholder="https://..." keyboard="url" />
        <Field label="X or Instagram" value={c.handle} onChange={(handle) => up({ handle })} placeholder="@yourhandle" keyboard="email-address" />
      </View>
      <Text style={st.note}>Your card stays on this phone. The QR code opens your film link, so coaches can scan it at camps.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  card: { padding: 20, borderRadius: 20, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1, aspectRatio: 0.72 },
  school: { color: C.sub, fontSize: 15, marginTop: 6, fontWeight: '600' },
  stats: { flexDirection: 'row', marginTop: 22, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  statN: { color: C.text, fontFamily: F.monoBold, fontSize: 22 },
  statL: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6, marginTop: 2 },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 'auto' },
  scan: { color: C.sub, fontFamily: F.monoBold, fontSize: 11, letterSpacing: 1 },
  handle: { color: C.text, fontFamily: F.mono, fontSize: 13 },
  qr: { padding: 8, borderRadius: 12, backgroundColor: '#fff' },
  btn: { marginTop: 12, height: 48, borderRadius: 12, backgroundColor: C.gold, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  btnT: { color: '#000', fontWeight: '700', fontSize: 15 },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.line },
  two: { flexDirection: 'row', gap: 10 },
  note: { color: C.faint, fontSize: 12, lineHeight: 17, marginTop: 16 },
});
