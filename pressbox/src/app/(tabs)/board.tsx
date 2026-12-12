import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GameCard } from '@/components/game-card';
import { openRecruit, openSchool, RankRow } from '@/components/rows';
import { CollegeLogo, Display, Hairline, Icon, Kicker, Press, Stars } from '@/components/ui';
import { allGames, posLabel, recruit, school, starsFor, STATE_NAME } from '@/data';
import { useStore, type Tier } from '@/lib/store';
import { C, F } from '@/lib/theme';

const TIERS: Tier[] = ['Must get', 'High', 'Watch'];
const SECTIONS = ['Scout board', 'Teams', 'Picks'] as const;

export default function Board() {
  const insets = useSafeAreaInsets();
  const { board, following, picks, homeState, set } = useStore();
  const [sec, setSec] = useState<(typeof SECTIONS)[number]>('Scout board');
  const games = useMemo(() => allGames(), []);
  const picked = games.filter(({ game }) => picks[game.id]);
  const decided = picked.filter(({ game }) => game.status === 'final');
  const right = decided.filter(({ game }) => (picks[game.id] === 'a' ? (game.sa ?? 0) > (game.sb ?? 0) : (game.sb ?? 0) > (game.sa ?? 0))).length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 140 }}>
      <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View>
          <Kicker>Your scouting desk</Kicker>
          <Display size={46} style={{ marginTop: 6 }}>My board</Display>
        </View>
        {board.length ? (
          <Press
            onPress={() => {
              const lines = TIERS.flatMap((t) => {
                const rows = board.filter((b) => b.tier === t).map((b) => ({ b, r: recruit(b.id) })).filter((x) => x.r);
                return rows.length ? [`${t.toUpperCase()}`, ...rows.map(({ b, r }) => `• ${r!.name}, ${posLabel(r!.pos)}, ${r!.hs.replace(/ High School$/, '')} (${r!.st})${r!.college ? `, ${r!.status === 'Signed' ? 'signed' : 'committed'} to ${r!.college}` : ''}${b.note ? ` — ${b.note}` : ''}`), ''] : [];
              });
              Share.share({ message: `My Pressbox big board, class of 2027\n\n${lines.join('\n')}` }).catch(() => {});
            }}
            style={st.shareBtn}
          >
            <Icon name="square.and.arrow.up" size={15} color={C.text} />
            <Text style={{ color: C.text, fontWeight: '800', fontSize: 13.5 }}>Share</Text>
          </Press>
        ) : null}
      </View>
      <View style={st.seg}>
        {SECTIONS.map((x) => (
          <Press key={x} onPress={() => setSec(x)} style={[st.segBtn, sec === x && st.segOn]}>
            <Text style={[st.segText, sec === x && { color: C.bg }]}>{x}{x === 'Scout board' && board.length ? ` · ${board.length}` : x === 'Teams' && following.length ? ` · ${following.length}` : ''}</Text>
          </Press>
        ))}
      </View>

      {sec === 'Scout board' ? (
        board.length ? (
          TIERS.map((t) => {
            const items = board.filter((b) => b.tier === t).map((b) => ({ b, r: recruit(b.id) })).filter((x) => x.r).sort((a, b) => a.r!.rank - b.r!.rank);
            if (!items.length) return null;
            return (
              <View key={t} style={{ marginTop: 12 }}>
                <View style={st.tierHead}>
                  <Text style={st.tierTitle}>{t}</Text>
                  <Text style={st.tierN}>{items.length}</Text>
                </View>
                <View style={st.panel}>
                  {items.map(({ b, r }, i) => r && (
                    <View key={r.id}>
                      {i > 0 ? <Hairline inset={16} /> : null}
                      <Press onPress={() => openRecruit(r.id)} style={st.card}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={st.name}>{r.name}</Text>
                            <Text style={st.pos}>{posLabel(r.pos)}</Text>
                          </View>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                            <Stars n={starsFor(r.grade)} size={10} />
                            <Text style={st.meta}>#{r.rank <= 300 ? r.rank : `${r.stateRank} ${r.st}`} · {school(r.school)?.name ?? r.hs.replace(/ High School$/, '')}</Text>
                          </View>
                          {b.note ? <Text style={st.note} numberOfLines={2}>“{b.note}”</Text> : null}
                        </View>
                        {r.college ? <CollegeLogo name={r.college} size={34} /> : <Text style={st.openTag}>OPEN</Text>}
                      </Press>
                    </View>
                  ))}
                </View>
              </View>
            );
          })
        ) : (
          <EmptyCard
            icon="bookmark.fill"
            title="Build your big board"
            text="Open any recruit and tap Add to board. Sort players into Must get, High and Watch, and write your own scouting notes, like a real college staff."
            cta="Browse the class of 2027"
            onPress={() => router.push('/(tabs)/recruits')}
          />
        )
      ) : null}

      {sec === 'Teams' ? (
        <>
          {following.length ? (
            <View style={[st.panel, { marginTop: 12 }]}>
              {following.map((id, i) => {
                const s = school(id);
                return s ? (
                  <View key={id}>
                    {i > 0 ? <Hairline inset={88} /> : null}
                    <RankRow s={s} rank={s.ranks[0]?.rank} record={s.ranks.find((r) => r.record)?.record} />
                  </View>
                ) : null;
              })}
            </View>
          ) : (
            <EmptyCard icon="heart.fill" title="Follow your schools" text="Follow a program from its page and it shows up here and on Today." cta="Find a school" onPress={() => router.push('/(tabs)/search')} />
          )}
          <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
            <Kicker>Home state</Kicker>
            <Text style={{ color: C.sub, marginTop: 6, fontSize: 14 }}>Pressbox shows this state's rankings and recruits first.</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingTop: 12 }}>
            {['TX', 'FL', 'CA', 'GA', 'AL', 'LA', 'OH', 'OK', 'AZ', 'MS', 'PA', 'IN', 'IL', 'VA', 'MD', 'KY', 'SC', 'CO', 'WA', 'TN', 'NC'].map((s) => (
              <Press key={s} onPress={() => set({ homeState: s })} style={[st.chip, homeState === s && { backgroundColor: C.gold, borderColor: C.gold }]}>
                <Text style={[st.chipText, homeState === s && { color: '#000' }]}>{STATE_NAME[s]}</Text>
              </Press>
            ))}
          </ScrollView>
        </>
      ) : null}

      {sec === 'Picks' ? (
        <>
          <View style={st.scoreBox}>
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={st.big}>{right}-{decided.length - right}</Text>
              <Kicker>Pick record</Kicker>
            </View>
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={st.big}>{picked.length - decided.length}</Text>
              <Kicker>Pending</Kicker>
            </View>
          </View>
          <Text style={{ color: C.sub, paddingHorizontal: 20, marginTop: 14, fontSize: 14, lineHeight: 20 }}>Tap a team on any upcoming title game to pick the winner. Your record updates when finals go in.</Text>
          <View style={{ paddingHorizontal: 16, gap: 10, marginTop: 14 }}>
            {games.filter(({ game, round }) => round !== 'State quarterfinals' && (game.status !== 'final' || picks[game.id])).map(({ game, bracket, round }) => (
              <GameCard key={game.id} g={game} label={`${bracket.label} · ${round.replace('State ', '')}`} pickable />
            ))}
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const EmptyCard = ({ icon, title, text, cta, onPress }: { icon: string; title: string; text: string; cta: string; onPress: () => void }) => (
  <View style={st.empty}>
    <View style={st.emptyIcon}><Icon name={icon as never} size={22} color={C.gold} /></View>
    <Display size={26} style={{ marginTop: 14, textAlign: 'center' }}>{title}</Display>
    <Text style={st.emptyText}>{text}</Text>
    <Press onPress={onPress} style={st.cta}><Text style={{ color: '#000', fontWeight: '800' }}>{cta}</Text></Press>
  </View>
);

const st = StyleSheet.create({
  shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, marginBottom: 6 },
  seg: { flexDirection: 'row', marginHorizontal: 20, marginTop: 16, backgroundColor: C.surface, borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.text },
  segText: { color: C.sub, fontWeight: '800', fontSize: 13 },
  tierHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginTop: 14, marginBottom: 10 },
  tierTitle: { color: C.text, fontFamily: F.display, fontSize: 19.2, textTransform: 'uppercase' },
  tierN: { color: C.bg, backgroundColor: C.gold, fontWeight: '900', fontSize: 12, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  panel: { marginHorizontal: 16, backgroundColor: C.surface, borderRadius: 18, overflow: 'hidden' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  name: { color: C.text, fontSize: 16.5, fontWeight: '800' },
  pos: { color: C.text, fontSize: 11, fontWeight: '800', backgroundColor: C.raised, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, overflow: 'hidden' },
  meta: { color: C.sub, fontSize: 13 },
  note: { color: C.text, fontSize: 13.5, marginTop: 6, fontStyle: 'italic', opacity: 0.85 },
  openTag: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  empty: { margin: 16, marginTop: 24, padding: 24, borderRadius: 24, backgroundColor: C.surface, alignItems: 'center' },
  emptyIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: C.sub, fontSize: 15, lineHeight: 21, textAlign: 'center', marginTop: 10 },
  cta: { marginTop: 18, backgroundColor: C.gold, paddingHorizontal: 18, height: 44, borderRadius: 22, justifyContent: 'center' },
  chip: { paddingHorizontal: 14, height: 34, borderRadius: 17, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, backgroundColor: C.surface, justifyContent: 'center' },
  chipText: { color: C.text, fontWeight: '700', fontSize: 13.5 },
  scoreBox: { flexDirection: 'row', marginHorizontal: 16, marginTop: 16, backgroundColor: C.surface, borderRadius: 20, paddingVertical: 18 },
  big: { color: C.gold, fontFamily: F.display, fontSize: 38.4, lineHeight: 40 },
});
