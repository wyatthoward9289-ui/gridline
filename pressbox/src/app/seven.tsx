import { createEventInCalendarAsync } from 'expo-calendar/legacy';
import { LinearGradient } from 'expo-linear-gradient';
import { GridBg } from '@/components/brand';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Shine } from '@/components/shine';
import { openSchool } from '@/components/rows';
import { Chips, Display, Icon, Kicker, Press, SchoolLogo } from '@/components/ui';
import { daysUntil, school, todayIso } from '@/data';
import { OT7, PYLON_2027, SEVEN_SOURCES, TX_STATE_7ON7 } from '@/data/seven';
import { C, F } from '@/lib/theme';

const NEON = '#C6FF3D';
const VIOLET = '#7A3CFF';

const fmt = (a: string, b: string) => {
  const s = new Date(`${a}T12:00:00`);
  const e = new Date(`${b}T12:00:00`);
  const m = s.toLocaleDateString('en-US', { month: 'short' });
  return s.getMonth() === e.getMonth() ? `${m} ${s.getDate()}–${e.getDate()}` : `${m} ${s.getDate()} – ${e.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
};

export default function Seven() {
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<'All stops' | 'Texas'>('All stops');
  const today = todayIso();
  const upcoming = PYLON_2027.filter((s) => s.end >= today);
  const next = upcoming[0];
  const stops = PYLON_2027.filter((s) => filter === 'All stops' || s.tx);
  const champ = school(TX_STATE_7ON7.runnerId);
  const prev = school(TX_STATE_7ON7.prevChampId);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic">
      {/* Hero */}
      <View style={st.hero}>
        <GridBg width={420} height={420} color="rgba(198,255,61,0.05)" strong="rgba(198,255,61,0.1)" />
        <LinearGradient colors={['rgba(198,255,61,0)', 'rgba(198,255,61,0.12)']} start={{ x: 0.3, y: 0.3 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Shine width={width} strength={0.12} />
        <Text style={st.heroBig}>7ON7</Text>
        <Text style={st.heroSub}>No pads. No linemen. Just routes, coverage and the whole recruiting world watching.</Text>
        {next ? (
          <View style={st.nextBox}>
            <View style={{ flex: 1 }}>
              <Kicker color={NEON}>Next Pylon stop</Kicker>
              <Text style={st.nextCity}>{next.city}</Text>
              <Text style={st.nextDate}>{fmt(next.start, next.end)}, 2027{next.note ? ` · ${next.note}` : ''}</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={st.nextDays}>{Math.max(0, daysUntil(next.start))}</Text>
              <Kicker color={C.text}>days</Kicker>
            </View>
          </View>
        ) : null}
      </View>

      {/* Texas state */}
      <Kicker style={st.h}>Texas State 7on7 Championships</Kicker>
      <Animated.View entering={FadeInDown.springify()} style={st.card}>
        <LinearGradient colors={['rgba(198,255,61,0.10)', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Kicker color={NEON}>{TX_STATE_7ON7.edition} · Division I</Kicker>
        <Display size={38} style={{ marginTop: 6 }}>{TX_STATE_7ON7.d1Champ}</Display>
        <Text style={st.body}>Won the {TX_STATE_7ON7.d1Field}-team Division I bracket, beating {TX_STATE_7ON7.d1Runner} {TX_STATE_7ON7.d1Score} in the final.</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          {champ ? (
            <Press onPress={() => openSchool(champ.id)} style={st.teamChip}>
              <SchoolLogo id={champ.id} name={champ.name} colors={champ.colors} size={30} />
              <Text style={st.chipText}>{champ.name} · runner-up</Text>
            </Press>
          ) : null}
          {prev ? (
            <Press onPress={() => openSchool(prev.id)} style={st.teamChip}>
              <SchoolLogo id={prev.id} name={prev.name} colors={prev.colors} size={30} />
              <Text style={st.chipText}>{prev.name} · 2025 champ</Text>
            </Press>
          ) : null}
        </View>
        <View style={st.factRow}>
          <Icon name="mappin.and.ellipse" size={14} color={C.sub} />
          <Text style={st.fact}>{TX_STATE_7ON7.place} · {TX_STATE_7ON7.when}</Text>
        </View>
      </Animated.View>

      {/* OT7 */}
      <Kicker style={st.h}>OT7 · Season {OT7.season}</Kicker>
      <Animated.View entering={FadeInDown.delay(60).springify()} style={[st.card, { borderColor: 'rgba(122,60,255,0.45)' }]}>
        <LinearGradient colors={['rgba(198,255,61,0.08)', 'rgba(5,6,7,0)']} start={{ x: 0, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
        <Display size={30}>Championship weekend</Display>
        <Text style={st.body}>{OT7.finals} · {OT7.place}</Text>
        <Text style={[st.body, { color: NEON, fontWeight: '800' }]}>Aired on {OT7.tv}</Text>
        <View style={st.teamGrid}>
          {OT7.teams.map((t, i) => (
            <View key={t} style={st.otTeam}>
              <Text style={st.otSeed}>{String(i + 1).padStart(2, '0')}</Text>
              <Text style={st.otName} numberOfLines={1}>{t}</Text>
            </View>
          ))}
        </View>
        {OT7.notes.map((n) => (
          <View key={n} style={st.factRow}>
            <View style={st.dot} />
            <Text style={st.fact}>{n}</Text>
          </View>
        ))}
      </Animated.View>

      {/* Pylon */}
      <Kicker style={st.h}>Pylon 7on7 · 2027 Legacy Tour</Kicker>
      <Chips items={['All stops', 'Texas'] as const} value={filter} onChange={setFilter} style={{ marginBottom: 10 }} />
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        {stops.map((s, i) => {
          const past = s.end < today;
          const big = s.note === 'National Championship';
          return (
            <Animated.View key={s.city + s.start} entering={FadeInDown.delay(i * 25)} style={[st.stop, big && { borderColor: NEON, backgroundColor: 'rgba(198,255,61,0.07)' }, past && { opacity: 0.45 }]}>
              <View style={st.stopDate}>
                <Text style={st.stopMon}>{new Date(`${s.start}T12:00:00`).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</Text>
                <Text style={st.stopDay}>{new Date(`${s.start}T12:00:00`).getDate()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.stopCity}>{s.city}</Text>
                <Text style={st.stopMeta}>{fmt(s.start, s.end)}{s.venue ? ` · ${s.venue}` : ''}{s.note ? ` · ${s.note}` : ''}</Text>
              </View>
              {Platform.OS !== 'web' ? (
                <Press
                  onPress={() =>
                    createEventInCalendarAsync({
                      title: `Pylon 7on7 · ${s.city}`,
                      startDate: new Date(`${s.start}T08:00:00`),
                      endDate: new Date(`${s.end}T18:00:00`),
                      allDay: true,
                      location: s.venue ? `${s.venue}, ${s.city}` : s.city,
                      notes: 'via Pressbox',
                    }).catch(() => {})
                  }
                  style={st.cal}
                >
                  <Icon name="calendar.badge.plus" size={15} color={big ? NEON : C.sub} />
                </Press>
              ) : null}
            </Animated.View>
          );
        })}
      </View>
      <Text style={st.note}>Every Pylon game streams live on BallerTV. Divisions run 8U to 18U and vary by stop, so check registration for each event.</Text>

      <View style={{ paddingHorizontal: 20, marginTop: 26, gap: 6 }}>
        <Kicker>Sources</Kicker>
        {SEVEN_SOURCES.map((s) => (
          <Press key={s.url} onPress={() => WebBrowser.openBrowserAsync(s.url)} haptic={false}>
            <Text style={{ color: C.gold, fontSize: 13.5 }}>{s.label}</Text>
          </Press>
        ))}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { marginHorizontal: 16, marginTop: 8, borderRadius: 28, padding: 22, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(198,255,61,0.25)' },
  heroBig: { color: NEON, fontFamily: F.display, fontSize: 88, lineHeight: 83.2, letterSpacing: -0.4, fontStyle: 'italic' },
  heroSub: { color: C.text, fontSize: 15.5, lineHeight: 21, fontWeight: '600', marginTop: 6 },
  nextBox: { marginTop: 18, flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.15)' },
  nextCity: { color: C.text, fontFamily: F.display, fontSize: 22.4, lineHeight: 24, marginTop: 4, textTransform: 'uppercase' },
  nextDate: { color: C.sub, fontSize: 13, fontWeight: '700', marginTop: 2 },
  nextDays: { color: NEON, fontFamily: F.display, fontSize: 38.4, lineHeight: 40 },
  h: { paddingHorizontal: 20, marginTop: 28, marginBottom: 12 },
  card: { marginHorizontal: 16, borderRadius: 24, padding: 18, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1, borderColor: 'rgba(198,255,61,0.3)' },
  body: { color: C.sub, fontSize: 14.5, lineHeight: 20, marginTop: 6, fontWeight: '600' },
  teamChip: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, paddingRight: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.06)' },
  chipText: { color: C.text, fontWeight: '800', fontSize: 13 },
  factRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 10 },
  fact: { color: C.sub, fontSize: 13, lineHeight: 18, flex: 1 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: NEON, marginTop: 7 },
  teamGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, marginBottom: 4 },
  otTeam: { width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.35)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(122,60,255,0.5)' },
  otSeed: { color: VIOLET, fontFamily: F.display, fontSize: 14.4 },
  otName: { color: C.text, fontWeight: '800', fontSize: 14, flexShrink: 1 },
  stop: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 18, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  stopDate: { width: 52, height: 56, borderRadius: 14, backgroundColor: 'rgba(122,60,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  stopMon: { color: NEON, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  stopDay: { color: C.text, fontFamily: F.display, fontSize: 20.8, lineHeight: 22.4 },
  stopCity: { color: C.text, fontSize: 16, fontWeight: '800' },
  stopMeta: { color: C.sub, fontSize: 12.5, marginTop: 2 },
  cal: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  note: { color: C.faint, fontSize: 12.5, lineHeight: 18, paddingHorizontal: 22, marginTop: 12 },
});
