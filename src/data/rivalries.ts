// Rivalry pages. Only results and series facts found in a dated source.
export type RivalrySide = { name: string; id?: string; color: string; mascot: string };
export type Rivalry = {
  id: string;
  title: string;
  nickname?: string;
  state: string;
  a: RivalrySide;
  b: RivalrySide;
  since?: string;
  series?: string; // only when a source states it
  last?: { date: string; text: string; winner: 'a' | 'b'; sa: number; sb: number };
  next?: string;
  story: string;
  sources: { label: string; url: string }[];
};

export const RIVALRIES: Rivalry[] = [
  {
    id: 'massillon-mckinley',
    title: 'Massillon vs. Canton McKinley',
    nickname: 'The War of 1894',
    state: 'OH',
    a: { name: 'Massillon Washington', id: 'massillon-washington-oh', color: '#f26522', mascot: 'Tigers' },
    b: { name: 'Canton McKinley', color: '#c8102e', mascot: 'Bulldogs' },
    since: 'First played in 1894',
    series: 'Massillon led 78-53-5 going into 2026, with 10 straight wins.',
    next: 'The 2026 game was Sat, Oct 24 at Massillon. Its score is not in Gridline yet.',
    story: 'Neighboring Stark County cities in Ohio. One of the oldest and most famous high school rivalries in the country, and Massillon\'s 2026 regular-season finale.',
    sources: [{ label: 'High School On SI, Massillon 2026 schedule', url: 'https://www.si.com/high-school/ohio/massillon-s-2026-schedule-features-ohio-powers-international-opponent-historic-rivalry-01kvxntbjvvc' }],
  },
  {
    id: 'winnersville',
    title: 'Valdosta vs. Lowndes',
    nickname: 'Winnersville Classic',
    state: 'GA',
    a: { name: 'Valdosta', id: 'valdosta-ga', color: '#c8102e', mascot: 'Wildcats' },
    b: { name: 'Lowndes', id: 'lowndes-ga', color: '#1d3f94', mascot: 'Vikings' },
    last: { date: '2026-10-31', text: 'Lowndes edged Valdosta by one point.', winner: 'b', sa: 31, sb: 32 },
    story: 'Both schools are in Valdosta, Georgia, the town that calls itself "Winnersville." Both are in the 2026 national HSFA 300.',
    sources: [{ label: 'BVM Sports recap, Oct 31, 2026', url: 'https://bvmsports.com/2026/10/31/lowndes-edges-valdosta-32-31-in-dramatic-winnersville-classic/' }],
  },
  {
    id: 'battle-of-the-lakes',
    title: 'Westlake vs. Lake Travis',
    nickname: 'Battle of the Lakes',
    state: 'TX',
    a: { name: 'Westlake', id: 'wl', color: '#c8102e', mascot: 'Chaparrals' },
    b: { name: 'Lake Travis', id: 'lt', color: '#111111', mascot: 'Cavaliers' },
    last: { date: '2026-10-24', text: 'Westlake won the 2026 meeting.', winner: 'a', sa: 38, sb: 17 },
    story: 'The Austin-area rivalry with the most NFL quarterbacks: Drew Brees, Nick Foles and Sam Ehlinger from Westlake, Baker Mayfield from Lake Travis. Lake Travis won state titles 2007-2011 and 2016; Westlake won three straight from 2019 to 2021.',
    sources: [{ label: 'BVM Sports recap, Oct 24, 2026', url: 'https://bvmsports.com/2026/10/24/westlake-beats-lake-travis-38-17-controls-battle-of-the-lakes/' }],
  },
];
