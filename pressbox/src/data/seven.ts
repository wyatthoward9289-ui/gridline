// 7on7: the offseason passing circuit. Every fact here has a source below.
export type SevenStop = { start: string; end: string; city: string; venue?: string; note?: string; tx?: boolean };

export const PYLON_2027: SevenStop[] = [
  { start: '2027-01-02', end: '2027-01-03', city: 'Chicago, IL', note: 'Season opener' },
  { start: '2027-01-16', end: '2027-01-17', city: 'Seattle, WA' },
  { start: '2027-01-23', end: '2027-01-24', city: 'Orlando, FL', note: 'Flagship' },
  { start: '2027-01-30', end: '2027-01-31', city: 'Honolulu, HI' },
  { start: '2027-02-06', end: '2027-02-07', city: 'Los Angeles, CA' },
  { start: '2027-02-06', end: '2027-02-07', city: 'Eau Claire, WI' },
  { start: '2027-02-12', end: '2027-02-15', city: 'Jackson, NJ', note: "Presidents' Day weekend" },
  { start: '2027-02-20', end: '2027-02-21', city: 'Wilmington, DE', venue: 'Chase Fieldhouse', note: 'New stop' },
  { start: '2027-02-27', end: '2027-02-28', city: 'Las Vegas, NV', venue: 'Craig Ranch Regional Park', note: 'MECCA · Flagship' },
  { start: '2027-02-27', end: '2027-02-28', city: 'Panama City, FL' },
  { start: '2027-03-06', end: '2027-03-07', city: 'Atlanta, GA', note: 'Flagship' },
  { start: '2027-03-06', end: '2027-03-07', city: 'Dallas, TX', tx: true },
  { start: '2027-03-13', end: '2027-03-14', city: 'Philadelphia, PA' },
  { start: '2027-03-20', end: '2027-03-21', city: 'Baton Rouge, LA' },
  { start: '2027-03-20', end: '2027-03-21', city: 'Chicago, IL', note: 'Chicago II' },
  { start: '2027-03-26', end: '2027-03-28', city: 'Tokyo, Japan', note: 'International' },
  { start: '2027-03-27', end: '2027-03-28', city: 'Washington, D.C.' },
  { start: '2027-04-03', end: '2027-04-04', city: 'Houston, TX', tx: true },
  { start: '2027-04-10', end: '2027-04-11', city: 'Cincinnati, OH' },
  { start: '2027-04-17', end: '2027-04-18', city: 'New Orleans, LA', note: 'National Championship' },
];

export const TX_STATE_7ON7 = {
  edition: '28th annual (2026)',
  place: 'Veterans Park, College Station',
  when: 'Late June every summer',
  d1Champ: 'Keller Central',
  d1Runner: 'Allen',
  d1Score: '26-21',
  d1Field: 64,
  prevChamp: 'The Woodlands',
  prevChampId: 'the-woodlands-tx',
  runnerId: 'al',
};

export const OT7 = {
  season: 5,
  finals: 'June 13-14, 2026',
  place: 'Sullivan Field, Loyola Marymount University, Los Angeles',
  tv: 'NBC and Peacock (first time on network TV)',
  teams: ['C1N', 'Wunna Warriors', 'Raw Miami', 'Lo-Pro', 'Cold Hearts', 'SFE', 'Cali Power', 'Trillion Boys'],
  notes: [
    'C1N is coached by Cam Newton. Wunna Warriors were founded by Gunna.',
    'The 2026 finals field was expected to include 19 five-star, 68 four-star and 48 three-star recruits.',
    'NFL stars Ja’Marr Chase and Puka Nacua joined the Dallas-based league in 2026.',
    'OT7 alumni included three first-round picks in the 2026 NFL Draft.',
  ],
};

export const SEVEN_SOURCES = [
  { label: 'Pylon 7on7: 2027 Legacy Tour', url: 'http://www.pylonfootball.com/legacy-tour/index.html' },
  { label: 'Yahoo Sports: Allen falls in 7-on-7 state title game', url: 'https://sports.yahoo.com/articles/allen-players-hope-heartbreaking-7-194409425.html' },
  { label: "Dave Campbell's Texas Football: 2026 7-on-7 state preview", url: 'https://www.davecampbells.com/articles/2026/06/22/ultimate-preview-2026-texas-7-on-7-state-tournament' },
  { label: 'Sports Video Group: OT7 championship weekend on NBC', url: 'https://www.sportsvideo.org/2026/06/09/ot7-championship-weekend-to-air-on-nbc-and-peacock-for-first-time/' },
  { label: 'Dallas Morning News: OT7 adds Ja’Marr Chase, Puka Nacua, Gunna', url: 'https://www.dallasnews.com/high-school-sports/football/2026/02/19/dallas-based-7-on-7-league-ot7-adds-nfl-stars-jamarr-chase-puka-nacua-and-rapper-gunna/' },
];
