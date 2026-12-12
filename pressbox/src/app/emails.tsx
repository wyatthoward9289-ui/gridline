import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Chips, Display, Field, Icon, Kicker, Press, thud } from '@/components/ui';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';

type T = 'Intro' | 'Camp follow-up' | 'After an offer' | 'Junior Day';
const build = (t: T, v: Record<string, string>) => {
  const me = `${v.name || '[Your name]'}, ${v.pos || '[position]'}, Class of ${v.year || '[year]'}, ${v.school || '[high school]'}`;
  const facts = [v.gpa && `GPA: ${v.gpa}`, v.forty && `40: ${v.forty}`, v.film && `Film: ${v.film}`, v.handle && `X/IG: ${v.handle}`].filter(Boolean).join('\n');
  const coach = v.coach ? `Coach ${v.coach}` : 'Coach';
  const college = v.college || '[College]';
  const sign = `\n\nThank you,\n${v.name || '[Your name]'}\n${facts}`;
  switch (t) {
    case 'Intro':
      return { subject: `${v.year || ''} ${v.pos || ''} ${v.name || ''} | ${v.school || ''}`.replace(/\s+/g, ' ').trim(), body: `${coach},\n\nMy name is ${me}. I'm very interested in ${college} football and wanted to introduce myself. My latest film is linked below, and my head coach can speak to my work ethic.\n\nI'd love to know what you look for at my position and whether you'll be at any camps I could attend.${sign}` };
    case 'Camp follow-up':
      return { subject: `Thank you from ${v.name || '[name]'} | ${college} camp`, body: `${coach},\n\nThank you for coaching me at the ${college} camp. I learned a lot and enjoyed competing in front of your staff. I'm ${me}.\n\nI'd appreciate any feedback on what I should work on, and I'll keep you updated with new film.${sign}` };
    case 'After an offer':
      return { subject: `Thank you for the offer | ${v.name || '[name]'}`, body: `${coach},\n\nThank you for the offer from ${college}. It means a lot to me and my family. I'm excited to learn more about the program and plan a visit soon.${sign}` };
    default:
      return { subject: `Junior Day | ${v.name || '[name]'} | ${v.year || ''} ${v.pos || ''}`, body: `${coach},\n\nI'm ${me}. I'd love to attend ${college}'s Junior Day and see the campus and facilities. Please let me know how to register.${sign}` };
  }
};

export default function Emails() {
  const { card, position, gradYear } = useStore();
  const [t, setT] = useState<T>('Intro');
  const [coach, setCoach] = useState('');
  const [college, setCollege] = useState('');
  const [to, setTo] = useState('');
  const [copied, setCopied] = useState(false);
  const v = { name: card?.name ?? '', pos: card?.pos || position || '', year: card?.gradYear || gradYear || '', school: card?.school ?? '', gpa: card?.gpa ?? '', forty: card?.forty ?? '', film: card?.film ?? '', handle: card?.handle ?? '', coach, college };
  const mail = build(t, v);
  const copy = async () => {
    thud();
    await Clipboard.setStringAsync(`Subject: ${mail.subject}\n\n${mail.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const open = () => Linking.openURL(`mailto:${encodeURIComponent(to.trim())}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`).catch(() => {});
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingVertical: 16, paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <View style={{ paddingHorizontal: 16 }}>
        <Kicker color={C.gold}>Coach emails</Kicker>
        <Display size={30} style={{ marginTop: 8 }}>Get on the radar.</Display>
        <Text style={st.lead}>Short, respectful emails college coaches actually read. They fill in from your player card.</Text>
      </View>
      <Chips items={['Intro', 'Camp follow-up', 'After an offer', 'Junior Day'] as T[]} value={t} onChange={setT} style={{ marginTop: 16 }} />
      <View style={{ paddingHorizontal: 16, gap: 12, marginTop: 16 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Field label="Coach last name" value={coach} onChange={setCoach} placeholder="Sarkisian" style={{ flex: 1 }} />
          <Field label="College" value={college} onChange={setCollege} placeholder="Texas" style={{ flex: 1 }} />
        </View>
        <Field label="Coach email (optional)" value={to} onChange={setTo} placeholder="coach@school.edu" keyboard="email-address" />
        {!card?.name ? <Text style={st.warn}>Tip: fill out your player card first so your name, stats and film link drop in.</Text> : null}
        <Animated.View key={t} entering={FadeIn.duration(150)} style={st.preview}>
          <Text style={st.subj}>SUBJECT</Text>
          <Text style={st.subject}>{mail.subject}</Text>
          <View style={st.line} />
          <Text style={st.body}>{mail.body}</Text>
        </Animated.View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Press onPress={copy} style={[st.btn, st.ghost]}>
            <Icon name={copied ? 'checkmark' : 'doc.on.doc'} size={14} color={C.text} />
            <Text style={[st.btnT, { color: C.text }]}>{copied ? 'Copied' : 'Copy'}</Text>
          </Press>
          <Press onPress={open} style={[st.btn, { flex: 1.5 }]}>
            <Icon name="envelope.fill" size={14} color="#000" />
            <Text style={st.btnT}>Open in Mail</Text>
          </Press>
        </View>
        <Text style={st.note}>Nothing is sent from Pressbox. Mail opens with the email filled in, and you hit send.</Text>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 8 },
  warn: { color: C.gold, fontSize: 12.5 },
  preview: { padding: 16, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  subj: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6 },
  subject: { color: C.text, fontSize: 15, fontWeight: '700', marginTop: 4 },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: C.line, marginVertical: 12 },
  body: { color: C.sub, fontSize: 14, lineHeight: 21 },
  btn: { flex: 1, height: 48, borderRadius: 12, backgroundColor: C.gold, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  btnT: { color: '#000', fontWeight: '700', fontSize: 15 },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.line },
  note: { color: C.faint, fontSize: 12, lineHeight: 17 },
});
