import * as Print from 'expo-print';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolShield } from '@/components/school-shield';
import { Button, Card, Hud, Note } from '@/components/ui';
import { findSchool, STATE_NAME, type School } from '@/data';
import { playoffRunFor } from '@/data/playoffs';
import { rankPublisher, rankShort, rankSource } from '@/data/schools-ranked';
import { BRAND, FONT, usePalette } from '@/lib/theme';

type Line = { label: string; value: string };

// Everything in the report comes from data the app already shows, with its source.
const buildReport = (s: School) => {
  const ranks: Line[] = (s.ranks ?? []).map((r) => {
    const src = rankSource(r.key);
    const where = r.key === 'H300' ? 'HSFA 300 (national)' : r.key === 'US' ? 'SI Power 25 (national)' : `${rankShort(r.key, (st) => STATE_NAME[st] ?? st)} Top 25`;
    return { label: where, value: `No. ${r.rank}${r.record ? ` · ${r.record}` : ''} · ${rankPublisher(r.key)}, ${src.date}` };
  });
  const run = s.state === 'TX' ? playoffRunFor(s.name) : null;
  const playoffs: Line[] = run ? run.games.map((g) => ({ label: `${run.label} ${g.round}`, value: g.text })) : [];
  const college: Line[] = s.collegeAlumni.map((a) => ({ label: a.name, value: `${a.pos} · ${a.college}${a.division ? ` (${a.division})` : ''}` }));
  const games: Line[] = s.gameAlumni.map((a) => ({ label: a.name, value: `${a.pos} · ${a.ovr} OVR${a.team ? ` · ${a.team}` : ''}` }));
  return { ranks, playoffs, college, games };
};

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const section = (title: string, lines: Line[]) =>
  lines.length ? `<h2>${esc(title)}</h2><table>${lines.map((l) => `<tr><td>${esc(l.label)}</td><td>${esc(l.value)}</td></tr>`).join('')}</table>` : '';

const toHtml = (s: School, r: ReturnType<typeof buildReport>, notes: string) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#0d0f17;padding:28px}
.bar{height:10px;background:linear-gradient(90deg,${s.colors[0]},${s.colors[1]});border-radius:5px}
h1{margin:14px 0 2px;font-size:28px}.sub{color:#5b6072;margin:0 0 12px}
h2{font-size:13px;letter-spacing:2px;text-transform:uppercase;color:${BRAND.orange};margin:22px 0 6px}
table{width:100%;border-collapse:collapse}td{padding:6px 4px;border-bottom:1px solid #e1e3ea;font-size:13px;vertical-align:top}td:first-child{font-weight:700;width:42%}
.notes{white-space:pre-wrap;border:1px solid #e1e3ea;border-radius:8px;padding:10px;font-size:13px;min-height:60px}
.foot{color:#8a8fa3;font-size:10px;margin-top:24px}
</style></head><body>
<div class="bar"></div>
<h1>${esc(s.name)} ${esc(s.mascot)}</h1>
<p class="sub">${esc(s.city)}, ${esc(STATE_NAME[s.state] ?? s.state)}${s.kind ? ` · ${s.kind}` : ''} · Scouting report from Gridline</p>
${s.titles ? `<h2>Program</h2><table><tr><td>State titles</td><td>${esc(s.titles)}</td></tr></table>` : ''}
${section('2026 rankings', r.ranks)}
${section('2026 UIL playoffs', r.playoffs)}
${section('Alumni in college programs', r.college)}
${section('Alumni in video games', r.games)}
<h2>Scout notes</h2><div class="notes">${esc(notes) || '&nbsp;'}</div>
<p class="foot">Generated ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. Rankings: High School Football America and High School On SI. Playoff results: UIL and news reports. No current high school players are named.</p>
</body></html>`;

const Rows = ({ title, lines }: { title: string; lines: Line[] }) => {
  const p = usePalette();
  if (!lines.length) return null;
  return (
    <Card style={{ gap: 8 }}>
      <Hud color={BRAND.orange}>{title}</Hud>
      {lines.map((l, i) => (
        <View key={`${l.label}-${i}`} style={[styles.row, { borderTopColor: p.line, borderTopWidth: i ? StyleSheet.hairlineWidth : 0 }]}>
          <Text style={{ color: p.ink, fontWeight: '700', fontSize: 13.5, flex: 1 }}>{l.label}</Text>
          <Text style={{ color: p.mute, fontSize: 13, flex: 1.3, textAlign: 'right' }}>{l.value}</Text>
        </View>
      ))}
    </Card>
  );
};

export default function ScoutReportScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const school = findSchool(String(id));
  const [notes, setNotes] = useState('');
  const report = useMemo(() => (school ? buildReport(school) : null), [school]);

  if (!school || !report) {
    return (
      <View style={{ flex: 1, backgroundColor: p.bg, padding: 16 }}>
        <Note>That school isn&apos;t in Gridline.</Note>
      </View>
    );
  }

  const print = () => Print.printAsync({ html: toHtml(school, report, notes) }).catch(() => {});
  const share = () => {
    const lines = [...report.ranks, ...report.playoffs].map((l) => `${l.label}: ${l.value}`);
    Share.share({ message: `${school.name} ${school.mascot} scouting report (Gridline)\n${lines.join('\n')}${notes ? `\n\nNotes: ${notes}` : ''}` }).catch(() => {});
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.bg }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Scouting report' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <SchoolShield school={school} size={64} animate={false} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: p.ink, fontSize: 24, fontWeight: '900' }}>{school.name}</Text>
          <Text style={{ color: p.mute, fontFamily: FONT.mono, fontSize: 12 }}>
            {school.mascot.toUpperCase()} · {school.city.toUpperCase()}, {school.state}
          </Text>
        </View>
      </View>
      {school.titles ? (
        <Card style={{ gap: 4 }}>
          <Hud color={BRAND.orange}>Program</Hud>
          <Text style={{ color: p.ink, fontSize: 14 }}>{school.titles}</Text>
        </Card>
      ) : null}
      <Rows title="2026 rankings" lines={report.ranks} />
      <Rows title="2026 UIL playoffs" lines={report.playoffs} />
      <Rows title="Alumni in college programs" lines={report.college} />
      <Rows title="Alumni in video games" lines={report.games} />
      <Card style={{ gap: 8 }}>
        <Hud color={BRAND.orange}>Your scout notes</Hud>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Scheme, strengths, what to watch for…"
          placeholderTextColor={p.mute}
          style={[styles.input, { color: p.ink, backgroundColor: p.card2 }]}
          accessibilityLabel="Scout notes"
        />
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label="Print or save PDF" onPress={print} style={{ flex: 1 }} />
        <Button label="Share" kind="ghost" onPress={share} style={{ flex: 1 }} />
      </View>
      <Note>Built only from what Gridline already shows, with each ranking&apos;s publisher and date. No current high school players are named.</Note>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, paddingTop: 8 },
  input: { minHeight: 90, borderRadius: 12, padding: 12, fontSize: 14, textAlignVertical: 'top' },
});
