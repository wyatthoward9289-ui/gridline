import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { openSchool } from '@/components/rows';
import { Icon, LiveDot, Monogram, Press, SchoolLogo } from '@/components/ui';
import { addToCalendar, cancelRemind, directions, kickoff, remind } from '@/lib/game-actions';
import { schoolForTeam, type Game, type Team } from '@/data';
import { useStore } from '@/lib/store';
import { useKickoffWeather } from '@/lib/weather';
import { C, F, alpha, paint } from '@/lib/theme';

const winnerTbd = (t: Team) => t.name.startsWith('Winner:');

const TeamLine = ({ t, score, won, done, pick, onPick }: { t: Team; score?: number; won: boolean; done: boolean; pick?: boolean; onPick?: () => void }) => {
  const s = schoolForTeam(t);
  const tbd = winnerTbd(t);
  return (
    <Press onPress={() => (s ? openSchool(s.id) : onPick?.())} disabled={!s && !onPick} style={st.line} scaleTo={0.98}>
      {tbd ? (
        <View style={st.tbd}><Text style={{ color: C.faint, fontFamily: F.display, fontSize: 12 }}>?</Text></View>
      ) : s ? (
        <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={30} />
      ) : (
        <Monogram name={t.name} colors={['#2a2e36', '#3a3f48']} size={30} />
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} style={[st.team, done && !won && { color: C.faint }, tbd && { color: C.sub, fontWeight: '600', fontSize: 13 }]}>
          {tbd ? t.name.replace('Winner: ', '') : t.name}
        </Text>
        {t.record ? <Text style={st.rec}>{t.record}</Text> : null}
      </View>
      {pick ? <View style={st.pickDot} /> : null}
      {score != null ? <Text style={[st.score, done && !won && { color: C.faint }]}>{score}</Text> : null}
    </Press>
  );
};

// A score bug: two teams, scores, and where/when. Tap a team to open it.
export const GameCard = memo(({ g, label, width, pickable }: { g: Game; label?: string; width?: number; pickable?: boolean }) => {
  const { picks, pick, reminders = [], set, checkins = [] } = useStore();
  const ko = kickoff(g.when);
  const wx = useKickoffWeather(g.status === 'final' ? undefined : g.site, ko);
  const ids = [schoolForTeam(g.a)?.id, schoolForTeam(g.b)?.id].filter(Boolean) as string[];
  const isToday = ko ? ko.toDateString() === new Date().toDateString() : false;
  const checkedIn = ids.length > 0 && ids.every((id) => checkins.includes(id));
  const done = g.status === 'final';
  const aWon = done && (g.sa ?? 0) > (g.sb ?? 0);
  const bWon = done && (g.sb ?? 0) > (g.sa ?? 0);
  const sa = schoolForTeam(g.a);
  const sb = schoolForTeam(g.b);
  const tint = sa ? paint(sa.colors) : sb ? paint(sb.colors) : '#1b2230';
  const canPick = pickable && !done && !winnerTbd(g.a) && !winnerTbd(g.b);
  const myPick = picks[g.id];
  return (
    <View style={[st.card, { width }]}>
      <LinearGradient colors={[alpha(tint, 0.38), alpha(tint, 0.0)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={st.top}>
        <Text style={st.label} numberOfLines={1}>{label}</Text>
        {g.status === 'live' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><LiveDot /><Text style={[st.state, { color: C.live }]}>LIVE</Text></View>
        ) : (
          <Text style={[st.state, done && { color: C.text }]}>{done ? (g.ot ? 'FINAL/OT' : 'FINAL') : (g.when ?? '').toUpperCase()}</Text>
        )}
      </View>
      <TeamLine t={g.a} score={g.sa} won={aWon} done={done} pick={myPick === 'a'} onPick={canPick ? () => pick(g.id, 'a') : undefined} />
      <TeamLine t={g.b} score={g.sb} won={bWon} done={done} pick={myPick === 'b'} onPick={canPick ? () => pick(g.id, 'b') : undefined} />
      {g.site ? <Text style={st.site} numberOfLines={1}>{g.site}</Text> : null}
      {wx ? (
        <View style={st.wx}>
          <Icon name={'roof' in wx ? 'building.columns.fill' : (wx.icon as never)} size={12} color={C.sub} />
          <Text style={st.wxT}>{'roof' in wx ? 'ROOF STADIUM · NO WEATHER' : `${wx.temp}° · ${wx.sky.toUpperCase()} · ${wx.rain}% RAIN · ${wx.wind} MPH`}</Text>
        </View>
      ) : null}
      {(g.status === 'live' || isToday) && ids.length ? (
        <Press onPress={() => set({ checkins: [...new Set([...checkins, ...ids])] })} disabled={checkedIn} style={[st.checkin, checkedIn && { borderColor: C.gold }]}>
          <Icon name={checkedIn ? 'checkmark.seal.fill' : 'mappin.and.ellipse'} size={13} color={checkedIn ? C.gold : C.text} />
          <Text style={[st.actText, { color: checkedIn ? C.gold : C.text }]}>{checkedIn ? 'Checked in · cards unlocked' : "I'm at this game"}</Text>
        </Press>
      ) : null}
      {canPick ? (
        <View style={st.pickRow}>
          {(['a', 'b'] as const).map((k) => {
            const t = k === 'a' ? g.a : g.b;
            const on = myPick === k;
            return (
              <Press key={k} onPress={() => pick(g.id, k)} style={[st.pickBtn, on && { backgroundColor: C.gold, borderColor: C.gold }]}>
                <Text numberOfLines={1} style={[st.pickText, on && { color: '#000' }]}>{on ? '✓ ' : ''}{t.name.split(' ').slice(-1)[0]}</Text>
              </Press>
            );
          })}
        </View>
      ) : null}
      {!done && ko && Platform.OS !== 'web' ? (
        <View style={st.actions}>
          <Press
            onPress={async () => {
              if (reminders.includes(g.id)) { await cancelRemind(g); set({ reminders: reminders.filter((x) => x !== g.id) }); return; }
              if (await remind(g)) set({ reminders: [...reminders, g.id] });
            }}
            style={[st.act, reminders.includes(g.id) && { borderColor: C.gold }]}
          >
            <Icon name={reminders.includes(g.id) ? 'bell.fill' : 'bell'} size={13} color={reminders.includes(g.id) ? C.gold : C.sub} />
            <Text style={[st.actText, reminders.includes(g.id) && { color: C.gold }]}>{reminders.includes(g.id) ? 'Reminder on' : 'Remind me'}</Text>
          </Press>
          <Press onPress={() => addToCalendar(g, label).catch(() => {})} style={st.act}>
            <Icon name="calendar.badge.plus" size={13} color={C.sub} />
          </Press>
          {g.site ? (
            <Press onPress={() => directions(g.site)} style={st.act}>
              <Icon name="map" size={13} color={C.sub} />
            </Press>
          ) : null}
        </View>
      ) : null}
    </View>
  );
});

const st = StyleSheet.create({
  wx: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  wxT: { color: C.sub, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.3 },
  checkin: { marginTop: 8, height: 32, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  card: { backgroundColor: C.surface, borderRadius: 16, padding: 14, gap: 4, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, gap: 8 },
  label: { color: C.sub, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', flexShrink: 1 },
  state: { color: C.sub, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  team: { color: C.text, fontSize: 15.5, fontWeight: '700' },
  rec: { color: C.faint, fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  score: { color: C.text, fontFamily: F.monoBold, fontSize: 21, lineHeight: 26, minWidth: 34, textAlign: 'right' },
  tbd: { width: 30, height: 30, borderRadius: 9, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  site: { color: C.faint, fontSize: 11.5, marginTop: 4 },
  pickDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.gold },
  pickRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  pickBtn: { flex: 1, height: 32, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  act: { height: 30, minWidth: 36, paddingHorizontal: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  actText: { color: C.sub, fontSize: 12, fontWeight: '800' },
  pickText: { color: C.text, fontSize: 12.5, fontWeight: '800' },
});
