import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';
import { Share, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Display, Field, Icon, Kicker, Press, thud } from '@/components/ui';
import { allGames } from '@/data';
import { useStore } from '@/lib/store';
import { C, F, alpha } from '@/lib/theme';

// Pick'em with friends, no account needed: everyone shares a code with their picks and the app scores them.
const GAMES = allGames()
  .filter((x) => x.round === 'State semifinals' || x.round === 'State final')
  .sort((a, b) => a.game.id.localeCompare(b.game.id));
const tbd = (n: string) => n.startsWith('Winner:');
const short = (n: string) => n.replace('Winner: ', '').split(' / ')[0];

const encode = (name: string, picks: Record<string, 'a' | 'b'>) => `PB|${name.replace(/\|/g, ' ').trim() || 'Me'}|${GAMES.map(({ game }) => picks[game.id] ?? '-').join('')}`;
const decode = (code: string) => {
  const m = code.trim().match(/^PB\|([^|]+)\|([ab-]+)$/);
  if (!m) return null;
  const picks: Record<string, 'a' | 'b'> = {};
  GAMES.forEach(({ game }, i) => {
    const c = m[2][i];
    if (c === 'a' || c === 'b') picks[game.id] = c;
  });
  return { name: m[1], picks };
};
const score = (picks: Record<string, 'a' | 'b'>) => {
  let w = 0, l = 0;
  for (const { game: g } of GAMES) {
    if (g.status !== 'final' || !picks[g.id]) continue;
    const win = (g.sa ?? 0) > (g.sb ?? 0) ? 'a' : 'b';
    if (picks[g.id] === win) w++; else l++;
  }
  return { w, l };
};

export default function League() {
  const { picks, pick, league, set, card } = useStore();
  const lg = league ?? { name: 'Title Week League', friends: [] };
  const [me, setMe] = useState(card?.name?.split(' ')[0] ?? '');
  const [paste, setPaste] = useState('');
  const [err, setErr] = useState('');
  const myCode = encode(me, picks);
  const board = useMemo(() => {
    const rows = [{ name: me || 'You', you: true, ...score(picks) }, ...lg.friends.map((f) => ({ name: f.name, you: false, ...score(decode(f.code)?.picks ?? {}) }))];
    return rows.sort((a, b) => b.w - a.w || a.l - b.l);
  }, [picks, lg, me]);
  const open = GAMES.filter(({ game: g }) => g.status !== 'final' && !tbd(g.a.name) && !tbd(g.b.name));

  const add = () => {
    const d = decode(paste);
    if (!d) { setErr('That code does not look right. It starts with PB|'); return; }
    thud();
    set({ league: { ...lg, friends: [...lg.friends.filter((f) => f.name !== d.name), { name: d.name, code: paste.trim() }] } });
    setPaste('');
    setErr('');
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 90 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
      <Kicker color={C.gold}>Pick'em league</Kicker>
      <Display size={30} style={{ marginTop: 8 }}>{lg.name}</Display>
      <Text style={st.lead}>Pick the Texas semifinals and state finals, send your code to friends, and paste theirs to build a leaderboard. No account needed.</Text>

      <Kicker style={st.h}>Leaderboard</Kicker>
      <View style={st.panel}>
        {board.map((r, i) => (
          <Animated.View key={r.name + i} entering={FadeInDown.delay(i * 30)} style={[st.row, i > 0 && st.line]}>
            <Text style={[st.pos, i === 0 && { color: C.gold }]}>{String(i + 1).padStart(2, '0')}</Text>
            <Text style={[st.name, r.you && { color: C.gold }]}>{r.name}{r.you ? ' (you)' : ''}</Text>
            <Text style={st.rec}>{r.w}-{r.l}</Text>
            {!r.you ? (
              <Press onPress={() => set({ league: { ...lg, friends: lg.friends.filter((f) => f.name !== r.name) } })} hitSlop={10}><Icon name="xmark" size={12} color={C.faint} /></Press>
            ) : null}
          </Animated.View>
        ))}
      </View>

      <Kicker style={st.h}>Your picks · {open.length} open</Kicker>
      <View style={st.panel}>
        {open.length ? open.map(({ game: g, bracket }, i) => (
          <View key={g.id} style={[st.pickRow, i > 0 && st.line]}>
            <Text style={st.gLabel}>{bracket.label.replace('Division ', 'D').toUpperCase()}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['a', 'b'] as const).map((k) => {
                const on = picks[g.id] === k;
                return (
                  <Press key={k} onPress={() => pick(g.id, k)} style={[st.pickBtn, on && { backgroundColor: C.gold, borderColor: C.gold }]}>
                    <Text numberOfLines={1} style={[st.pickT, on && { color: '#000' }]}>{short((k === 'a' ? g.a : g.b).name)}</Text>
                  </Press>
                );
              })}
            </View>
          </View>
        )) : <Text style={[st.lead, { padding: 14 }]}>No open games right now. Title-game matchups unlock once the semifinals are final.</Text>}
      </View>

      <Kicker style={st.h}>Your code</Kicker>
      <Field label="Your name in the league" value={me} onChange={setMe} placeholder="Wyatt" />
      <View style={st.code}><Text style={st.codeT} selectable>{myCode}</Text></View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        <Press onPress={() => Clipboard.setStringAsync(myCode)} style={[st.btn, st.ghost]}><Text style={[st.btnT, { color: C.text }]}>Copy</Text></Press>
        <Press onPress={() => Share.share({ message: `My Pressbox picks. Paste this in Pressbox > Pick'em league:\n${myCode}` })} style={[st.btn, { flex: 1.5 }]}><Text style={st.btnT}>Send to friends</Text></Press>
      </View>

      <Kicker style={st.h}>Add a friend</Kicker>
      <View style={st.pasteBox}>
        <TextInput value={paste} onChangeText={setPaste} placeholder="Paste a friend's PB| code" placeholderTextColor={C.faint} style={st.pasteIn} autoCapitalize="none" autoCorrect={false} />
        <Press onPress={add} style={st.addBtn}><Icon name="plus" size={14} color="#000" /></Press>
      </View>
      {err ? <Text style={st.err}>{err}</Text> : null}
      <Text style={st.note}>When friends change their picks, ask them for a new code and paste it again.</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 14, lineHeight: 20, marginTop: 8 },
  h: { marginTop: 22, marginBottom: 10 },
  panel: { paddingHorizontal: 14, borderRadius: 16, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  pos: { color: C.faint, fontFamily: F.monoBold, fontSize: 13, width: 22 },
  name: { color: C.text, fontSize: 15, fontWeight: '600', flex: 1 },
  rec: { color: C.text, fontFamily: F.monoBold, fontSize: 15 },
  pickRow: { paddingVertical: 12, gap: 8 },
  gLabel: { color: C.faint, fontFamily: F.mono, fontSize: 10, letterSpacing: 0.5 },
  pickBtn: { flex: 1, height: 36, borderRadius: 9, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  pickT: { color: C.text, fontSize: 13.5, fontWeight: '600' },
  code: { marginTop: 10, padding: 12, borderRadius: 10, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: alpha(C.gold, 0.4) },
  codeT: { color: C.gold, fontFamily: F.mono, fontSize: 12.5 },
  btn: { flex: 1, height: 46, borderRadius: 12, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  btnT: { color: '#000', fontWeight: '700', fontSize: 15 },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.line },
  pasteBox: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 6, height: 48, borderRadius: 12, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
  pasteIn: { flex: 1, color: C.text, fontFamily: F.mono, fontSize: 13 },
  addBtn: { width: 36, height: 36, borderRadius: 9, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  err: { color: '#FF5A4E', fontSize: 12.5, marginTop: 8 },
  note: { color: C.faint, fontSize: 12, lineHeight: 17, marginTop: 12 },
});
