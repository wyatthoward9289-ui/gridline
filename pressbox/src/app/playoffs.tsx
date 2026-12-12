import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { GameCard } from '@/components/game-card';
import { Chips, Display, Kicker, Press } from '@/components/ui';
import { db } from '@/data';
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
      <View style={{ paddingHorizontal: 20, marginTop: 28, gap: 8 }}>
        <Kicker>Sources</Kicker>
        {db.playoffSources.map((s) => (
          <Press key={s.url} onPress={() => WebBrowser.openBrowserAsync(s.url)} haptic={false}><Text style={{ color: C.gold, fontSize: 13.5 }}>{s.label}</Text></Press>
        ))}
      </View>
    </ScrollView>
  );
}
const st = StyleSheet.create({ lead: { color: C.sub, fontSize: 14.5, lineHeight: 20, marginTop: 8 } });
