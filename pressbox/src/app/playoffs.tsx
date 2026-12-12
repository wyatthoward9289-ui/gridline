import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { GameCard } from '@/components/game-card';
import { Chips, Display, Kicker, Press } from '@/components/ui';
import { db } from '@/data';
import { CHAMP_SOURCES, CHAMPS_2025 } from '@/data/champions';
import { Icon } from '@/components/ui';
import { C } from '@/lib/theme';

export default function Playoffs() {
  const [id, setId] = useState(db.brackets[0]?.id);
  const b = db.brackets.find((x) => x.id === id) ?? db.brackets[0];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 80 }} contentInsetAdjustmentBehavior="automatic">
      <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
        <Kicker color={C.gold}>{db.finalsInfo}</Kicker>
        <Text style={st.lead}>Every 11-man bracket from the state quarterfinals to the title game. Tap a team to open it. Pick winners of the title games to track your record on My Board.</Text>
      </View>
      <Chips items={db.brackets.map((x) => x.id)} value={b.id} onChange={setId} label={(x) => db.brackets.find((y) => y.id === x)?.label ?? x} style={{ paddingVertical: 16 }} />
      {(() => {
        const c = CHAMPS_2025.find((x) => x.bracket === b.id);
        return c ? (
          <View style={st.champ}>
            <Icon name="crown.fill" size={18} color={C.gold} />
            <View style={{ flex: 1 }}>
              <Kicker color={C.gold}>Defending champion</Kicker>
              <Text style={st.champText}>{c.winner}{c.loser ? ` beat ${c.loser}${c.score ? ` ${c.score}` : ''}` : ''} in the 2025 final</Text>
            </View>
          </View>
        ) : null;
      })()}
      {[...b.rounds].reverse().map((r) => (
        <View key={r.name} style={{ marginBottom: 8 }}>
          <Display size={24} style={{ paddingHorizontal: 20, marginBottom: 10, marginTop: 10 }}>{r.name}</Display>
          <View style={{ paddingHorizontal: 16, gap: 10 }}>
            {r.games.map((g) => <GameCard key={g.id} g={g} label={`${b.label} · ${r.name.replace('State ', '')}`} pickable={r.name === 'State final' || r.name === 'State semifinals'} />)}
          </View>
        </View>
      ))}
      {db.sixMan.length ? (
        <>
          <Display size={24} style={{ paddingHorizontal: 20, marginBottom: 10, marginTop: 24 }}>Six-man title games</Display>
          <View style={{ paddingHorizontal: 16, gap: 10 }}>
            {db.sixMan.map((x) => <GameCard key={x.game.id} g={x.game} label={x.label} pickable />)}
          </View>
        </>
      ) : null}
      <Display size={24} style={{ paddingHorizontal: 20, marginBottom: 10, marginTop: 30 }}>2025 state champions</Display>
      <View style={st.panel}>
        {CHAMPS_2025.map((c, i) => (
          <View key={c.bracket} style={[st.cRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line }]}>
            <Text style={st.cLabel}>{c.label.replace('Division ', 'D').replace('Six-Man ', '6-man ')}</Text>
            <View style={{ flex: 1 }}>
              <Text style={st.cWin}>{c.winner}</Text>
              {c.loser ? <Text style={st.cSub}>over {c.loser}{c.score ? `, ${c.score}` : ''}</Text> : null}
            </View>
          </View>
        ))}
      </View>
      <View style={{ paddingHorizontal: 20, marginTop: 28, gap: 8 }}>
        <Kicker>Sources</Kicker>
        {CHAMP_SOURCES.map((s) => (
          <Press key={s.url} onPress={() => WebBrowser.openBrowserAsync(s.url)} haptic={false}><Text style={{ color: C.gold, fontSize: 13.5 }}>{s.label}</Text></Press>
        ))}
        {db.playoffSources.map((s) => (
          <Press key={s.url} onPress={() => WebBrowser.openBrowserAsync(s.url)} haptic={false}><Text style={{ color: C.gold, fontSize: 13.5 }}>{s.label}</Text></Press>
        ))}
      </View>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  lead: { color: C.sub, fontSize: 14.5, lineHeight: 20, marginTop: 8 },
  champ: { marginHorizontal: 16, marginBottom: 6, flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: 16, backgroundColor: 'rgba(255,197,61,0.08)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,197,61,0.35)' },
  champText: { color: C.text, fontSize: 14.5, fontWeight: '700', marginTop: 3 },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 18, overflow: 'hidden' },
  cRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  cLabel: { color: C.gold, fontSize: 11.5, fontWeight: '900', width: 92, letterSpacing: 0.5 },
  cWin: { color: C.text, fontSize: 15.5, fontWeight: '800' },
  cSub: { color: C.sub, fontSize: 12.5, marginTop: 2 },
});
