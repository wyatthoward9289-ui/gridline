// Heisman Watch. Finalists and stats: Heisman Trust and NCAA.com (Dec 7, 2026).
// High schools: each player's Wikipedia page. Update `winner` after the ceremony.

export type Finalist = {
  id: string;
  name: string;
  pos: string;
  college: string;
  color: string;
  hs: string;
  hsCity: string;
  schoolId?: string;
  path?: string;
  line: string;
  stats: { label: string; value: string }[];
  note: string;
};

export type PastWinner = { year: number; name: string; college: string; hs: string; hsCity: string; schoolId?: string; texas?: boolean };

export const HEISMAN = {
  ceremony: '2026-12-12T19:00:00-05:00',
  ceremonyLabel: 'Sat, Dec 12 · 6 PM CT · ABC',
  place: 'New York City',
  winner: null as string | null,
  sources: [
    { label: 'Heisman Trust: 2026 finalists named', url: 'https://www.heisman.com/articles/dampier-lopez-mensah-smith-named-2026-heisman-finalists/' },
    { label: 'NCAA.com: 2026 Heisman finalists', url: 'https://www.ncaa.com/news/football/article/2026-12-07/2026-heisman-trophy-finalists-dampier-lopez-mensah-smith-named-top-four' },
  ],
};

export const FINALISTS: Finalist[] = [
  {
    id: 'mensah', name: 'Darian Mensah', pos: 'QB', college: 'Miami', color: '#F47321',
    hs: 'St. Joseph', hsCity: 'Santa Maria, CA', path: 'Tulane → Duke → Miami',
    line: 'Led the country in passing yards and completion rate.',
    stats: [{ label: 'Pass yds', value: '3,970' }, { label: 'Comp %', value: '76.1' }, { label: 'Pass TD', value: '36' }, { label: 'INT', value: '4' }],
    note: 'ACC Player of the Year and ACC Offensive Player of the Year.',
  },
  {
    id: 'smith', name: 'Jeremiah Smith', pos: 'WR', college: 'Ohio State', color: '#BB0000',
    hs: 'Chaminade-Madonna', hsCity: 'Hollywood, FL', schoolId: 'chaminade-madonna-fl',
    line: 'Ohio State’s career leader in catches, receiving yards and receiving TDs.',
    stats: [{ label: 'Rec TD', value: '20' }, { label: 'Career yds', value: '4,130' }, { label: 'Career TD', value: '47' }],
    note: 'His 20 TD catches broke Desmond Howard’s Big Ten single-season record.',
  },
  {
    id: 'dampier', name: 'Devon Dampier', pos: 'QB', college: 'Utah', color: '#CC0000',
    hs: 'Saguaro', hsCity: 'Scottsdale, AZ',
    line: 'Beat Texas Tech 34-33 for the Big 12 title.',
    stats: [{ label: 'Total yds', value: '4,096' }, { label: 'Pass TD', value: '33' }, { label: 'Pass yds', value: '3,329' }, { label: 'Rush yds', value: '767' }],
    note: '44 career rushing TDs, the most of any active FBS player.',
  },
  {
    id: 'lopez', name: 'Gio Lopez', pos: 'QB', college: 'Wake Forest', color: '#9E7E38',
    hs: 'James Clemens', hsCity: 'Madison, AL', path: 'South Alabama → North Carolina → Wake Forest',
    line: 'Took Wake Forest to its first ACC title in 20 years.',
    stats: [{ label: 'Pass yds', value: '3,123' }, { label: 'Pass TD', value: '25' }, { label: 'INT', value: '2' }, { label: 'Rush TD', value: '12' }],
    note: '66.5% passing with 490 rushing yards.',
  },
];

// Heisman winners who played high school football in Texas, plus the last few winners anywhere.
export const TEXAS_WINNERS: PastWinner[] = [
  { year: 2018, name: 'Kyler Murray', college: 'Oklahoma', hs: 'Allen', hsCity: 'Allen', schoolId: 'al', texas: true },
  { year: 2017, name: 'Baker Mayfield', college: 'Oklahoma', hs: 'Lake Travis', hsCity: 'Austin', schoolId: 'lt', texas: true },
  { year: 2012, name: 'Johnny Manziel', college: 'Texas A&M', hs: 'Tivy', hsCity: 'Kerrville', texas: true },
  { year: 2011, name: 'Robert Griffin III', college: 'Baylor', hs: 'Copperas Cove', hsCity: 'Copperas Cove', texas: true },
  { year: 1990, name: 'Ty Detmer', college: 'BYU', hs: 'Southwest', hsCity: 'San Antonio', texas: true },
  { year: 1989, name: 'Andre Ware', college: 'Houston', hs: 'Dickinson', hsCity: 'Dickinson', schoolId: 'dickinson-tx', texas: true },
  { year: 1987, name: 'Tim Brown', college: 'Notre Dame', hs: 'Woodrow Wilson', hsCity: 'Dallas', texas: true },
  { year: 1978, name: 'Billy Sims', college: 'Oklahoma', hs: 'Hooks', hsCity: 'Hooks', texas: true },
  { year: 1977, name: 'Earl Campbell', college: 'Texas', hs: 'John Tyler', hsCity: 'Tyler', texas: true },
  { year: 1948, name: 'Doak Walker', college: 'SMU', hs: 'Highland Park', hsCity: 'Dallas', schoolId: 'hp', texas: true },
  { year: 1938, name: "Davey O'Brien", college: 'TCU', hs: 'Woodrow Wilson', hsCity: 'Dallas', texas: true },
];

export const RECENT_WINNERS: PastWinner[] = [
  { year: 2025, name: 'Fernando Mendoza', college: 'Indiana', hs: 'Christopher Columbus', hsCity: 'Miami, FL', schoolId: 'columbus-fl' },
  { year: 2024, name: 'Travis Hunter', college: 'Colorado', hs: 'Collins Hill', hsCity: 'Suwanee, GA' },
  { year: 2023, name: 'Jayden Daniels', college: 'LSU', hs: 'Cajon', hsCity: 'San Bernardino, CA' },
  { year: 2022, name: 'Caleb Williams', college: 'USC', hs: 'Gonzaga College', hsCity: 'Washington, DC', schoolId: 'gonzaga-dc' },
  { year: 2021, name: 'Bryce Young', college: 'Alabama', hs: 'Mater Dei', hsCity: 'Santa Ana, CA', schoolId: 'md' },
  { year: 2020, name: 'DeVonta Smith', college: 'Alabama', hs: 'Amite', hsCity: 'Amite City, LA' },
  { year: 2019, name: 'Joe Burrow', college: 'LSU', hs: 'Athens', hsCity: 'The Plains, OH' },
];
