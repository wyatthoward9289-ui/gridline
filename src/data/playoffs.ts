// 2026 UIL (Texas) football playoffs, state quarterfinals through the state final.
// Sources: High School Football America quarterfinal scores (Dec 3-5, 2026), semifinal pairings and
// semifinal scores (Dec 10-12, 2026). State finals: AT&T Stadium, Arlington, Dec 16-19, 2026 (UIL).
// Live results can replace anything here through the live feed (src/lib/live.ts).

export type Team = { name: string; record?: string; schoolId?: string };
export type Game = {
  id: string;
  a: Team;
  b: Team;
  sa?: number; // score for a
  sb?: number; // score for b
  ot?: boolean;
  when?: string;
  site?: string;
  status: 'final' | 'scheduled' | 'live';
};
export type Bracket = { id: string; label: string; cls: string; div: string; rounds: { name: string; games: Game[] }[] };

export const PLAYOFF_SOURCES = [
  { label: 'High School Football America: state quarterfinal scores (Dec 3-5, 2026)', url: 'https://highschoolfootballamerica.com/texas-high-school-football-playoff-final-scores-for-december-3-5-2026/' },
  { label: 'High School Football America: state semifinal pairings', url: 'https://highschoolfootballamerica.com/2026-texas-high-school-football-uil-state-semifinal-pairings/' },
  { label: 'High School Football America: state semifinal scores (Dec 10-12, 2026)', url: 'https://highschoolfootballamerica.com/final-scores-from-2026-uil-texas-high-school-football-state-semifinals-december-10-12-2026/' },
  { label: 'UIL: 2026 state championship schedule', url: 'https://www.uiltexas.org/football/state' },
];
export const FINALS_INFO = 'State finals: AT&T Stadium, Arlington · Dec 16-19, 2026';

// Quarterfinal: "winner score|loser score", in bracket order (games 1+2 meet in semifinal 1, games 3+4 in semifinal 2).
// Semifinal: "teamA|recordA|teamB|recordB|scoreA|scoreB|when|site" (scores blank until final).
type Raw = { cls: string; div: string; qf: string[]; sf: string[]; final: string };
const RAW: Raw[] = [
  {
    cls: '6A', div: 'Division I',
    final: 'Sat, Dec 19 · 7:00 PM',
    qf: ['Allen 52|Lewisville 35', 'Duncanville 27|Waxahachie 17', 'Katy 37|Cypress Bridgeland 27', 'SA Northside Brennan 49|Round Rock 20'],
    sf: ['Allen|14-0|Duncanville|10-4|||Sat 1:00 PM|Mesquite Memorial Stadium, Mesquite', 'Katy|14-0|SA Brennan|13-1|||Sat 1:00 PM|McLane Stadium, Waco'],
  },
  {
    cls: '6A', div: 'Division II',
    final: 'Fri, Dec 18 · 7:00 PM',
    qf: ['Denton Guyer 35|Southlake Carroll 27', 'North Crowley 34|Spring Westfield 14', 'Sheldon C.E. King 50|Humble Atascocita 10', 'Austin Westlake 41|Dripping Springs 22'],
    sf: ['Denton Guyer|12-2|North Crowley|14-0|||Fri 7:00 PM|McKinney ISD Stadium, McKinney', 'Sheldon C.E. King|13-1|Austin Westlake|13-1|30|27|Fri 7:00 PM|Legacy Stadium, Katy'],
  },
  {
    cls: '5A', div: 'Division I',
    final: 'Sat, Dec 19 · 11:00 AM',
    qf: ['Denton Ryan 17|Amarillo 10', 'Frisco Lone Star 57|DeSoto 43', 'La Porte 55|Pflugerville Weiss 29', 'Comal Smithson Valley 63|Boerne Champion 21'],
    sf: ['Denton Ryan|12-1|Frisco Lone Star|14-0|||Sat 2:00 PM|Children\'s Health Stadium, Prosper', 'La Porte|12-2|Smithson Valley|13-0|||Sat 2:00 PM|Legacy Stadium, Katy'],
  },
  {
    cls: '5A', div: 'Division II',
    final: 'Fri, Dec 18 · 11:00 AM',
    qf: ['Argyle 42|Amarillo Palo Duro 28', 'Mansfield Timberview 38|Dallas South Oak Cliff 35 OT', 'Fort Bend Crawford 42|Port Neches-Groves 14', 'Boerne 38|Gregory-Portland 28'],
    sf: ['Argyle|13-1|Mansfield Timberview|14-0|||Fri 7:00 PM|Birdville ISD FAAC, North Richland Hills', 'Fort Bend Crawford|13-1|Boerne|14-0|||Fri 7:00 PM|McLane Stadium, Waco'],
  },
  {
    cls: '4A', div: 'Division I',
    final: 'Sat, Dec 19 · 3:00 PM',
    qf: ['Springtown 56|Decatur 42', 'Lindale 35|Longview Pine Tree 7', 'Stephenville 43|Stafford 14', 'Comal Davenport 35|CC Calallen 33'],
    sf: ['Springtown|9-5|Lindale|14-0|||Fri 7:00 PM|Children\'s Health Stadium, Prosper', 'Stephenville|14-0|SA Davenport|11-3|||Sat 3:00 PM|The Pfield, Pflugerville'],
  },
  {
    cls: '4A', div: 'Division II',
    final: 'Fri, Dec 18 · 3:00 PM',
    qf: ['Brock 34|Graham 27', 'Carthage 42|Gilmer 35', 'West Orange-Stark 63|Madisonville 0', 'Robinson 46|Wimberley 29'],
    sf: ['Brock|13-1|Carthage|12-1|||Fri 7:00 PM|City Bank Stadium, Forney', 'West Orange-Stark|12-2|Robinson|12-2|28|38|Fri 7:00 PM|Cy-Fair FCU Stadium, Cypress'],
  },
  {
    cls: '3A', div: 'Division I',
    final: 'Thu, Dec 17 · 7:00 PM',
    qf: ['Wall 31|Peaster 10', 'Gunter 34|Atlanta 17', 'Columbus 49|Lorena 21', 'Yoakum 51|Hallettsville 21'],
    sf: ['Wall|13-1|Gunter|13-1|7|28|Thu 6:30 PM|Shotwell Stadium, Abilene', 'Columbus|14-0|Yoakum|12-2|28|14|Thu 7:00 PM|The Pfield, Pflugerville'],
  },
  {
    cls: '3A', div: 'Division II',
    final: 'Thu, Dec 17 · 11:00 AM',
    qf: ['Canadian 35|Jacksboro 34', 'Bells 65|Maypearl 42', 'Jefferson 33|Newton 28', 'East Bernard 7|Poth 3'],
    sf: ['Canadian|11-3|Bells|12-2|||Fri 7:00 PM|Memorial Stadium, Wichita Falls', 'Jefferson|13-1|East Bernard|13-1|42|28|Thu 7:00 PM|Waco ISD Stadium, Waco'],
  },
  {
    cls: '2A', div: 'Division I',
    final: 'Thu, Dec 17 · 3:00 PM',
    qf: ['Panhandle 56|Spearman 7', 'Muenster 55|Mason 47', 'San Augustine 40|Price Carlisle 35', 'Shiner 28|Thorndale 21'],
    sf: ['Panhandle|10-4|Muenster|13-1|7|49|Thu 6:00 PM|Fair Park Stadium, Childress', 'San Augustine|12-2|Shiner|14-0|13|35|Thu 7:00 PM|Randall Reed Stadium, New Caney'],
  },
  {
    cls: '2A', div: 'Division II',
    final: 'Wed, Dec 16 · 7:00 PM',
    qf: ['Gruver 14|Wink 13', 'Windthorst 56|Santo 27', 'Collinsville 35|Lindsay 21', 'Bremond 40|La Villa 0'],
    sf: ['Gruver|14-0|Windthorst|13-1|18|34|Thu 7:00 PM|Patriot Stadium, Lubbock', 'Collinsville|14-0|Bremond|14-0|10|35|Thu 7:00 PM|Wildcat Stadium, Godley'],
  },
];

const side = (s: string): [string, number, boolean] => {
  const ot = / OT$/.test(s);
  const m = s.replace(/ OT$/, '').match(/^(.*) (\d+)$/)!;
  return [m[1], Number(m[2]), ot];
};

const build = (r: Raw): Bracket => {
  const id = `tx-${r.cls}-${r.div === 'Division I' ? 'd1' : 'd2'}`.toLowerCase();
  const qf: Game[] = r.qf.map((g, i) => {
    const [w, l] = g.split('|');
    const [wn, ws] = side(w);
    const [ln, ls, ot] = side(l);
    return { id: `${id}-qf${i + 1}`, a: { name: wn }, b: { name: ln }, sa: ws, sb: ls, ot, status: 'final' };
  });
  const sf: Game[] = r.sf.map((g, i) => {
    const [a, ra, b, rb, sa, sb, when, site] = g.split('|');
    const done = sa !== '' && sb !== '';
    return {
      id: `${id}-sf${i + 1}`, a: { name: a, record: ra }, b: { name: b, record: rb },
      ...(done ? { sa: Number(sa), sb: Number(sb) } : null), when, site, status: done ? 'final' : 'scheduled',
    };
  });
  const winner = (g: Game): Team | undefined => (g.status === 'final' && g.sa !== undefined && g.sb !== undefined ? (g.sa > g.sb ? g.a : g.b) : undefined);
  const w1 = winner(sf[0]);
  const w2 = winner(sf[1]);
  const final: Game = {
    id: `${id}-f`,
    a: w1 ? { name: w1.name } : { name: `Winner: ${sf[0].a.name} / ${sf[0].b.name}` },
    b: w2 ? { name: w2.name } : { name: `Winner: ${sf[1].a.name} / ${sf[1].b.name}` },
    when: r.final, site: 'AT&T Stadium, Arlington', status: 'scheduled',
  };
  return { id, label: `${r.cls} ${r.div}`, cls: r.cls, div: r.div, rounds: [{ name: 'State quarterfinals', games: qf }, { name: 'State semifinals', games: sf }, { name: 'State final', games: [final] }] };
};

export const TX_BRACKETS: Bracket[] = RAW.map(build);

// Six-man plays its semifinals a week earlier, so its state finals are already set (UIL schedule).
export const SIX_MAN_FINALS: { label: string; game: Game }[] = [
  { label: '1A Six-Man Division I', game: { id: 'tx-1a-d1-f', a: { name: 'Jayton', record: '13-1' }, b: { name: 'Gordon', record: '13-0' }, when: 'Wed, Dec 16 · 2:00 PM', site: 'AT&T Stadium, Arlington', status: 'scheduled' } },
  { label: '1A Six-Man Division II', game: { id: 'tx-1a-d2-f', a: { name: 'Motley County', record: '13-1' }, b: { name: 'Strawn', record: '12-2' }, when: 'Wed, Dec 16 · 11:00 AM', site: 'AT&T Stadium, Arlington', status: 'scheduled' } },
];

// Apply live results (from the live feed) on top of the bundled ones and re-seed the final.
export function withLive(brackets: Bracket[], live: Record<string, Partial<Game>>): Bracket[] {
  return brackets.map((b) => {
    const rounds = b.rounds.map((r) => ({ ...r, games: r.games.map((g) => (live[g.id] ? { ...g, ...live[g.id] } : g)) }));
    const [sf1, sf2] = rounds[1].games;
    const win = (g: Game) => (g.status === 'final' && g.sa !== undefined && g.sb !== undefined ? (g.sa > g.sb ? g.a : g.b) : undefined);
    const f = rounds[2].games[0];
    const fa = win(sf1);
    const fb = win(sf2);
    rounds[2].games[0] = { ...f, a: fa ? { name: fa.name } : f.a, b: fb ? { name: fb.name } : f.b, ...live[f.id] };
    return { ...b, rounds };
  });
}

// Bracket names use the UIL's style ("Comal Smithson Valley"); match them to a school name.
const PREFIXES = /^(SA Northside |SA |Comal |Sheldon |Austin |Denton |Frisco |Mansfield |Fort Bend |Cypress |Spring |Humble |Dallas |Longview |CC |Amarillo |Boerne |Pflugerville |Richmond )/;
export const sameTeam = (bracketName: string, schoolName: string) =>
  !bracketName.startsWith('Winner') &&
  (bracketName === schoolName || bracketName.replace(PREFIXES, '') === schoolName || (schoolName.length > 4 && bracketName.endsWith(` ${schoolName}`)));

// A school's games in the bracket, as short lines.
export function playoffRunFor(schoolName: string, brackets: Bracket[] = TX_BRACKETS) {
  for (const b of brackets) {
    const games = b.rounds.flatMap((r) =>
      r.games
        .filter((g) => sameTeam(g.a.name, schoolName) || sameTeam(g.b.name, schoolName))
        .map((g) => {
          const us = sameTeam(g.a.name, schoolName) ? 'a' : 'b';
          const them = us === 'a' ? g.b : g.a;
          const done = g.status === 'final' && g.sa !== undefined && g.sb !== undefined;
          const ours = us === 'a' ? g.sa : g.sb;
          const theirs = us === 'a' ? g.sb : g.sa;
          const text = done ? `${ours! > theirs! ? 'Won' : 'Lost'} ${ours}-${theirs} vs ${them.name}${g.ot ? ' (OT)' : ''}` : `vs ${them.name.startsWith('Winner') ? 'TBD' : them.name}${g.when ? ` · ${g.when}` : ''}${g.site ? ` · ${g.site}` : ''}`;
          const round = r.name.replace('State ', '');
          return { id: g.id, round: round[0].toUpperCase() + round.slice(1), text };
        }),
    );
    if (games.length) return { label: b.label, games };
  }
  return null;
}
