// Stadium guide. Only facts checked against a named source; anything unclear is left out.
export type Venue = {
  id: string;
  name: string;
  city: string;
  state: string;
  address?: string;
  opened: number;
  capacity: string;
  owner?: string;
  cost?: string;
  kind: 'State finals' | 'Playoff site' | 'High school home';
  home?: string; // school id in the app
  hosts: string; // what high school football happens there
  note?: string;
  source: { label: string; url: string };
  colors: [string, string];
};

export const VENUES: Venue[] = [
  {
    id: 'att', name: 'AT&T Stadium', city: 'Arlington', state: 'TX', address: '1 AT&T Way, Arlington, TX 76011',
    opened: 2009, capacity: '80,000 (expandable to 100,000+)', owner: 'City of Arlington', kind: 'State finals',
    hosts: 'Every 2026 UIL football state final, Dec 16-19 (1A six-man through 6A).',
    source: { label: 'AT&T Stadium (Wikipedia); UIL finals schedule', url: 'https://en.wikipedia.org/wiki/AT%26T_Stadium' },
    colors: ['#0b2265', '#8a8d8f'],
  },
  {
    id: 'alamodome', name: 'Alamodome', city: 'San Antonio', state: 'TX', opened: 1993, capacity: '64,000 for football',
    owner: 'City of San Antonio', kind: 'Playoff site',
    hosts: 'Texas playoff games, and the Navy All-American Bowl on Jan 9, 2027.',
    source: { label: 'Alamodome (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Alamodome' },
    colors: ['#1d4f91', '#c8102e'],
  },
  {
    id: 'mclane', name: 'McLane Stadium', city: 'Waco', state: 'TX', opened: 2014, capacity: '45,140',
    owner: 'Baylor University', kind: 'Playoff site',
    hosts: 'Baylor\'s home field, often used for central Texas playoff games.',
    source: { label: 'McLane Stadium (Wikipedia)', url: 'https://en.wikipedia.org/wiki/McLane_Stadium' },
    colors: ['#154734', '#ffb81c'],
  },
  {
    id: 'shotwell', name: 'Shotwell Stadium', city: 'Abilene', state: 'TX', opened: 1959, capacity: '15,075 (about 20,000 with overflow)',
    owner: 'Abilene ISD', kind: 'Playoff site',
    hosts: 'Hosted the 2026 3A Division I semifinal, Gunter 28, Wall 7.',
    source: { label: 'Shotwell Stadium (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Shotwell_Stadium' },
    colors: ['#5a2d82', '#c0c0c0'],
  },
  {
    id: 'eagle', name: 'Eagle Stadium', city: 'Allen', state: 'TX', opened: 2012, capacity: '18,000', cost: '$60 million',
    kind: 'High school home', home: 'al',
    hosts: 'Home of the Allen Eagles.',
    source: { label: 'Top 10 most expensive Texas HS stadiums (news article)', url: 'https://www.maxpreps.com/news/VFHT4UsAn0Kxjx_zXJeiow/top-10-most-expensive-high-school-football-stadiums-in-texas.htm' },
    colors: ['#13294b', '#c8102e'],
  },
  {
    id: 'legacy', name: 'Legacy Stadium', city: 'Katy', state: 'TX', opened: 2017, capacity: '12,000', cost: '$70 million',
    kind: 'High school home', home: 'kt',
    hosts: 'Katy ISD stadium. Hosted the 2026 6A Division II semifinal, C.E. King vs. Westlake.',
    source: { label: 'Top 10 most expensive Texas HS stadiums (news article)', url: 'https://www.maxpreps.com/news/VFHT4UsAn0Kxjx_zXJeiow/top-10-most-expensive-high-school-football-stadiums-in-texas.htm' },
    colors: ['#b5121b', '#222222'],
  },
  {
    id: 'mckinney', name: 'McKinney ISD Stadium', city: 'McKinney', state: 'TX', opened: 2018, capacity: '12,000', cost: '$70 million',
    kind: 'Playoff site',
    hosts: 'Hosted the 2026 6A Division II semifinal, Denton Guyer vs. North Crowley.',
    source: { label: 'Top 10 most expensive Texas HS stadiums (news article)', url: 'https://www.maxpreps.com/news/VFHT4UsAn0Kxjx_zXJeiow/top-10-most-expensive-high-school-football-stadiums-in-texas.htm' },
    colors: ['#0a3161', '#9ea2a2'],
  },
  {
    id: 'childrens', name: 'Children\'s Health Stadium', city: 'Prosper', state: 'TX', opened: 2019, capacity: '12,000', cost: '$48 million',
    kind: 'High school home', home: 'prosper-tx',
    hosts: 'Home of Prosper. Hosted 2026 4A D1 and 5A D1 semifinals.',
    source: { label: 'Top 10 most expensive Texas HS stadiums (news article)', url: 'https://www.maxpreps.com/news/VFHT4UsAn0Kxjx_zXJeiow/top-10-most-expensive-high-school-football-stadiums-in-texas.htm' },
    colors: ['#00205b', '#a2aaad'],
  },
];

export const venueByName = (site?: string) => {
  if (!site) return undefined;
  const s = site.toLowerCase();
  return VENUES.find((v) => s.includes(v.name.toLowerCase().replace(/'/g, '')) || s.includes(v.name.toLowerCase()));
};
