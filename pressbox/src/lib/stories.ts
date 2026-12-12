import { allGames, db, listName, playoffRun, posLabel, rankingList, recordOf, recruitsFor, school, starsFor, type Game, type School } from '@/data';
import { FINALISTS, HEISMAN } from '@/data/heisman';
import { C } from '@/lib/theme';

// Stories are built only from real data already in the app: ranks, playoff games, recruits, alumni.
export type Slide =
  | { kind: 'intro'; school: School; kicker: string }
  | { kind: 'ranks'; school: School; ranks: { rank: number; list: string }[]; record?: string }
  | { kind: 'games'; school: School; title: string; games: { g: Game; label: string }[] }
  | { kind: 'recruits'; school: School; list: { name: string; pos: string; stars: number; college?: string; rank: number }[] }
  | { kind: 'alumni'; school: School; list: { name: string; line: string }[] }
  | { kind: 'final'; label: string; g: Game; colors: [string, string] }
  | { kind: 'heisman'; idx: number };

export type Story = { id: string; title: string; ring: string; schoolId?: string; icon?: 'trophy' | 'football'; slides: Slide[] };

export const schoolStory = (s: School): Story => {
  const slides: Slide[] = [{ kind: 'intro', school: s, kicker: `${s.city}, ${s.state} · ${s.kind}` }];
  if (s.ranks.length) slides.push({ kind: 'ranks', school: s, ranks: s.ranks.slice(0, 4).map((r) => ({ rank: r.rank, list: listName(r.key) })), record: recordOf(s) });
  const run = playoffRun(s).filter(({ game }) => game.status === 'final' || !game.a.name.startsWith('Winner'));
  if (run.length) slides.push({ kind: 'games', school: s, title: '2026 playoff run', games: run.map(({ game, round }) => ({ g: game, label: round })) });
  const rec = recruitsFor(s.id).slice(0, 4);
  if (rec.length) slides.push({ kind: 'recruits', school: s, list: rec.map((r) => ({ name: r.name, pos: posLabel(r.pos), stars: starsFor(r.grade), college: r.college, rank: r.rank })) });
  const alumni = [
    ...s.gameAlumni.slice(0, 3).map((a) => ({ name: a.name, line: `${a.pos} · Madden 27 rating ${a.ovr}` })),
    ...s.collegeAlumni.filter((a) => !s.gameAlumni.some((g) => g.name === a.name)).slice(0, 4).map((a) => ({ name: a.name, line: `${a.pos} · ${a.college}` })),
  ].slice(0, 5);
  if (alumni.length) slides.push({ kind: 'alumni', school: s, list: alumni });
  return { id: s.id, title: s.name, ring: s.colors[0], schoolId: s.id, slides };
};

export const finalsStory = (): Story => {
  const finals = allGames().filter((x) => x.round === 'State final');
  return {
    id: 'finals',
    title: 'Title week',
    ring: C.gold,
    icon: 'trophy',
    slides: finals.map(({ game, bracket }) => {
      const sa = school(game.a.schoolId) ?? school(game.b.schoolId);
      return { kind: 'final' as const, label: bracket.label, g: game, colors: sa ? sa.colors : (['#0d2a5c', '#07080A'] as [string, string]) };
    }),
  };
};

export const heismanStory = (): Story => ({
  id: 'heisman',
  title: HEISMAN.winner ? 'Heisman' : 'Heisman',
  ring: '#C9963B',
  icon: 'trophy',
  slides: FINALISTS.map((_, i) => ({ kind: 'heisman' as const, idx: i })),
});

export const storyRow = (following: string[], homeState: string): Story[] => {
  const key = db.sources.some((x) => x.key === homeState) ? homeState : 'TX';
  const ids = [...following, ...rankingList(key).slice(0, 10).map((r) => r.school.id)];
  const seen = new Set<string>();
  const teams = ids.filter((id) => (seen.has(id) ? false : (seen.add(id), true))).map((id) => school(id)).filter((s): s is School => !!s).slice(0, 12);
  return [finalsStory(), heismanStory(), ...teams.map(schoolStory)];
};

export const storyById = (id: string, following: string[], homeState: string) => {
  if (id === 'finals') return finalsStory();
  if (id === 'heisman') return heismanStory();
  const s = school(id);
  return s ? schoolStory(s) : storyRow(following, homeState)[0];
};
