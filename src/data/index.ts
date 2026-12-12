import { HIGHLIGHTS } from './highlights';
// Gridline data.
// Real: school names, cities, title history, notable alumni and Madden NFL 27 ratings
// (public sources: Wikipedia, local news, EA's Madden 27 ratings pages, Dec 2026).
// Sample: current high school players, scores, posts, NIL deals and rankings order.

import { buildRankedSchools } from './schools-ranked';

export type StateCode = string;

export type Alum = { name: string; pos: string; college: string; division?: 'D1' | 'D2' | 'D3' };
export type GameAlum = { name: string; pos: string; ovr: number; team?: string };
export type School = {
  id: string;
  name: string;
  mascot: string;
  city: string;
  state: StateCode;
  colors: [string, string];
  titles: string;
  titlesShort: string;
  gameAlumni: GameAlum[];
  collegeAlumni: Alum[];
  sources: { label: string; url: string }[];
  sample?: boolean;
  kind?: 'Public' | 'Private';
  ranks?: { key: string; scope: 'National' | 'State' | 'Regional'; rank: number; record?: string }[];
  colorsGuess?: boolean;
  alumniPending?: boolean;
};

const W = 'https://en.wikipedia.org/wiki/';

export const SCHOOLS: School[] = [
  {
    id: 'wl', name: 'Westlake', mascot: 'Chaparrals', city: 'Austin', state: 'TX', colors: ['#c8102e', '#1d3f94'],
    titles: 'Three straight state titles, 2019–21', titlesShort: '3-peat',
    gameAlumni: [{ name: 'Cade Klubnik', pos: 'QB', ovr: 67 }, { name: 'Sam Ehlinger', pos: 'QB', ovr: 57 }],
    collegeAlumni: [
      { name: 'Drew Brees', pos: 'QB', college: 'Purdue' }, { name: 'Nick Foles', pos: 'QB', college: 'Michigan State, Arizona' },
      { name: 'Justin Tucker', pos: 'K', college: 'Texas' }, { name: 'Sam Ehlinger', pos: 'QB', college: 'Texas' },
      { name: 'Cade Klubnik', pos: 'QB', college: 'Clemson' }, { name: 'Jaden Greathouse', pos: 'WR', college: 'Notre Dame' },
      { name: 'Colton Vasek', pos: 'DE', college: 'Texas' }, { name: 'Ethan Burke', pos: 'DE', college: 'Texas' },
      { name: 'Bray Lynch', pos: 'WR', college: 'Indiana' },
    ],
    sources: [{ label: 'Wikipedia', url: W + 'Westlake_High_School_(Texas)' }],
  },
  {
    id: 'lt', name: 'Lake Travis', mascot: 'Cavaliers', city: 'Austin', state: 'TX', colors: ['#c8102e', '#111111'],
    titles: '6 state titles: 2007–11 and 2016', titlesShort: '6',
    gameAlumni: [{ name: 'Baker Mayfield', pos: 'QB', ovr: 75 }],
    collegeAlumni: [
      { name: 'Baker Mayfield', pos: 'QB', college: 'Texas Tech, Oklahoma' }, { name: 'Garrett Wilson', pos: 'WR', college: 'Ohio State' },
      { name: 'Garrett Gilbert', pos: 'QB', college: 'Texas, SMU' }, { name: 'Todd Reesing', pos: 'QB', college: 'Kansas' },
      { name: 'Michael Brewer', pos: 'QB', college: 'Texas Tech, Virginia Tech' }, { name: 'Hudson Card', pos: 'QB', college: 'Texas, Purdue' },
      { name: 'Cameron Dicker', pos: 'K', college: 'Texas' }, { name: 'Nate Yarnell', pos: 'QB', college: 'Pittsburgh' },
      { name: 'Lake McRee', pos: 'TE', college: 'USC' },
    ],
    sources: [{ label: 'Wikipedia', url: W + 'Lake_Travis_High_School' }],
  },
  {
    id: 'hp', name: 'Highland Park', mascot: 'Scots', city: 'Dallas', state: 'TX', colors: ['#1b3f8b', '#f2c230'],
    titles: 'Four straight state titles, 2016–19', titlesShort: '4-peat',
    gameAlumni: [{ name: 'Matthew Stafford', pos: 'QB', ovr: 96 }],
    collegeAlumni: [
      { name: 'Matthew Stafford', pos: 'QB', college: 'Georgia' }, { name: 'Bobby Layne', pos: 'QB', college: 'Texas' },
      { name: 'Doak Walker', pos: 'RB', college: 'SMU' },
    ],
    sources: [{ label: 'People Newspapers', url: 'https://www.peoplenewspapers.com/sponsored-content/2019/08/hp-looks-to-join-rare-4-peat-company/' }],
  },
  {
    id: 'al', name: 'Allen', mascot: 'Eagles', city: 'Allen', state: 'TX', colors: ['#13294b', '#c8102e'],
    titles: '5 state titles: 2008, 2012–14, 2017', titlesShort: '5',
    gameAlumni: [{ name: 'Kyler Murray', pos: 'QB', ovr: 76 }],
    collegeAlumni: [
      { name: 'Kyler Murray', pos: 'QB', college: 'Texas A&M, Oklahoma' }, { name: 'Greg Little', pos: 'OT', college: 'Ole Miss' },
      { name: 'Cedric Ogbuehi', pos: 'OT', college: 'Texas A&M' }, { name: 'Levi Onwuzurike', pos: 'DT', college: 'Washington' },
      { name: 'J.D. Walton', pos: 'C', college: 'Baylor' }, { name: 'Jalen Guyton', pos: 'WR', college: 'North Texas' },
      { name: 'Jordyn Tyson', pos: 'WR', college: 'Arizona State' }, { name: 'General Booty', pos: 'QB', college: 'Louisiana-Monroe' },
    ],
    sources: [{ label: 'Wikipedia', url: W + 'Allen_High_School_(Texas)' }],
  },
  {
    id: 'sc', name: 'Southlake Carroll', mascot: 'Dragons', city: 'Southlake', state: 'TX', colors: ['#00563f', '#111111'],
    titles: '8 state titles, most recent 2011', titlesShort: '8',
    gameAlumni: [{ name: 'Quinn Ewers', pos: 'QB', ovr: 63 }],
    collegeAlumni: [
      { name: 'Quinn Ewers', pos: 'QB', college: 'Ohio State, Texas' }, { name: 'Chase Daniel', pos: 'QB', college: 'Missouri' },
      { name: 'Kenny Hill', pos: 'QB', college: 'Texas A&M, TCU' }, { name: 'Tre’ Newton', pos: 'RB', college: 'Texas' },
      { name: 'Cade Foster', pos: 'K', college: 'Alabama' }, { name: 'Lil’Jordan Humphrey', pos: 'WR', college: 'Texas' },
      { name: 'Kyle Padron', pos: 'QB', college: 'SMU, Eastern Washington' }, { name: 'RJ Maryland', pos: 'TE', college: 'SMU' },
    ],
    sources: [{ label: 'Wikipedia', url: W + 'Carroll_Senior_High_School' }],
  },
  {
    id: 'kt', name: 'Katy', mascot: 'Tigers', city: 'Katy', state: 'TX', colors: ['#b5121b', '#ffffff'],
    titles: '9 state titles, most recent 2020', titlesShort: '9',
    gameAlumni: [{ name: 'Andy Dalton', pos: 'QB', ovr: 70 }],
    collegeAlumni: [
      { name: 'Andy Dalton', pos: 'QB', college: 'TCU' }, { name: 'Rodney Anderson', pos: 'RB', college: 'Oklahoma' },
      { name: 'Moro Ojomo', pos: 'DT', college: 'Texas' }, { name: 'Eric Heitmann', pos: 'C', college: 'Stanford' },
      { name: 'Paddy Fisher', pos: 'LB', college: 'Northwestern' }, { name: 'Nic Anderson', pos: 'WR', college: 'Oklahoma, LSU' },
      { name: 'Dalton Johnson', pos: 'S', college: 'Arizona' },
    ],
    sources: [{ label: 'Wikipedia', url: W + 'Katy_High_School' }],
  },
  {
    id: 'md', name: 'Mater Dei', mascot: 'Monarchs', city: 'Santa Ana', state: 'CA', colors: ['#b31b1b', '#8a8d8f'],
    titles: 'CIF state champions in 2024', titlesShort: '2024',
    gameAlumni: [{ name: 'Amon-Ra St. Brown', pos: 'WR', ovr: 95, team: 'Detroit' }, { name: 'Bryce Young', pos: 'QB', ovr: 84 }],
    collegeAlumni: [
      { name: 'Bryce Young', pos: 'QB', college: 'Alabama' }, { name: 'Amon-Ra St. Brown', pos: 'WR', college: 'USC' },
      { name: 'Matt Leinart', pos: 'QB', college: 'USC' }, { name: 'JT Daniels', pos: 'QB', college: 'USC, Georgia, West Virginia, Rice' },
      { name: 'Bru McCoy', pos: 'WR', college: 'USC, Tennessee' }, { name: 'Raleek Brown', pos: 'RB', college: 'Texas' },
      { name: 'Kyron Hudson', pos: 'WR', college: 'Penn State' }, { name: 'Domani Jackson', pos: 'CB', college: 'Alabama' },
    ],
    sources: [{ label: 'Wikipedia', url: W + 'Mater_Dei_High_School_(Santa_Ana,_California)' }],
  },
  {
    id: 'sta', name: 'St. Thomas Aquinas', mascot: 'Raiders', city: 'Fort Lauderdale', state: 'FL', colors: ['#0b3d91', '#f2b632'],
    titles: '17 Florida state titles through 2025, including seven straight', titlesShort: '17',
    gameAlumni: [{ name: 'Nick Bosa', pos: 'EDGE', ovr: 92, team: 'San Francisco' }],
    collegeAlumni: [
      { name: 'Nick Bosa', pos: 'DE', college: 'Ohio State' }, { name: 'Joey Bosa', pos: 'DE', college: 'Ohio State' },
      { name: 'Michael Irvin', pos: 'WR', college: 'Miami' }, { name: 'Geno Atkins', pos: 'DT', college: 'Georgia' },
      { name: 'Dallas Turner', pos: 'EDGE', college: 'Alabama' }, { name: 'Jordan Battle', pos: 'S', college: 'Alabama' },
      { name: 'Elijah Moore', pos: 'WR', college: 'Ole Miss' }, { name: 'Nik Bonitto', pos: 'EDGE', college: 'Oklahoma' },
      { name: 'Tyreak Sapp', pos: 'DL', college: 'Florida' },
    ],
    sources: [{ label: 'Wikipedia', url: W + 'St._Thomas_Aquinas_High_School_(Florida)' }],
  },
  {
    id: 'mf', name: 'Mesquite Flats', mascot: 'Coyotes', city: 'Sample town', state: 'TX', colors: ['#d4691b', '#222222'],
    titles: 'Made-up school for the demo', titlesShort: '0', sample: true, gameAlumni: [],
    collegeAlumni: [
      { name: 'Hunter Day', pos: 'QB', college: 'West Texas A&M', division: 'D2' },
      { name: 'Eli Vance', pos: 'DE', college: 'McMurry', division: 'D3' },
    ],
    sources: [],
  },
];
for (const s of SCHOOLS) if (!s.sample) s.kind = s.id === 'md' || s.id === 'sta' ? 'Private' : 'Public';
SCHOOLS.push(...buildRankedSchools(SCHOOLS));
SCHOOLS.sort((a, b) => Number(!!a.sample) - Number(!!b.sample));
const SCHOOL_MAP = new Map(SCHOOLS.map((s) => [s.id, s]));
export const schoolById = (id: string) => SCHOOL_MAP.get(id)!;
export const findSchool = (id: string) => SCHOOL_MAP.get(id);
// Adds a school that came from the online database (kept ahead of the made-up demo schools).
export const registerSchool = (school: School) => {
  const firstSample = SCHOOLS.findIndex((s) => s.sample);
  SCHOOLS.splice(firstSample < 0 ? SCHOOLS.length : firstSample, 0, school);
  SCHOOL_MAP.set(school.id, school);
};

export const STATE_NAME: Record<string, string> = {
  TX: 'Texas', FL: 'Florida', CA: 'California', GA: 'Georgia', AL: 'Alabama', LA: 'Louisiana',
  OH: 'Ohio', OK: 'Oklahoma', AZ: 'Arizona', TN: 'Tennessee', NV: 'Nevada', IN: 'Indiana',
  NC: 'North Carolina', VA: 'Virginia', PA: 'Pennsylvania', KY: 'Kentucky', SC: 'South Carolina', MS: 'Mississippi',
  MD: 'Maryland', WA: 'Washington', IL: 'Illinois', CO: 'Colorado', UT: 'Utah', ID: 'Idaho', WY: 'Wyoming', MT: 'Montana',
  SD: 'South Dakota', ND: 'North Dakota',
};
export const stateLabel = (st: string) => st;

// College color badges: team colors, not official logos.
export const COLLEGES: Record<string, [string, string]> = {
  Texas: ['#bf5700', 'TEX'], Oklahoma: ['#841617', 'OU'], 'Ohio State': ['#bb0000', 'OSU'], Alabama: ['#9e1b32', 'BAMA'],
  Georgia: ['#ba0c2f', 'UGA'], USC: ['#990000', 'USC'], 'Texas A&M': ['#500000', 'A&M'], 'Texas Tech': ['#cc0000', 'TTU'],
  TCU: ['#4d1979', 'TCU'], Baylor: ['#154734', 'BU'], SMU: ['#0033a0', 'SMU'], Purdue: ['#9d7a2b', 'PU'], Arizona: ['#0c234b', 'UA'],
  Clemson: ['#f56600', 'CU'], 'Notre Dame': ['#0c2340', 'ND'], Indiana: ['#990000', 'IU'], Kansas: ['#0051ba', 'KU'],
  Pittsburgh: ['#003594', 'PITT'], 'Virginia Tech': ['#861f41', 'VT'], 'Ole Miss': ['#14213d', 'UM'], Washington: ['#4b2e83', 'UW'],
  'North Texas': ['#00853e', 'UNT'], 'Arizona State': ['#8c1d40', 'ASU'], 'Louisiana-Monroe': ['#800029', 'ULM'], Missouri: ['#000000', 'MIZ'],
  'Eastern Washington': ['#a10022', 'EWU'], Stanford: ['#8c1515', 'STAN'], Northwestern: ['#4e2a84', 'NU'], LSU: ['#461d7c', 'LSU'],
  'Penn State': ['#041e42', 'PSU'], Rice: ['#00205b', 'RICE'], Tennessee: ['#ff8200', 'UT'], Miami: ['#005030', 'MIA'],
  Florida: ['#0021a5', 'UF'], Oregon: ['#154733', 'UO'], Michigan: ['#00274c', 'MICH'], 'Florida State': ['#782f40', 'FSU'],
  UCLA: ['#2d68c4', 'UCLA'], Utah: ['#cc0000', 'UTAH'], Houston: ['#c8102e', 'UH'], UTSA: ['#0c2340', 'UTSA'],
  'West Texas A&M': ['#5c0025', 'WT'], McMurry: ['#7a0019', 'MC'], 'Michigan State': ['#18453b', 'MSU'], 'West Virginia': ['#002855', 'WVU'],
};

export type Player = {
  id: string; name: string; pos: string; school: string; stars: number; rating: number;
  ht: string; wt: number; forty: string; gpa: string; committed: string | null; offers: string[];
  trend: number; nil: string; year: string; stat: string;
};
// Made-up players. Real high school players are minors.
export const PLAYERS: Player[] = [
  { id: 'p1', name: 'Jaylen Carter', pos: 'QB', school: 'wl', stars: 5, rating: 99, ht: "6'3", wt: 210, forty: '4.58', gpa: '3.6', committed: 'Texas', offers: ['Texas', 'Alabama', 'Georgia', 'Oregon', 'LSU', 'Ohio State'], trend: 1, nil: '$310K', year: '2027', stat: '3,412 pass yds · 38 TD' },
  { id: 'p2', name: 'Micah Oduya', pos: 'EDGE', school: 'sta', stars: 5, rating: 99, ht: "6'5", wt: 245, forty: '4.62', gpa: '3.2', committed: null, offers: ['Georgia', 'Alabama', 'Miami', 'Texas', 'Florida State', 'Ohio State', 'USC'], trend: 2, nil: '$285K', year: '2027', stat: '17 sacks · 24 TFL' },
  { id: 'p3', name: 'Tavion Reed', pos: 'WR', school: 'md', stars: 5, rating: 98, ht: "6'1", wt: 185, forty: '4.39', gpa: '3.4', committed: 'USC', offers: ['USC', 'Oregon', 'Texas', 'Ohio State', 'LSU'], trend: 0, nil: '$240K', year: '2027', stat: '1,288 rec yds · 16 TD' },
  { id: 'p4', name: 'Roman Alvarez', pos: 'OT', school: 'kt', stars: 4, rating: 96, ht: "6'6", wt: 300, forty: '5.08', gpa: '3.9', committed: 'Texas A&M', offers: ['Texas A&M', 'Texas', 'Oklahoma', 'Michigan'], trend: 0, nil: '$120K', year: '2027', stat: '2 sacks allowed' },
  { id: 'p5', name: 'Kai Sutton', pos: 'CB', school: 'al', stars: 4, rating: 95, ht: "6'0", wt: 180, forty: '4.41', gpa: '3.1', committed: null, offers: ['TCU', 'Texas', 'Baylor', 'Oklahoma', 'Texas Tech', 'SMU'], trend: 3, nil: '$105K', year: '2027', stat: '6 INT · 14 PBU' },
  { id: 'p6', name: 'Dante Hollis', pos: 'RB', school: 'hp', stars: 4, rating: 94, ht: "5'11", wt: 205, forty: '4.47', gpa: '3.0', committed: 'Ohio State', offers: ['Ohio State', 'Michigan', 'Penn State', 'Notre Dame'], trend: -1, nil: '$95K', year: '2027', stat: '1,904 rush yds · 24 TD' },
  { id: 'p7', name: 'Brady Whitlock', pos: 'LB', school: 'lt', stars: 4, rating: 93, ht: "6'2", wt: 225, forty: '4.6', gpa: '3.7', committed: null, offers: ['Texas', 'Baylor', 'Houston', 'Arizona State'], trend: 4, nil: '$80K', year: '2027', stat: '131 tackles' },
  { id: 'p8', name: 'Cole Hampton', pos: 'QB', school: 'sc', stars: 4, rating: 92, ht: "6'2", wt: 200, forty: '4.7', gpa: '3.8', committed: 'Oregon', offers: ['Oregon', 'Washington', 'UCLA', 'Utah'], trend: 0, nil: '$110K', year: '2027', stat: '2,980 pass yds · 31 TD' },
  { id: 'p9', name: 'Jace Lumpkin', pos: 'ATH', school: 'mf', stars: 3, rating: 87, ht: "5'10", wt: 175, forty: '4.49', gpa: '3.3', committed: null, offers: ['Texas Tech', 'North Texas', 'UTSA'], trend: 5, nil: '$15K', year: '2027', stat: '2,100 all-purpose yds' },
  { id: 'p10', name: 'Marcus Tillman', pos: 'WR', school: 'lt', stars: 4, rating: 91, ht: "6'2", wt: 190, forty: '4.45', gpa: '3.5', committed: null, offers: ['Texas', 'Texas Tech', 'Baylor'], trend: 2, nil: '$60K', year: '2028', stat: '902 rec yds · 11 TD' },
  { id: 'p11', name: 'Isaiah Brooks', pos: 'S', school: 'wl', stars: 3, rating: 88, ht: "6'0", wt: 185, forty: '4.55', gpa: '3.9', committed: null, offers: ['SMU', 'Rice', 'North Texas'], trend: 1, nil: '$20K', year: '2028', stat: '5 INT · 88 tackles' },
];
export const playerById = (id: string) => PLAYERS.find((p) => p.id === id)!;

export type Comment = { id: string; user: string; text: string; hidden?: boolean; mine?: boolean };
export type Clip = {
  id: string; user: string; school: string; tag: string; num: string; caption: string; likes: number;
  comments: Comment[]; sound: string; verified?: boolean; sample?: boolean; videoUri?: string; playerId?: string; mine?: boolean;
  yt?: string; date?: string; len?: string; // real YouTube highlight
  link?: { source: 'youtube' | 'tiktok' | 'hudl'; url: string; videoId: string }; cloudId?: number; // posted from a link
};
// Real highlight videos as feed clips (see highlights.ts).
export const REAL_CLIPS: Clip[] = HIGHLIGHTS.map((h) => ({
  id: `yt-${h.yt}`, user: h.channel, school: h.schools[0], tag: 'Highlight', num: '', caption: h.title, likes: 0, comments: [],
  sound: `${h.channel} · YouTube`, yt: h.yt, date: h.date, len: h.len,
}));

export const CLIPS: Clip[] = [
  { id: 'c1', user: 'txhsfb.edits', school: 'wl', tag: 'Edit', num: '9', caption: 'Westlake alumni QB room: Brees, Foles, Ehlinger, Klubnik. Name a better one.', likes: 9034, sound: 'Original audio · txhsfb.edits',
    comments: [{ id: 'k1', user: 'chaps4life', text: 'No school comes close' }, { id: 'k2', user: 'lt_cavs', text: 'Lake Travis has Baker tho' }, { id: 'k3', user: 'troll_acct', text: '[removed: flagged language]', hidden: true }] },
  { id: 'c2', user: 'Jaylen Carter', playerId: 'p1', school: 'wl', tag: 'Highlight', num: '7', caption: 'Week 10 film is up. Committed to Texas. Hook em 🤘', likes: 2841, sound: 'Game audio', verified: true, sample: true,
    comments: [{ id: 'k4', user: 'Coach V', text: 'That read on the 3rd TD was elite.' }, { id: 'k5', user: 'scout_jt', text: 'Release is quick. Footwork is clean.' }] },
  { id: 'c3', user: 'gridline.texas', school: 'hp', tag: 'History', num: '9', caption: 'Matthew Stafford went to Highland Park and is a 96 in Madden 27. The Scots also won 4 straight state titles from 2016 to 2019.', likes: 5120, sound: 'Gridline Originals', verified: true,
    comments: [{ id: 'k6', user: 'scotsnation', text: 'HP built different' }, { id: 'k7', user: 'madden_dude', text: 'Stafford in the 96 club is crazy' }] },
  { id: 'c4', user: 'Micah Oduya', playerId: 'p2', school: 'sta', tag: 'Camp', num: '44', caption: '1-on-1 reps from the Florida camp circuit. Who wants to see more?', likes: 3377, sound: 'Original audio', verified: true, sample: true,
    comments: [{ id: 'k8', user: 'dline_univ', text: 'That swim move is nasty' }] },
  { id: 'c5', user: 'gridline.national', school: 'md', tag: 'History', num: '13', caption: 'Mater Dei to the league: Bryce Young (84) and Amon-Ra St. Brown (95) are both in Madden 27.', likes: 7102, sound: 'Gridline Originals', verified: true,
    comments: [{ id: 'k9', user: 'monarch_fan', text: 'Amon-Ra a 95 is deserved' }] },
  { id: 'c6', user: 'Jace Lumpkin', playerId: 'p9', school: 'mf', tag: 'Highlight', num: '4', caption: 'Small school, big plays. 2,100 all-purpose yards this year. Coaches, DMs open.', likes: 1288, sound: 'Game audio', sample: true,
    comments: [{ id: 'k10', user: 'coyote_country', text: 'Most underrated player in West Texas' }] },
];

export type Game = {
  id: string; home: string; away: string; homeScore?: number; awayScore?: number;
  status: 'live' | 'final' | 'next'; label: string; pickPct: number;
  plays: [string, string][]; chat: Comment[];
  // Sample box score: points by quarter [away, home] and team stats [label, away, home].
  quarters?: [number[], number[]]; stats?: [string, number, number][];
};
// Sample matchups and scores.
export const GAMES: Game[] = [
  { id: 'g1', home: 'wl', away: 'lt', homeScore: 24, awayScore: 21, status: 'live', label: 'Q4 · 2:11', pickPct: 62,
    quarters: [[7, 3, 8, 3], [7, 10, 0, 7]], stats: [['Total yards', 341, 372], ['Passing', 228, 196], ['Rushing', 113, 176], ['First downs', 18, 21], ['Turnovers', 1, 0], ['Penalties', 6, 4]],
    plays: [['Westlake TD', '12-yd run, 2:11 Q4'], ['Lake Travis FG', '38 yds, 6:40 Q4'], ['Lake Travis TD', '44-yd pass, 0:22 Q3']],
    chat: [{ id: 'm1', user: 'chaps4life', text: 'DEFENSE 🔥' }, { id: 'm2', user: 'cavsfan', text: 'one more drive' }, { id: 'm3', user: 'scout_jt', text: 'Westlake RT has been great on the edge all night' }] },
  { id: 'g2', home: 'hp', away: 'al', homeScore: 17, awayScore: 28, status: 'final', label: 'Final', pickPct: 45,
    quarters: [[7, 7, 7, 7], [3, 7, 0, 7]], stats: [['Total yards', 402, 318], ['Passing', 251, 240], ['Rushing', 151, 78], ['First downs', 22, 17], ['Turnovers', 0, 2], ['Penalties', 5, 7]],
    plays: [['Allen TD', 'Pick-six, 4:02 Q4'], ['Highland Park TD', '8-yd pass, 9:15 Q4']],
    chat: [{ id: 'm4', user: 'eaglenation', text: 'ALLEN WINS' }, { id: 'm5', user: 'scotsnation', text: 'gg' }] },
  { id: 'g3', home: 'sc', away: 'kt', status: 'next', label: 'Fri · 7:30 PM', pickPct: 51, plays: [], chat: [{ id: 'm6', user: 'dragonfan', text: 'Dragons by 10' }] },
  { id: 'g4', home: 'md', away: 'sta', status: 'next', label: 'Sat · 12:00 PM', pickPct: 57, plays: [], chat: [{ id: 'm7', user: 'monarch_fan', text: 'Game of the year incoming' }] },
  { id: 'g5', home: 'mf', away: 'kt', homeScore: 14, awayScore: 35, status: 'final', label: 'Final', pickPct: 20, plays: [], chat: [] },
];

export const COMMITS: [string, string, string][] = [['p1', 'Texas', '2h ago'], ['p8', 'Oregon', 'Yesterday'], ['p3', 'USC', '2 days ago'], ['p4', 'Texas A&M', '4 days ago']];

export type NewsItem = { id: string; kicker: string; title: string; school: string; emoji: string; when: string; real?: boolean; body: string };
export const NEWS: NewsItem[] = [
  { id: 'n1', kicker: 'Madden 27', title: 'Which high schools have the most alumni in Madden 27?', school: 'hp', emoji: '🎮', when: 'Today', real: true,
    body: 'Highland Park can claim the top-rated quarterback: Matthew Stafford is a 96. Mater Dei has two stars in Amon-Ra St. Brown (95) and Bryce Young (84). Westlake has two quarterbacks in the game, Cade Klubnik (67) and Sam Ehlinger (57). Ratings are from EA’s Madden NFL 27 ratings pages.' },
  { id: 'n2', kicker: 'Texas NIL', title: 'What Texas’ high school NIL law means for players', school: 'wl', emoji: '💰', when: 'Yesterday', real: true,
    body: 'Texas allowed NIL deals for high school athletes 17 and older in 2025, with big restrictions, like no school logos or uniforms in deals. Rules are different in every state, so check yours before signing anything.' },
  { id: 'n3', kicker: 'Rivalry', title: 'Westlake vs. Lake Travis: the rivalry with the most NFL quarterbacks', school: 'lt', emoji: '🔥', when: '2 days ago', real: true,
    body: 'Westlake produced Drew Brees, Nick Foles and Sam Ehlinger. Lake Travis produced Baker Mayfield and won six state titles, including five straight from 2007 to 2011. Westlake answered with three straight from 2019 to 2021.' },
  { id: 'n4', kicker: 'Florida', title: 'St. Thomas Aquinas and its 18 Florida state titles', school: 'sta', emoji: '🏆', when: '3 days ago', real: true,
    body: 'The Fort Lauderdale program has produced NFL stars like Nick and Joey Bosa and Michael Irvin. Nick Bosa is a 92 in Madden 27.' },
  { id: 'n5', kicker: 'Commits', title: 'Five-star QB Jaylen Carter commits to Texas', school: 'wl', emoji: '✍️', when: '2h ago',
    body: 'Sample story about a made-up player. In the real app, commit stories would come from the player and be checked against the college’s announcement.' },
  { id: 'n6', kicker: 'Playoffs', title: 'State semifinal preview: four games to watch this weekend', school: 'sc', emoji: '🏈', when: '5h ago',
    body: 'Sample story. The real app would build previews from the playoff bracket, scores and team stats.' },
];

export const NIL_DEALS: [string, string, string, string][] = [
  ['Hill Country Smokehouse', 'Post 2 game-day clips', '$250', '17+ · Texas'],
  ['Lone Star Speed Lab', 'Free summer speed program + 1 post a month', 'Training', 'Any age'],
  ['Bluebonnet Auto Detail', 'Autograph night at the shop', '$400', '17+ · Texas'],
  ['Fieldhouse Cleats', 'Wear and review new cleats', 'Gear', 'Any age'],
];

export const INTERESTS: [string, string][] = [
  ['Highlights', '🎥'], ['Edits', '✂️'], ['Scores', '🏟️'], ['Recruiting', '⭐'], ['Rankings', '📊'],
  ['NIL', '💰'], ['News', '📰'], ['Video game alumni', '🎮'], ['College alumni', '🎓'], ['Scouting', '📋'],
];
// Every state with a ranked school, biggest lists first (Texas always first).
export const ONBOARD_STATES = (() => {
  const count: Record<string, number> = {};
  SCHOOLS.forEach((s) => !s.sample && (count[s.state] = (count[s.state] ?? 0) + 1));
  return Object.keys(count).sort((a, b) => (a === 'TX' ? -1 : b === 'TX' ? 1 : count[b] - count[a] || a.localeCompare(b)));
})();
export const ROLES = ['Player', 'Coach', 'Scout', 'Fan', 'Parent'] as const;
