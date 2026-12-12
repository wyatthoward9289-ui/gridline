import DB from './db.json';

export type Rank = { key: string; scope: 'National' | 'State' | 'Regional'; rank: number; record?: string };
export type Alum = { name: string; pos: string; college: string };
export type GameAlum = { name: string; pos: string; ovr: number; team?: string };
export type About = { founded?: string; enrollment?: string; stadium?: string; district?: string; conference?: string; extract?: string; wiki?: string; nickname?: string; colorsText?: string };
export type School = {
  id: string; name: string; mascot: string; city: string; state: string; kind?: 'Public' | 'Private';
  colors: [string, string]; titles: string; ranks: Rank[]; gameAlumni: GameAlum[]; collegeAlumni: Alum[];
  sources: { label: string; url: string }[]; about?: About; nfl?: string[];
};
export type Recruit = {
  id: string; name: string; pos: string; hs: string; city: string; st: string; grade: number; rank: number;
  posRank: number; stateRank: number; college: string; status: 'Signed' | 'Committed' | ''; school?: string; espn?: string;
};
export type Highlight = { yt: string; schools: string[]; title: string; channel: string; date: string; len: string };
export type Team = { name: string; record?: string; schoolId?: string };
export type Game = { id: string; a: Team; b: Team; sa?: number; sb?: number; ot?: boolean; status: 'final' | 'scheduled' | 'live'; when?: string; site?: string };
export type Bracket = { id: string; label: string; cls: string; div: string; rounds: { name: string; games: Game[] }[] };
export type RankSource = { key: string; label: string; url: string; scope: Rank['scope']; date: string; short?: string };
export type Rivalry = {
  id: string; title: string; nickname: string; state: string; since: string; series: string; next: string; story: string;
  a: { name: string; id?: string; color: string; mascot: string }; b: { name: string; id?: string; color: string; mascot: string };
  sources: { label: string; url: string }[];
};
export type Venue = { id: string; name: string; city: string; state: string; address: string; opened: number; capacity: string; kind: string; hosts: string; colors: [string, string]; source: { label: string; url: string } };
export type Period = { kind: 'Dead' | 'Quiet' | 'Contact' | 'Evaluation'; start: string; end: string; note?: string };
export type KeyDate = { date: string; title: string; detail: string; url?: string };
export type Camp = { date: string; end?: string; name: string; org: string; city: string; state: string; venue?: string; status?: string; url: string };

type DBType = {
  updated: string;
  sources: RankSource[];
  schools: School[];
  recruits: Recruit[];
  recruitsSource: { label: string; date: string; url: string };
  highlights: Highlight[];
  brackets: Bracket[];
  sixMan: { label: string; game: Game }[];
  playoffSources: { label: string; url: string }[];
  finalsInfo: string;
  rivalries: Rivalry[];
  venues: Venue[];
  periods: Period[];
  periodInfo: Record<string, string>;
  keyDates: KeyDate[];
  camps: Camp[];
  allStar: Camp[];
  classRankings: { rank: number; school: string; commits?: number; note?: string }[];
  classSource: { label: string; date: string; url: string };
  calendarUrl: string;
};
export const db = DB as unknown as DBType;

export const SCHOOLS = db.schools;
export const RECRUITS = db.recruits;
const SCHOOL_MAP = new Map(SCHOOLS.map((s) => [s.id, s]));
const RECRUIT_MAP = new Map(RECRUITS.map((r) => [r.id, r]));
export const school = (id?: string) => (id ? SCHOOL_MAP.get(id) : undefined);
export const recruit = (id?: string) => (id ? RECRUIT_MAP.get(id) : undefined);

export const STATE_NAME: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'Washington, D.C.',
  FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana',
  ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska',
  NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio',
  OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas',
  UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};

export const source = (key: string) => db.sources.find((s) => s.key === key);
export const listName = (key: string) => {
  if (key === 'US') return 'SI Power 25';
  if (key === 'H300') return 'HSFA 300';
  const s = source(key);
  return s?.short ?? STATE_NAME[key] ?? key;
};

// Schools in a ranking list, in order.
export const rankingList = (key: string) =>
  SCHOOLS.flatMap((s) => {
    const r = s.ranks.find((x) => x.key === key);
    return r ? [{ school: s, rank: r.rank, record: r.record }] : [];
  }).sort((a, b) => a.rank - b.rank);

export const bestRank = (s: School) => {
  const order = (r: Rank) => (r.key === 'US' ? 0 : r.key === 'H300' ? 1 : 2) * 1000 + r.rank;
  return [...s.ranks].sort((a, b) => order(a) - order(b))[0];
};
export const stateRank = (s: School) => s.ranks.find((r) => r.scope !== 'National');
export const nationalRank = (s: School) => s.ranks.find((r) => r.key === 'H300') ?? s.ranks.find((r) => r.key === 'US');
export const recordOf = (s: School) => s.ranks.find((r) => r.record)?.record;

export const recruitsFor = (schoolId: string) => RECRUITS.filter((r) => r.school === schoolId).sort((a, b) => a.rank - b.rank);
export const highlightsFor = (schoolId: string) => db.highlights.filter((h) => h.schools.includes(schoolId));
export const commitsTo = (college: string) => RECRUITS.filter((r) => r.college === college).sort((a, b) => a.rank - b.rank);
export const alumniAt = (college: string) =>
  SCHOOLS.flatMap((s) => s.collegeAlumni.filter((a) => a.college.split(',').map((x) => x.trim()).includes(college)).map((a) => ({ ...a, school: s })));

export const starsFor = (grade: number) => (grade >= 90 ? 5 : grade >= 80 ? 4 : grade >= 70 ? 3 : 2);
export const posLabel = (pos: string) => (pos === 'QB-PP' ? 'QB' : pos === 'QB-DT' ? 'QB' : pos === 'TE-H' ? 'TE' : pos === 'TE-Y' ? 'TE' : pos);
export const POS_GROUPS: [string, string[]][] = [
  ['All', []], ['QB', ['QB', 'QB-PP', 'QB-DT']], ['RB', ['RB']], ['WR', ['WR']], ['TE', ['TE', 'TE-Y', 'TE-H']], ['OL', ['OT', 'OG', 'OC', 'IOL']],
  ['DL', ['DT', 'DE']], ['LB', ['LB', 'OLB', 'ILB']], ['DB', ['CB', 'S']], ['ATH', ['ATH']], ['K/P', ['K', 'P', 'LS']],
];

export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const ytWatch = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export const allGames = () => db.brackets.flatMap((b) => b.rounds.flatMap((r) => r.games.map((g) => ({ game: g, bracket: b, round: r.name }))));
export const sameTeam = (bracketName: string, s: School) => {
  const n = bracketName.toLowerCase();
  const nm = s.name.toLowerCase();
  return n === nm || n.endsWith(' ' + nm) || n === `${s.city.toLowerCase()} ${nm}`;
};
export const schoolForTeam = (t: Team) => (t.schoolId ? school(t.schoolId) : SCHOOLS.find((s) => s.state === 'TX' && sameTeam(t.name, s)));
export const playoffRun = (s: School) => (s.state !== 'TX' ? [] : allGames().filter(({ game }) => sameTeam(game.a.name, s) || sameTeam(game.b.name, s)));

export const fmtDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const fmtShort = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const todayIso = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
export const daysUntil = (iso: string, now = new Date()) => Math.ceil((new Date(`${iso}T12:00:00`).getTime() - now.getTime()) / 86400000);
