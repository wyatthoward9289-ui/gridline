import * as WebBrowser from 'expo-web-browser';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CollegeBadge, Hud, Note, PressableScale, SectionTitle } from '@/components/ui';
import {
  CLASS_RANKINGS, CLASS_RANKINGS_SOURCE, KEY_DATES, NCAA_CALENDAR_URL, NCAA_PERIODS, PERIOD_INFO,
  daysUntil, fmtDate, fmtShort, periodOn, todayIso, type Period,
} from '@/data/recruiting-info';
import { BRAND, FONT, usePalette } from '@/lib/theme';

const COLOR: Record<Period['kind'], string> = { Dead: '#f0443a', Quiet: '#d4a017', Contact: '#17b26a', Evaluation: '#2b5bff' };
const open = (url: string) => WebBrowser.openBrowserAsync(url).catch(() => {});

export default function RecruitingCalendarScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const today = todayIso();
  const now = periodOn(today);
  const upcoming = NCAA_PERIODS.filter((x) => x.end >= today);
  const dates = KEY_DATES.filter((d) => d.date >= today);
  const past = KEY_DATES.filter((d) => d.date < today);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}>
      {now ? (
        <View style={[styles.now, { backgroundColor: p.card, borderColor: `${COLOR[now.kind]}88` }]}>
          <Hud color={COLOR[now.kind]}>Right now · NCAA Division I FBS</Hud>
          <Text style={{ color: p.ink, fontSize: 26, fontWeight: '900' }}>{now.kind} period</Text>
          <Text style={{ color: p.mute, fontSize: 13 }}>
            {fmtShort(now.start)} - {fmtDate(now.end)} · {daysUntil(now.end) + 1} days left
          </Text>
          <Text style={{ color: p.ink, fontSize: 14, lineHeight: 20, marginTop: 6 }}>{PERIOD_INFO[now.kind]}</Text>
        </View>
      ) : null}

      <SectionTitle kicker="Class of 2027">Key dates</SectionTitle>
      {dates.map((d) => (
        <PressableScale key={d.date + d.title} onPress={() => d.url && open(d.url)} style={[styles.row, { borderBottomColor: p.line }]} accessibilityLabel={`${d.title}, ${fmtDate(d.date)}`}>
          <Text style={{ width: 64, color: BRAND.orange, fontFamily: FONT.mono, fontSize: 12 }}>{fmtShort(d.date).toUpperCase()}</Text>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }}>{d.title}</Text>
            <Text style={{ color: p.mute, fontSize: 13 }}>{d.detail}</Text>
          </View>
          <Text style={{ color: p.mute, fontFamily: FONT.mono, fontSize: 11 }}>{daysUntil(d.date)}D</Text>
        </PressableScale>
      ))}
      {past.length ? (
        <Note>
          Already happened: {past.map((d) => `${d.title} (${fmtShort(d.date)})`).join(', ')}.
        </Note>
      ) : null}

      <SectionTitle kicker="NCAA rules">Recruiting calendar</SectionTitle>
      <View style={{ marginHorizontal: 16, gap: 8 }}>
        {upcoming.map((x) => (
          <View key={x.start} style={[styles.period, { backgroundColor: p.card, borderColor: p.line }]}>
            <View style={[styles.bar, { backgroundColor: COLOR[x.kind] }]} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: p.ink, fontWeight: '800' }}>
                {x.kind} period{now === x ? '  ·  NOW' : ''}
              </Text>
              <Text style={{ color: p.mute, fontSize: 12.5 }}>
                {fmtShort(x.start)} - {fmtDate(x.end)}
                {x.note ? ` · ${x.note}` : ''}
              </Text>
            </View>
          </View>
        ))}
      </View>
      <Note>
        From the official{' '}
        <Text style={{ color: BRAND.blue, fontWeight: '700' }} onPress={() => open(NCAA_CALENDAR_URL)}>
          NCAA Division I FBS recruiting calendar
        </Text>{' '}
        (updated Nov 5, 2026). FCS and Division II and III schools follow different rules.
      </Note>

      <SectionTitle kicker={`${CLASS_RANKINGS_SOURCE.label} · ${CLASS_RANKINGS_SOURCE.date}`}>Top 2027 college classes</SectionTitle>
      <View style={{ marginHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {CLASS_RANKINGS.map((c, i) => (
          <View key={c} style={[styles.cls, { backgroundColor: p.card, borderColor: p.line }]}>
            <Text style={{ color: p.mute, fontFamily: FONT.mono, fontSize: 11, width: 20 }}>{i + 1}</Text>
            <CollegeBadge college={c} size={22} />
            <Text style={{ color: p.ink, fontWeight: '700', fontSize: 13, flexShrink: 1 }} numberOfLines={1}>
              {c}
            </Text>
          </View>
        ))}
      </View>
      <Note>
        Team rankings after the early signing period, from{' '}
        <Text style={{ color: BRAND.blue, fontWeight: '700' }} onPress={() => open(CLASS_RANKINGS_SOURCE.url)}>
          ESPN
        </Text>
        . Gridline doesn&apos;t list real high school recruits by name, since most are under 18.
      </Note>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  now: { margin: 16, borderWidth: 1, borderRadius: 18, padding: 16, gap: 2, borderCurve: 'continuous' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  period: { flexDirection: 'row', gap: 10, borderWidth: 1, borderRadius: 12, padding: 10, alignItems: 'center', borderCurve: 'continuous' },
  bar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  cls: { width: '48.5%', flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 7, borderCurve: 'continuous' },
});
