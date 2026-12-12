import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Display, Hairline, Kicker, Pill, Press } from '@/components/ui';
import { daysUntil, db, fmtDate, fmtShort, todayIso } from '@/data';
import { C, F } from '@/lib/theme';

const KIND_COLOR: Record<string, string> = { Dead: '#FF453A', Quiet: '#8E8E93', Contact: '#34C759', Evaluation: '#0A84FF' };

export default function Calendar() {
  const today = todayIso();
  const upcoming = [...db.keyDates].filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const events = [...db.allStar, ...db.camps].filter((c) => c.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 80 }} contentInsetAdjustmentBehavior="automatic">
      <Display size={24} style={st.h}>NCAA Division I periods</Display>
      <View style={st.panel}>
        {db.periods.map((p, i) => {
          const now = today >= p.start && today <= p.end;
          return (
            <View key={p.start}>
              {i > 0 ? <Hairline inset={16} /> : null}
              <View style={[st.row, now && { backgroundColor: C.raised }]}>
                <View style={[st.dot, { backgroundColor: KIND_COLOR[p.kind] }]} />
                <View style={{ flex: 1 }}>
                  <Text style={st.title}>{p.kind} period {now ? <Text style={{ color: C.gold }}>· now</Text> : null}</Text>
                  <Text style={st.sub}>{fmtShort(p.start)} – {fmtDate(p.end)}{p.note ? ` · ${p.note}` : ''}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
      <Press onPress={() => WebBrowser.openBrowserAsync(db.calendarUrl)} haptic={false}><Text style={st.src}>Official NCAA FBS recruiting calendar (PDF)</Text></Press>

      {upcoming.length ? <Display size={24} style={st.h}>Key dates</Display> : null}
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        {upcoming.map((d) => (
          <Press key={d.date + d.title} onPress={() => d.url && WebBrowser.openBrowserAsync(d.url)} style={st.card}>
            <View style={st.dateBox}>
              <Text style={st.mon}>{new Date(`${d.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</Text>
              <Text style={st.day}>{new Date(`${d.date}T12:00:00`).getDate()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.title}>{d.title}</Text>
              <Text style={st.sub}>{d.detail}</Text>
            </View>
            <Pill text={`${daysUntil(d.date)}d`} />
          </Press>
        ))}
      </View>

      <Display size={24} style={st.h}>All-star games and camps</Display>
      <View style={st.panel}>
        {events.map((c, i) => (
          <View key={c.date + c.name + c.city + i}>
            {i > 0 ? <Hairline inset={16} /> : null}
            <Press onPress={() => WebBrowser.openBrowserAsync(c.url)} style={st.row} haptic={false}>
              <View style={{ width: 54 }}>
                <Text style={st.mon}>{new Date(`${c.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</Text>
                <Text style={[st.day, { fontSize: 24 }]}>{new Date(`${c.date}T12:00:00`).getDate()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.title}>{c.org === 'All-star game' ? c.name : `${c.org} ${c.name}`}</Text>
                <Text style={st.sub}>{[c.venue, c.city, c.state].filter(Boolean).join(', ') || 'Site to be announced'}{c.status === 'Proposed' ? ' · proposed date' : ''}</Text>
              </View>
            </Press>
          </View>
        ))}
      </View>
      <Kicker style={{ paddingHorizontal: 20, marginTop: 20 }}>Dates from the NCAA, event organizers and NBC Sports</Kicker>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  h: { paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 18, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  title: { color: C.text, fontSize: 15.5, fontWeight: '700' },
  sub: { color: C.sub, fontSize: 13, marginTop: 2, lineHeight: 18 },
  src: { color: C.gold, fontSize: 13.5, paddingHorizontal: 20, marginTop: 10, fontWeight: '600' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.surface, borderRadius: 18, padding: 14 },
  dateBox: { width: 52, height: 56, borderRadius: 12, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  mon: { color: C.gold, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  day: { color: C.text, fontFamily: F.display, fontSize: 20.8, lineHeight: 22.4 },
});
