import * as Notifications from 'expo-notifications';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInRight, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GridBg, Mark, Wordmark } from '@/components/brand';
import { Display, Icon, Kicker, Press, SchoolLogo, thud } from '@/components/ui';
import { SCHOOLS, STATE_NAME } from '@/data';
import { saveAccent } from '@/lib/accent';
import { restartApp } from '@/lib/restart';
import { ROLES, TODAY_SECTIONS, sectionOrder } from '@/lib/sections';
import { useStore, type Role } from '@/lib/store';
import { ACCENTS, C, F, alpha, ink, onColor } from '@/lib/theme';

const STATES = Object.entries(SCHOOLS.reduce<Record<string, number>>((m, s) => ((m[s.state] = (m[s.state] ?? 0) + 1), m), {}))
  .sort((a, b) => b[1] - a[1])
  .map(([s]) => s);
const YEARS = ['2027', '2028', '2029', '2030'];
const POS = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'EDGE', 'LB', 'CB', 'S', 'ATH', 'K/P'];
const STEPS = ['You', 'Home', 'Teams', 'Look', 'Today', 'Alerts'];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const store = useStore();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const [step, setStep] = useState(edit ? 1 : 0);
  const [role, setRole] = useState<Role>(store.role ?? 'player');
  const [year, setYear] = useState(store.gradYear ?? '2028');
  const [pos, setPos] = useState(store.position ?? 'ATH');
  const [st8, setSt8] = useState(store.homeState || 'TX');
  const [picked, setPicked] = useState<string[]>(store.following);
  const [accent, setAccent] = useState(C.gold);
  const [hidden, setHidden] = useState<string[]>(store.hidden ?? []);
  const [alerts, setAlerts] = useState(store.alerts ?? true);
  const schools = useMemo(() => SCHOOLS.filter((s) => s.state === st8).sort((a, b) => (a.ranks.find((r) => r.scope !== 'National')?.rank ?? 99) - (b.ranks.find((r) => r.scope !== 'National')?.rank ?? 99)), [st8]);

  const finish = () => {
    thud();
    const changed = accent.toLowerCase() !== C.gold.toLowerCase();
    store.set({ onboarded: true, welcome2: true, homeState: st8, following: picked, role, gradYear: year, position: pos, hidden, alerts });
    if (changed) saveAccent(accent);
    // Always leave the welcome flow first, so a failed restart can never trap you here.
    try {
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch {
      router.replace('/');
    }
    if (alerts) {
      try {
        Notifications.requestPermissionsAsync().catch(() => {});
      } catch {}
    }
    if (changed) setTimeout(restartApp, 600);
  };
  const next = () => (step === STEPS.length ? finish() : setStep(step + 1));

  if (step === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <GridBg width={width} height={height} step={28} />
        <LinearGradient colors={['transparent', alpha(C.bg, 0.6), C.bg]} locations={[0, 0.45, 0.8]} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={[alpha(accent, 0.18), 'transparent']} start={{ x: 1, y: 0 }} end={{ x: 0.3, y: 0.5 }} style={StyleSheet.absoluteFill} />
        <View style={{ flex: 1, justifyContent: 'flex-end', padding: 24, paddingBottom: insets.bottom + 24 }}>
          <Animated.View entering={FadeInUp.duration(500)}><Mark size={64} /></Animated.View>
          <Animated.View entering={FadeInUp.delay(100).duration(500)} style={{ marginTop: 20 }}><Wordmark size={48} /></Animated.View>
          <Animated.View entering={FadeInUp.delay(200).duration(500)}>
            <Display size={26} color={C.sub} style={{ marginTop: 8 }}>The best seat in high school football.</Display>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(320).duration(500)} style={st.specs}>
            {[
              [String(SCHOOLS.length), 'ranked programs'],
              ['1,664', '2027 recruits'],
              ['51', 'NIL states'],
            ].map(([n, l]) => (
              <View key={l} style={{ flex: 1 }}>
                <Text style={[st.specN, { color: accent }]}>{n}</Text>
                <Text style={st.specL}>{l}</Text>
              </View>
            ))}
          </Animated.View>
          <Text style={st.welcomeLead}>Takes 30 seconds. Tell us who you are and Pressbox builds your app around it.</Text>
          <Press onPress={() => setStep(1)} style={[st.cta, { backgroundColor: accent }]}>
            <Text style={[st.ctaText, { color: onColor(accent) }]}>Build my Pressbox</Text>
            <Icon name="arrow.right" size={14} color={onColor(accent)} />
          </Press>
        </View>
      </View>
    );
  }

  const Head = ({ title, lead }: { title: string; lead: string }) => (
    <View style={{ paddingHorizontal: 24 }}>
      <View style={st.progress}>
        {STEPS.map((s, i) => (
          <View key={s} style={[st.seg, { backgroundColor: i < step ? accent : C.line }]} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
        <Kicker color={accent}>{String(step).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')} · {STEPS[step - 1]}</Kicker>
        {step > 1 || edit ? (
          <Press onPress={() => (step > 1 ? setStep(step - 1) : router.back())} hitSlop={10}>
            <Text style={st.back}>{step > 1 ? 'BACK' : 'CLOSE'}</Text>
          </Press>
        ) : null}
      </View>
      <Display size={32} style={{ marginTop: 10 }}>{title}</Display>
      <Text style={st.lead}>{lead}</Text>
    </View>
  );
  const Footer = ({ label }: { label: string }) => (
    <View style={[st.footer, { paddingBottom: insets.bottom + 14 }]}>
      <Press onPress={next} style={[st.cta, { backgroundColor: accent, marginTop: 12 }]}>
        <Text style={[st.ctaText, { color: onColor(accent) }]}>{label}</Text>
        <Icon name="arrow.right" size={14} color={onColor(accent)} />
      </Press>
    </View>
  );
  const chip = (on: boolean) => [st.chip, on && { borderColor: accent, backgroundColor: alpha(accent, 0.14) }];
  const chipT = (on: boolean) => [st.chipT, on && { color: accent }];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 12 }}>
      {step === 1 ? (
        <Animated.View key="1" entering={FadeInRight.duration(220)} style={{ flex: 1 }}>
          <Head title="Who are you?" lead="This sets what Pressbox shows first. You can change it any time." />
          <ScrollView contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 160 }}>
            {ROLES.map((r) => {
              const on = role === r.id;
              return (
                <Press key={r.id} onPress={() => setRole(r.id)} scaleTo={0.98} style={[st.role, on && { borderColor: accent, backgroundColor: alpha(accent, 0.08) }]}>
                  <View style={[st.roleIcon, on && { borderColor: accent }]}><Icon name={r.icon as never} size={18} color={on ? accent : C.sub} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={st.roleH}>{r.label}</Text>
                    <Text style={st.roleB}>{r.blurb}</Text>
                  </View>
                  <View style={[st.radio, on && { borderColor: accent }]}>{on ? <View style={[st.radioIn, { backgroundColor: accent }]} /> : null}</View>
                </Press>
              );
            })}
            {role === 'player' ? (
              <Animated.View entering={FadeIn} style={{ marginTop: 10, gap: 10 }}>
                <Kicker>Class of</Kicker>
                <View style={st.wrap}>{YEARS.map((y) => <Press key={y} onPress={() => setYear(y)} style={chip(year === y)}><Text style={chipT(year === y)}>{y}</Text></Press>)}</View>
                <Kicker style={{ marginTop: 6 }}>Position</Kicker>
                <View style={st.wrap}>{POS.map((p) => <Press key={p} onPress={() => setPos(p)} style={chip(pos === p)}><Text style={chipT(pos === p)}>{p}</Text></Press>)}</View>
              </Animated.View>
            ) : null}
          </ScrollView>
          <Footer label="Continue" />
        </Animated.View>
      ) : null}

      {step === 2 ? (
        <Animated.View key="2" entering={FadeInRight.duration(220)} style={{ flex: 1 }}>
          <Head title="Where's home?" lead="Your state's rankings, recruits, playoffs and NIL rules show up first." />
          <ScrollView contentContainerStyle={[st.wrap, { padding: 20, paddingBottom: 160 }]}>
            {STATES.map((s) => (
              <Press key={s} onPress={() => setSt8(s)} scaleTo={0.92} style={[st.state, st8 === s && { borderColor: accent, backgroundColor: alpha(accent, 0.12) }]}>
                <Text style={[st.stateCode, st8 === s && { color: accent }]}>{s}</Text>
                <Text style={st.stateName} numberOfLines={1}>{STATE_NAME[s] ?? s}</Text>
              </Press>
            ))}
          </ScrollView>
          <Footer label={`Continue with ${STATE_NAME[st8] ?? st8}`} />
        </Animated.View>
      ) : null}

      {step === 3 ? (
        <Animated.View key="3" entering={FadeInRight.duration(220)} style={{ flex: 1 }}>
          <Head title="Follow your teams" lead="Their games, rank moves and recruits land on Today." />
          <ScrollView contentContainerStyle={[st.wrap, { padding: 20, paddingBottom: 160 }]}>
            {schools.map((s) => {
              const on = picked.includes(s.id);
              return (
                <Press key={s.id} onPress={() => setPicked((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]))} style={[st.team, on && { borderColor: ink(s.colors), backgroundColor: alpha(ink(s.colors), 0.14) }]}>
                  <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={48} />
                  <Text style={st.teamName} numberOfLines={2}>{s.name}</Text>
                  {on ? <View style={[st.check, { backgroundColor: accent }]}><Icon name="checkmark" size={11} color={onColor(accent)} /></View> : null}
                </Press>
              );
            })}
          </ScrollView>
          <Footer label={picked.length ? `Follow ${picked.length}` : 'Skip for now'} />
        </Animated.View>
      ) : null}

      {step === 4 ? (
        <Animated.View key="4" entering={FadeInRight.duration(220)} style={{ flex: 1 }}>
          <Head title="Make it yours" lead="Pick the accent color for buttons, highlights and the tab bar." />
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 160 }}>
            <View style={st.preview}>
              <GridBg width={width} height={200} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={[st.pulse, { backgroundColor: accent }]} />
                <Kicker color={accent}>Preview</Kicker>
              </View>
              <Display size={26} style={{ marginTop: 10 }}>State finals</Display>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                <View style={[st.pvBtn, { backgroundColor: accent }]}><Text style={{ color: onColor(accent), fontWeight: '700' }}>Brackets</Text></View>
                <View style={[st.pvPill, { borderColor: alpha(accent, 0.5), backgroundColor: alpha(accent, 0.12) }]}>
                  <Icon name="house.fill" size={14} color={accent} />
                  <Text style={{ color: accent, fontFamily: F.monoBold, fontSize: 11 }}>Today</Text>
                </View>
              </View>
            </View>
            <View style={[st.wrap, { marginTop: 18 }]}>
              {ACCENTS.map(([name, hex]) => {
                const on = accent.toLowerCase() === hex.toLowerCase();
                return (
                  <Press key={hex} onPress={() => setAccent(hex)} scaleTo={0.92} style={[st.swatch, on && { borderColor: hex }]}>
                    <View style={[st.dot, { backgroundColor: hex }]} />
                    <Text style={[st.swatchT, on && { color: C.text }]}>{name}</Text>
                  </Press>
                );
              })}
            </View>
            {accent !== C.gold ? <Text style={st.note}>Pressbox reloads once at the end to apply the new color. If it doesn't, close and reopen the app.</Text> : null}
          </ScrollView>
          <Footer label="Continue" />
        </Animated.View>
      ) : null}

      {step === 5 ? (
        <Animated.View key="5" entering={FadeInRight.duration(220)} style={{ flex: 1 }}>
          <Head title="Build your Today" lead={`Ordered for a ${ROLES.find((r) => r.id === role)?.label.toLowerCase()}. Turn off anything you don't want.`} />
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 160 }}>
            <View style={st.panel}>
              {sectionOrder(role).map((k, i) => {
                const meta = TODAY_SECTIONS.find((s) => s[0] === k)!;
                const on = !hidden.includes(k);
                return (
                  <View key={k} style={[st.secRow, i > 0 && st.line]}>
                    <Text style={[st.secIdx, { color: on ? accent : C.faint }]}>{String(i + 1).padStart(2, '0')}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[st.secH, !on && { color: C.faint }]}>{meta[1]}</Text>
                      <Text style={st.secB}>{meta[2]}</Text>
                    </View>
                    <Switch value={on} onValueChange={(v) => setHidden((h) => (v ? h.filter((x) => x !== k) : [...h, k]))} trackColor={{ true: accent, false: C.line }} thumbColor="#fff" />
                  </View>
                );
              })}
            </View>
          </ScrollView>
          <Footer label="Continue" />
        </Animated.View>
      ) : null}

      {step === 6 ? (
        <Animated.View key="6" entering={FadeInRight.duration(220)} style={{ flex: 1 }}>
          <Head title="Stay in the loop" lead="Game-time reminders for the teams you follow and the games you save. Nothing else." />
          <View style={{ padding: 20 }}>
            <View style={[st.panel, { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
              <View style={[st.roleIcon, { borderColor: accent }]}><Icon name="bell.fill" size={18} color={accent} /></View>
              <View style={{ flex: 1 }}>
                <Text style={st.roleH}>Game reminders</Text>
                <Text style={st.roleB}>One hour before kickoff</Text>
              </View>
              <Switch value={alerts} onValueChange={setAlerts} trackColor={{ true: accent, false: C.line }} thumbColor="#fff" />
            </View>
            <View style={[st.summary, { borderColor: alpha(accent, 0.4) }]}>
              <Kicker color={accent}>Your Pressbox</Kicker>
              {[
                ['Role', `${ROLES.find((r) => r.id === role)?.label}${role === 'player' ? ` · ${pos} · ${year}` : ''}`],
                ['Home', STATE_NAME[st8] ?? st8],
                ['Following', picked.length ? `${picked.length} teams` : 'None yet'],
                ['Today', `${TODAY_SECTIONS.length - hidden.length} sections`],
              ].map(([k, v]) => (
                <View key={k} style={st.sumRow}>
                  <Text style={st.sumK}>{k.toUpperCase()}</Text>
                  <Text style={st.sumV}>{v}</Text>
                </View>
              ))}
            </View>
          </View>
          <Footer label={edit ? 'Save changes' : 'Enter Pressbox'} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  specs: { flexDirection: 'row', marginTop: 26, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  specN: { fontFamily: F.monoBold, fontSize: 22 },
  specL: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.5, marginTop: 3, textTransform: 'uppercase' },
  welcomeLead: { color: C.sub, fontSize: 14.5, lineHeight: 21, marginTop: 20 },
  cta: { marginTop: 22, height: 54, borderRadius: 14, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  progress: { flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 3, borderRadius: 2 },
  back: { color: C.sub, fontFamily: F.mono, fontSize: 11, letterSpacing: 0.6 },
  lead: { color: C.sub, fontSize: 14.5, lineHeight: 21, marginTop: 8 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, backgroundColor: alpha(C.bg, 0.94), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  role: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  roleIcon: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  roleH: { color: C.text, fontSize: 16, fontWeight: '700' },
  roleB: { color: C.sub, fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  radioIn: { width: 10, height: 10, borderRadius: 5 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, height: 34, borderRadius: 8, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, justifyContent: 'center' },
  chipT: { color: C.sub, fontFamily: F.monoBold, fontSize: 12 },
  state: { width: '31%', flexGrow: 1, borderRadius: 12, padding: 12, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  stateCode: { color: C.text, fontFamily: F.monoBold, fontSize: 18 },
  stateName: { color: C.sub, fontSize: 12, marginTop: 4 },
  team: { width: '31%', flexGrow: 1, maxWidth: '32%', borderRadius: 14, padding: 12, backgroundColor: C.surface, alignItems: 'center', borderWidth: 1, borderColor: C.line, minHeight: 120 },
  teamName: { color: C.text, fontSize: 12.5, fontWeight: '600', textAlign: 'center', marginTop: 10 },
  check: { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  preview: { padding: 18, borderRadius: 16, overflow: 'hidden', backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  pulse: { width: 6, height: 6, borderRadius: 3 },
  pvBtn: { paddingHorizontal: 14, height: 38, borderRadius: 10, justifyContent: 'center' },
  pvPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 38, borderRadius: 19, borderWidth: 1 },
  swatch: { width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  dot: { width: 22, height: 22, borderRadius: 11 },
  swatchT: { color: C.sub, fontSize: 14, fontWeight: '600' },
  note: { color: C.faint, fontSize: 12.5, marginTop: 14, lineHeight: 18 },
  panel: { backgroundColor: C.surface, borderRadius: 16, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  secRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 11 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  secIdx: { fontFamily: F.monoBold, fontSize: 12, width: 20 },
  secH: { color: C.text, fontSize: 15, fontWeight: '600' },
  secB: { color: C.faint, fontSize: 12, marginTop: 1 },
  summary: { marginTop: 16, padding: 16, borderRadius: 16, borderWidth: 1, backgroundColor: C.surface, gap: 10 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumK: { color: C.faint, fontFamily: F.mono, fontSize: 11, letterSpacing: 0.6 },
  sumV: { color: C.text, fontSize: 14, fontWeight: '600' },
});
