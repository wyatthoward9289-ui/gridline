import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { GridBg } from '@/components/brand';
import { Chips, Display, Icon, Kicker, Press } from '@/components/ui';
import { STATE_NAME } from '@/data';
import { COLLEGE_NIL, DEAL_CHECKS, DEAL_TYPES, GLOSSARY, NIL_RULES, NIL_SOURCES, NIL_STATES, NIL_SUMMARY, TX_TIMELINE, type NilStatus } from '@/data/nil';
import { useStore } from '@/lib/store';
import { C, F, alpha } from '@/lib/theme';

const MINT = '#3DF5A6';
const TONE: Record<NilStatus, { c: string; label: string }> = {
  yes: { c: MINT, label: 'Allowed' },
  limited: { c: C.gold, label: 'Limited' },
  no: { c: '#FF5A4E', label: 'Not allowed' },
  unclear: { c: '#8A93A0', label: 'Unclear' },
};

export default function Nil() {
  const { homeState } = useStore();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<'Deal check' | 'Rules' | 'Deal ideas' | 'College' | 'Glossary'>('Deal check');
  const [ans, setAns] = useState<Record<string, boolean>>({});
  const [sel, setSel] = useState(NIL_STATES.some((s) => s.st === homeState) ? homeState : 'TX');
  const cur = NIL_STATES.find((s) => s.st === sel)!;
  const tone = TONE[cur.status];
  const counts = (['yes', 'limited', 'no', 'unclear'] as NilStatus[]).map((k) => [k, NIL_STATES.filter((s) => s.status === k).length] as const);
  const cell = Math.floor((width - 32 - 6 * 8) / 9);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic">
      <Animated.View entering={FadeInDown.springify()} style={st.hero}>
        <GridBg width={width} height={320} color="rgba(61,245,166,0.05)" strong="rgba(61,245,166,0.1)" />
        <LinearGradient colors={['rgba(61,245,166,0.12)', 'transparent']} start={{ x: 1, y: 0 }} end={{ x: 0.2, y: 1 }} style={StyleSheet.absoluteFill} />
        <Kicker color={MINT}>Name · Image · Likeness</Kicker>
        <Display size={38} style={{ marginTop: 10 }}>Get paid.{'\n'}Stay eligible.</Display>
        <Text style={st.heroSub}>{NIL_SUMMARY} Here is where your state stands and the rules that keep you eligible.</Text>
        <View style={st.counts}>
          {counts.map(([k, n]) => (
            <View key={k} style={{ flex: 1 }}>
              <Text style={[st.countN, { color: TONE[k].c }]}>{String(n).padStart(2, '0')}</Text>
              <Text style={st.countL}>{TONE[k].label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      <Kicker style={st.label}>Tap a state</Kicker>
      <View style={st.grid}>
        {NIL_STATES.map((s) => {
          const t = TONE[s.status];
          const on = s.st === sel;
          return (
            <Press key={s.st} onPress={() => setSel(s.st)} scaleTo={0.9} haptic style={[st.cell, { width: cell, height: cell, borderColor: on ? t.c : alpha(t.c, 0.35), backgroundColor: on ? alpha(t.c, 0.22) : alpha(t.c, 0.06) }]}>
              <Text style={[st.cellT, { color: on ? C.text : t.c }]}>{s.st}</Text>
            </Press>
          );
        })}
      </View>

      <Animated.View key={sel} entering={FadeIn.duration(180)} style={[st.card, { borderColor: alpha(tone.c, 0.45) }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Display size={24}>{STATE_NAME[cur.st] ?? (cur.st === 'DC' ? 'Washington, D.C.' : cur.st)}</Display>
          <View style={[st.badge, { borderColor: alpha(tone.c, 0.6), backgroundColor: alpha(tone.c, 0.1) }]}>
            <View style={[st.dot, { backgroundColor: tone.c }]} />
            <Text style={[st.badgeT, { color: tone.c }]}>{tone.label}</Text>
          </View>
        </View>
        <Text style={st.note}>{cur.note}</Text>
        <Text style={st.asOf}>STATUS AS OF {cur.asOf.toUpperCase()}</Text>
      </Animated.View>

      {cur.st === 'TX' ? (
        <View style={st.timeline}>
          {TX_TIMELINE.map(([h, b], i) => (
            <View key={h} style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={[st.tDot, { backgroundColor: i === 0 ? '#FF5A4E' : i === 1 ? C.gold : MINT }]} />
                {i < 2 ? <View style={st.tBar} /> : null}
              </View>
              <Text style={st.tH}>{h.toUpperCase()}</Text>
              <Text style={st.tB}>{b}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Chips items={['Deal check', 'Rules', 'Deal ideas', 'College', 'Glossary'] as const} value={tab} onChange={setTab} style={{ marginTop: 22, marginBottom: 12 }} />

      {tab === 'Deal check' ? (
        <Animated.View entering={FadeIn.duration(160)}>
          <Text style={st.lead}>Got an offer? Answer these and Pressbox flags anything that could cost you your eligibility in {STATE_NAME[cur.st] ?? cur.st}.</Text>
          <View style={st.panel}>
            {DEAL_CHECKS.map((d, i) => {
              const v = ans[d.id];
              return (
                <View key={d.id} style={[st.check, i > 0 && st.line]}>
                  <Text style={st.checkQ}>{d.q}</Text>
                  <View style={st.yn}>
                    {[true, false].map((b) => {
                      const on = v === b;
                      const badPick = on && b === d.bad;
                      return (
                        <Press key={String(b)} onPress={() => setAns({ ...ans, [d.id]: b })} scaleTo={0.92} style={[st.ynBtn, on && { backgroundColor: badPick ? alpha('#FF5A4E', 0.18) : alpha(MINT, 0.16), borderColor: badPick ? '#FF5A4E' : MINT }]}>
                          <Text style={[st.ynT, on && { color: badPick ? '#FF5A4E' : MINT }]}>{b ? 'YES' : 'NO'}</Text>
                        </Press>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
          {(() => {
            const answered = DEAL_CHECKS.filter((d) => ans[d.id] !== undefined).length;
            const flags = DEAL_CHECKS.filter((d) => ans[d.id] !== undefined && ans[d.id] === d.bad);
            const blocked = cur.status === 'no';
            const verdict = blocked
              ? { c: '#FF5A4E', h: cur.st === 'TX' ? 'Not while you play HS ball' : 'Not allowed in your state', b: cur.st === 'TX' ? 'In Texas you can sign at 17, but the money waits until you enroll in college.' : 'Your state still bans high school NIL. Ask your association before signing.' }
              : flags.length
                ? { c: '#FF5A4E', h: `${flags.length} red flag${flags.length > 1 ? 's' : ''}`, b: flags.map((f) => `• ${f.why}`).join('\n') }
                : answered < DEAL_CHECKS.length
                  ? { c: C.sub, h: `${answered}/${DEAL_CHECKS.length} answered`, b: 'Answer every question to get a verdict.' }
                  : cur.status === 'yes'
                    ? { c: MINT, h: 'Looks clean', b: 'Nothing here breaks the usual rules. Disclose it on time and keep a copy of the contract.' }
                    : { c: C.gold, h: 'Check first', b: 'Your state allows NIL with limits or is unclear. Confirm with your association.' };
            return (
              <View style={[st.verdict, { borderColor: alpha(verdict.c, 0.55), backgroundColor: alpha(verdict.c, 0.07) }]}>
                <Kicker color={verdict.c}>Verdict</Kicker>
                <Text style={[st.vH, { color: verdict.c }]}>{verdict.h}</Text>
                <Text style={st.vB}>{verdict.b}</Text>
                {answered ? (
                  <Press onPress={() => setAns({})} style={st.reset}><Text style={st.resetT}>RESET</Text></Press>
                ) : null}
              </View>
            );
          })()}
        </Animated.View>
      ) : null}

      {tab === 'Rules' ? (
        <Animated.View entering={FadeIn.duration(160)}>
      <View style={st.panel}>
        {NIL_RULES.map(([h, b], i) => (
          <View key={h} style={[st.rule, i > 0 && st.line]}>
            <Text style={st.idx}>{String(i + 1).padStart(2, '0')}</Text>
            <View style={{ flex: 1 }}>
              <Text style={st.ruleH}>{h}</Text>
              <Text style={st.ruleB}>{b}</Text>
            </View>
          </View>
        ))}
      </View>

        </Animated.View>
      ) : null}

      {tab === 'Deal ideas' ? (
        <Animated.View entering={FadeIn.duration(160)} style={st.ideas}>
          {DEAL_TYPES.map(([h, b, icon]) => (
            <View key={h} style={st.idea}>
              <View style={st.ideaIcon}><Icon name={icon as never} size={16} color={MINT} /></View>
              <Text style={st.ideaH}>{h}</Text>
              <Text style={st.ideaB}>{b}</Text>
            </View>
          ))}
          <Text style={[st.lead, { width: '100%', marginTop: 6 }]}>Only where your state allows it, and never with school logos.</Text>
        </Animated.View>
      ) : null}

      {tab === 'College' ? (
        <Animated.View entering={FadeIn.duration(160)}>
      <View style={st.panel}>
        {COLLEGE_NIL.map(([h, b], i) => (
          <View key={h} style={[st.rule, i > 0 && st.line]}>
            <Icon name="graduationcap.fill" size={14} color={MINT} />
            <View style={{ flex: 1 }}>
              <Text style={st.ruleH}>{h}</Text>
              <Text style={st.ruleB}>{b}</Text>
            </View>
          </View>
        ))}
      </View>

        </Animated.View>
      ) : null}

      {tab === 'Glossary' ? (
        <Animated.View entering={FadeIn.duration(160)} style={st.panel}>
          {GLOSSARY.map(([h, b], i) => (
            <View key={h} style={[st.rule, i > 0 && st.line]}>
              <Text style={[st.idx, { width: 96 }]}>{h.toUpperCase()}</Text>
              <Text style={[st.ruleB, { flex: 1, marginTop: 0 }]}>{b}</Text>
            </View>
          ))}
        </Animated.View>
      ) : null}

      <Text style={st.disclaim}>This is a guide, not legal advice. Rules change often, so confirm with your school and your state association before you sign anything.</Text>
      <Kicker style={st.label}>Sources</Kicker>
      <View style={st.panel}>
        {NIL_SOURCES.map(([t, u], i) => (
          <Press key={u} onPress={() => WebBrowser.openBrowserAsync(u)} style={[st.src, i > 0 && st.line]}>
            <Text style={st.srcT} numberOfLines={1}>{t}</Text>
            <Icon name="arrow.up.right" size={10} color={C.faint} />
          </Press>
        ))}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { margin: 16, marginTop: 8, padding: 20, borderRadius: 18, overflow: 'hidden', backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: alpha(MINT, 0.35) },
  heroSub: { color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 10 },
  counts: { flexDirection: 'row', marginTop: 18, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  countN: { fontFamily: F.monoBold, fontSize: 22 },
  countL: { color: C.faint, fontFamily: F.mono, fontSize: 9.5, letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 2 },
  label: { paddingHorizontal: 20, marginTop: 22, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 16 },
  cell: { borderRadius: 7, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cellT: { fontFamily: F.monoBold, fontSize: 11.5 },
  card: { marginHorizontal: 16, marginTop: 14, padding: 16, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, height: 24, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeT: { fontFamily: F.mono, fontSize: 10.5, letterSpacing: 0.5, textTransform: 'uppercase' },
  note: { color: C.text, fontSize: 14.5, lineHeight: 21, marginTop: 10 },
  asOf: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.6, marginTop: 10 },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 16, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  rule: { flexDirection: 'row', gap: 12, padding: 14, alignItems: 'flex-start' },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  idx: { color: MINT, fontFamily: F.monoBold, fontSize: 12, marginTop: 2 },
  ruleH: { color: C.text, fontSize: 15, fontWeight: '700' },
  ruleB: { color: C.sub, fontSize: 13.5, lineHeight: 19, marginTop: 3 },
  timeline: { flexDirection: 'row', gap: 4, marginHorizontal: 16, marginTop: 10, padding: 14, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  tDot: { width: 10, height: 10, borderRadius: 5 },
  tBar: { flex: 1, height: 1, backgroundColor: C.line, marginHorizontal: 4 },
  tH: { color: C.text, fontFamily: F.monoBold, fontSize: 11, marginTop: 8, letterSpacing: 0.5 },
  tB: { color: C.sub, fontSize: 12, lineHeight: 16, marginTop: 4, paddingRight: 6 },
  lead: { color: C.sub, fontSize: 13.5, lineHeight: 19, paddingHorizontal: 20, marginBottom: 12 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  checkQ: { color: C.text, fontSize: 14, lineHeight: 19, flex: 1, fontWeight: '600' },
  yn: { flexDirection: 'row', gap: 6 },
  ynBtn: { width: 44, height: 30, borderRadius: 8, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  ynT: { color: C.sub, fontFamily: F.monoBold, fontSize: 11 },
  verdict: { marginHorizontal: 16, marginTop: 12, padding: 16, borderRadius: 16, borderWidth: 1 },
  vH: { fontFamily: F.display, fontSize: 24, letterSpacing: -0.6, marginTop: 6 },
  vB: { color: C.text, fontSize: 13.5, lineHeight: 20, marginTop: 6 },
  reset: { alignSelf: 'flex-start', marginTop: 12, paddingHorizontal: 10, height: 26, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, justifyContent: 'center' },
  resetT: { color: C.sub, fontFamily: F.mono, fontSize: 10.5, letterSpacing: 0.6 },
  ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16 },
  idea: { width: '48%', flexGrow: 1, padding: 14, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  ideaIcon: { width: 34, height: 34, borderRadius: 9, borderWidth: 1, borderColor: alpha(MINT, 0.4), alignItems: 'center', justifyContent: 'center' },
  ideaH: { color: C.text, fontSize: 15, fontWeight: '700', marginTop: 12 },
  ideaB: { color: C.sub, fontSize: 12.5, lineHeight: 17, marginTop: 4 },
  disclaim: { color: C.faint, fontSize: 12, lineHeight: 17, paddingHorizontal: 20, marginTop: 24 },
  src: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  srcT: { color: C.sub, fontSize: 13, flex: 1 },
});
