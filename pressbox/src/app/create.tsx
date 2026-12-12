import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';
import { useMemo, useRef, useState } from 'react';
import { Platform, ScrollView, Share, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { Wordmark, YardLines } from '@/components/brand';
import { Chips, CollegeLogo, Display, Icon, Kicker, Press, SchoolLogo, thud } from '@/components/ui';
import { SCHOOLS, school, type School } from '@/data';
import { COLLEGE_NAMES, collegeColor } from '@/data/logo-map';
import { useStore } from '@/lib/store';
import { alpha, C, F, paint } from '@/lib/theme';

const KINDS = ['Offer', 'Committed', 'Game day', 'Stat line'] as const;
type Kind = (typeof KINDS)[number];
const POSITIONS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'EDGE', 'LB', 'CB', 'S', 'ATH', 'K/P'];

const Field = ({ label, value, onChange, placeholder, width }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; width?: number | `${number}%` }) => (
  <View style={{ width: width ?? '100%' }}>
    <Kicker style={{ marginBottom: 6 }}>{label}</Kicker>
    <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.faint} style={st.input} />
  </View>
);

const Picker = <T,>({ label, query, setQuery, items, render, onPick }: { label: string; query: string; setQuery: (s: string) => void; items: T[]; render: (t: T) => React.ReactNode; onPick: (t: T) => void }) => (
  <View>
    <Kicker style={{ marginBottom: 6 }}>{label}</Kicker>
    <TextInput value={query} onChangeText={setQuery} placeholder="Search" placeholderTextColor={C.faint} style={st.input} />
    {query.length > 1 ? (
      <View style={st.results}>
        {items.slice(0, 5).map((t, i) => (
          <Press key={i} onPress={() => { onPick(t); setQuery(''); }} style={st.result}>{render(t)}</Press>
        ))}
      </View>
    ) : null}
  </View>
);

export default function Create() {
  const { width } = useWindowDimensions();
  const { following } = useStore();
  const [kind, setKind] = useState<Kind>('Offer');
  const [name, setName] = useState('');
  const [pos, setPos] = useState('ATH');
  const [cls, setCls] = useState('2027');
  const [hs, setHs] = useState<School | undefined>(() => school(following[0]) ?? school('wl'));
  const [college, setCollege] = useState('Texas');
  const [opp, setOpp] = useState<School | undefined>(() => school('lt'));
  const [when, setWhen] = useState('Friday · 7:30 PM');
  const [stat, setStat] = useState('212 yds · 3 TD');
  const [photo, setPhoto] = useState<string>();
  const [qHs, setQHs] = useState('');
  const [qCol, setQCol] = useState('');
  const [qOpp, setQOpp] = useState('');
  const card = useRef<any>(null);

  const hsHits = useMemo(() => SCHOOLS.filter((s) => s.name.toLowerCase().includes(qHs.toLowerCase())), [qHs]);
  const oppHits = useMemo(() => SCHOOLS.filter((s) => s.name.toLowerCase().includes(qOpp.toLowerCase())), [qOpp]);
  const colHits = useMemo(() => COLLEGE_NAMES.filter((c) => c.toLowerCase().includes(qCol.toLowerCase())), [qCol]);

  const W = Math.min(width - 32, 420);
  const H = W * 1.25;
  const hsColor = hs ? paint(hs.colors) : '#1a1d23';
  const colColor = collegeColor(college) ?? '#1a1d23';
  const main = kind === 'Offer' || kind === 'Committed' ? colColor : hsColor;
  const shown = name.trim() || 'Your Name';

  const pickPhoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 5], quality: 0.9 });
    if (!r.canceled && r.assets[0]) setPhoto(r.assets[0].uri);
  };
  const share = async () => {
    thud();
    try {
      if (Platform.OS !== 'web' && card.current && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(card, { format: 'png', quality: 1, width: 1080, height: 1350 });
        await Sharing.shareAsync(uri, { dialogTitle: 'Share your graphic' });
      } else {
        await Share.share({ message: `${shown} · ${kind}` });
      }
    } catch {}
  };

  const headline =
    kind === 'Offer' ? 'Blessed to receive an offer' : kind === 'Committed' ? 'Committed' : kind === 'Game day' ? 'Game day' : 'Stat line';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 80 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <Text style={st.lead}>Make the graphic you post on X and Instagram. Pick a template, fill it in, and share it in 1080×1350.</Text>
      <Chips items={KINDS} value={kind} onChange={setKind} style={{ paddingVertical: 12 }} />

      {/* The graphic */}
      <View style={{ alignItems: 'center', marginTop: 4 }}>
        <View ref={card} collapsable={false} style={[st.card, { width: W, height: H }]}>
          <LinearGradient colors={[main, alpha(main, 0.55), '#06070A']} locations={[0, 0.5, 1]} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }} style={StyleSheet.absoluteFill} />
          <YardLines width={W} height={H} color="rgba(255,255,255,0.06)" every={W / 14} />
          {photo ? (
            <>
              <Image source={{ uri: photo }} style={[StyleSheet.absoluteFill, { opacity: 0.92 }]} contentFit="cover" />
              <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.25)', 'rgba(6,7,10,0.95)']} locations={[0, 0.45, 0.9]} style={StyleSheet.absoluteFill} />
            </>
          ) : (
            <Text style={[st.ghost, { fontSize: W * 0.5, lineHeight: W * 0.5, top: H * 0.08 }]} numberOfLines={1}>{pos}</Text>
          )}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: W * 0.05 }}>
            <Text style={[st.kicker, { fontSize: W * 0.032 }]}>{kind === 'Offer' || kind === 'Committed' ? `Class of ${cls}` : hs?.name.toUpperCase()}</Text>
            {hs ? <SchoolLogo id={hs.id} name={hs.name} colors={hs.colors} size={W * 0.13} /> : null}
          </View>

          <View style={{ flex: 1 }} />

          <View style={{ padding: W * 0.06 }}>
            {kind === 'Offer' || kind === 'Committed' ? (
              <>
                <CollegeLogo name={college} size={W * 0.26} />
                <Text style={[st.head, { fontSize: W * 0.05, marginTop: W * 0.04 }]}>{headline}</Text>
                {kind === 'Offer' ? <Text style={[st.big, { fontSize: W * 0.12, lineHeight: W * 0.12 }]} numberOfLines={2}>from {college}</Text> : <Text style={[st.big, { fontSize: W * 0.14, lineHeight: W * 0.14 }]} numberOfLines={1}>{college}</Text>}
              </>
            ) : kind === 'Game day' ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: W * 0.04 }}>
                  {hs ? <SchoolLogo id={hs.id} name={hs.name} colors={hs.colors} size={W * 0.22} /> : null}
                  <Text style={[st.big, { fontSize: W * 0.1, color: C.gold }]}>VS</Text>
                  {opp ? <SchoolLogo id={opp.id} name={opp.name} colors={opp.colors} size={W * 0.22} /> : null}
                </View>
                <Text style={[st.big, { fontSize: W * 0.13, lineHeight: W * 0.13, marginTop: W * 0.04 }]}>Game day</Text>
                <Text style={[st.head, { fontSize: W * 0.045 }]}>{opp ? `vs ${opp.name} · ` : ''}{when}</Text>
              </>
            ) : (
              <>
                <Text style={[st.head, { fontSize: W * 0.045 }]}>{opp ? `vs ${opp.name}` : 'This week'}</Text>
                <Text style={[st.big, { fontSize: W * 0.13, lineHeight: W * 0.13, color: C.gold }]} numberOfLines={2}>{stat}</Text>
              </>
            )}
            <View style={st.nameBar}>
              <Text style={[st.name, { fontSize: W * 0.075 }]} numberOfLines={1}>{shown}</Text>
              <Text style={[st.pos, { fontSize: W * 0.035 }]}>{pos} · {cls}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: W * 0.03 }}>
              <Text style={[st.tag, { fontSize: W * 0.03 }]}>{hs ? `${hs.name} ${hs.mascot} · ${hs.city}, ${hs.state}` : ''}</Text>
              <Wordmark size={W * 0.045} />
            </View>
          </View>
        </View>

        <Press onPress={share} style={st.shareBtn}>
          <Icon name="square.and.arrow.up" size={16} color="#000" />
          <Text style={st.shareText}>Share graphic</Text>
        </Press>
      </View>

      {/* Inputs */}
      <View style={st.form}>
        <Field label="Your name" value={name} onChange={setName} placeholder="First Last" />
        <View>
          <Kicker style={{ marginBottom: 6 }}>Position</Kicker>
          <Chips items={POSITIONS} value={pos} onChange={setPos} style={{ marginHorizontal: -16 }} />
        </View>
        <Field label="Class" value={cls} onChange={setCls} width="40%" />
        <Picker label={`Your school${hs ? `: ${hs.name}` : ''}`} query={qHs} setQuery={setQHs} items={hsHits} onPick={setHs}
          render={(s) => (<><SchoolLogo id={s.id} name={s.name} colors={s.colors} size={30} /><Text style={st.resText}>{s.name} · {s.city}, {s.state}</Text></>)} />
        {kind === 'Offer' || kind === 'Committed' ? (
          <Picker label={`College: ${college}`} query={qCol} setQuery={setQCol} items={colHits} onPick={setCollege}
            render={(c) => (<><CollegeLogo name={c} size={30} /><Text style={st.resText}>{c}</Text></>)} />
        ) : (
          <>
            <Picker label={`Opponent${opp ? `: ${opp.name}` : ''}`} query={qOpp} setQuery={setQOpp} items={oppHits} onPick={setOpp}
              render={(s) => (<><SchoolLogo id={s.id} name={s.name} colors={s.colors} size={30} /><Text style={st.resText}>{s.name} · {s.city}, {s.state}</Text></>)} />
            {kind === 'Game day' ? <Field label="When" value={when} onChange={setWhen} /> : <Field label="Your stat line" value={stat} onChange={setStat} />}
          </>
        )}
        <Press onPress={pickPhoto} style={st.photoBtn}>
          <Icon name="photo" size={16} color={C.text} />
          <Text style={{ color: C.text, fontWeight: '800' }}>{photo ? 'Change your photo' : 'Add your own photo'}</Text>
        </Press>
        {photo ? <Press onPress={() => setPhoto(undefined)}><Text style={{ color: C.sub, textAlign: 'center' }}>Remove photo</Text></Press> : null}
        <Display size={16} color={C.faint} style={{ textAlign: 'center', marginTop: 6 }}>Only post offers you really got.</Display>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 15, lineHeight: 21, paddingHorizontal: 20, paddingTop: 8 },
  card: { borderRadius: 26, overflow: 'hidden', backgroundColor: '#06070A' },
  ghost: { position: 'absolute', left: -8, color: 'rgba(255,255,255,0.07)', fontFamily: F.display },
  kicker: { color: 'rgba(255,255,255,0.85)', fontWeight: '900', letterSpacing: 2 },
  head: { color: 'rgba(255,255,255,0.9)', fontWeight: '800', letterSpacing: 0.4, textTransform: 'uppercase' },
  big: { color: '#fff', fontFamily: F.display, textTransform: 'uppercase' },
  nameBar: { marginTop: 14, paddingTop: 12, borderTopWidth: 2, borderTopColor: C.gold },
  name: { color: '#fff', fontFamily: F.display, textTransform: 'uppercase' },
  pos: { color: C.gold, fontWeight: '900', letterSpacing: 1.5, marginTop: 2 },
  tag: { color: 'rgba(255,255,255,0.7)', fontWeight: '700', flexShrink: 1 },
  shareBtn: { marginTop: 16, height: 50, paddingHorizontal: 26, borderRadius: 25, backgroundColor: C.gold, flexDirection: 'row', alignItems: 'center', gap: 8 },
  shareText: { color: '#000', fontWeight: '900', fontSize: 16 },
  form: { padding: 16, gap: 16, marginTop: 10 },
  input: { backgroundColor: C.surface, borderRadius: 14, height: 48, paddingHorizontal: 14, color: C.text, fontSize: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  results: { marginTop: 6, backgroundColor: C.surface, borderRadius: 14, overflow: 'hidden' },
  result: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 },
  resText: { color: C.text, fontWeight: '700', flexShrink: 1 },
  photoBtn: { height: 48, borderRadius: 24, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
