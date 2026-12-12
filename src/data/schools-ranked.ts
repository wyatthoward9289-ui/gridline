// Ranked high school football programs, public and private, 2026 season.
// Rankings: High School On SI state Top 25 lists and the national Power 25.
// Names, ranks and most mascots come from those lists. Cities, school type and colors
// are filled in from public school info; colors marked as a best match until a school confirms them.
import type { Alum, GameAlum, School } from './index';

export type RankScope = 'National' | 'State' | 'Regional';
export type RankSource = { key: string; label: string; url: string; scope: RankScope; date: string; short?: string };

export const RANK_SOURCES: RankSource[] = [
  { key: 'H300', scope: 'National', short: 'HSFA 300', date: 'Nov 30, 2026', label: 'High School Football America 300', url: 'https://highschoolfootballamerica.com/week-15-of-the-hsfa-300-high-school-football-national-rankings-for-2026/' },
  { key: 'US', scope: 'National', date: 'Dec 7, 2026', label: 'High School On SI Power 25', url: 'https://www.si.com/high-school/football/high-school-on-si-power-25-national-high-school-football-rankings-dec-7-2026-01m978wbywbf' },
  { key: 'TX', scope: 'State', date: 'Dec 9, 2026', label: 'High School On SI Texas Top 25', url: 'https://www.si.com/high-school/texas/top-25-texas-high-school-football-state-week-14-rankings-dec-9-01m9e3c7nyzw' },
  { key: 'FL', scope: 'State', date: 'Dec 9, 2026', label: 'High School On SI Florida Top 25', url: 'https://www.si.com/high-school/florida/florida-high-school-football-top-25-state-rankings-dec-9-01m9efkpw3wp' },
  { key: 'CA', scope: 'State', date: 'Nov 4, 2026', label: 'High School Football America California Top 25', url: 'https://highschoolfootballamerica.com/hsfa-california-top-25-high-school-football-rankings-for-november-4-2026/' },
  { key: 'GA', scope: 'State', date: 'Dec 1, 2026', label: 'High School Football America Georgia Top 25', url: 'https://highschoolfootballamerica.com/hsfa-georgia-top-25-high-school-football-rankings-for-december-1-2026/' },
  { key: 'AL', scope: 'State', date: 'Dec 3, 2026', label: 'High School On SI Alabama Top 25', url: 'https://www.si.com/high-school/alabama/alabama-high-school-football-top-25-state-rankings-dec-3-2026-01m8z687ygz6' },
  { key: 'LA', scope: 'State', date: 'Oct 28, 2026', label: 'High School On SI Louisiana Top 25', url: 'https://www.si.com/high-school/louisiana/louisiana-high-school-football-top-25-state-rankings-oct-28-2026-01m623jwr89a' },
  { key: 'OK', scope: 'State', date: 'Dec 2, 2026', label: 'High School On SI Oklahoma rankings', url: 'https://www.si.com/high-school/oklahoma/oklahoma-high-school-football-state-rankings-dec-2-2026-01m8w03hgsbr' },
  { key: 'AZ', scope: 'State', date: 'Nov 4, 2026', label: 'High School On SI Arizona Top 25', url: 'https://www.si.com/high-school/arizona-high-school-football-top-25-state-rankings-nov-4-2026-01m6m0jejcq6' },
  { key: 'OH', scope: 'State', date: 'Nov 20, 2026', label: 'High School Football America Ohio Top 25', url: 'https://highschoolfootballamerica.com/hsfa-ohio-top-25-high-school-football-rankings-heading-into-2026-state-quarterfinals/' },
  { key: 'PA', scope: 'State', date: 'Dec 7, 2026', label: 'High School On SI Pennsylvania Top 25', url: 'https://www.si.com/high-school/pennsylvania/pennsylvania-high-school-football-top-25-state-rankings-dec-7-2026-01m997fwxhrh' },
  { key: 'MS', scope: 'State', date: 'Dec 9, 2026 (final)', label: 'High School On SI Mississippi Top 25', url: 'https://www.si.com/high-school/mississippi/final-2026-mississippi-high-school-football-top-25-state-rankings-dec-9-2026-01m9e23w5dkd' },
  { key: 'VA', scope: 'State', date: 'Dec 7, 2026', label: 'High School On SI Virginia Top 25', url: 'https://www.si.com/high-school/virginia/virginia-high-school-football-top-25-state-rankings-dec-7-2026-01m98s1dvmpz' },
  { key: 'MD', scope: 'State', date: 'Dec 7, 2026 (final)', label: 'High School On SI Maryland rankings', url: 'https://www.si.com/high-school/maryland/final-2026-maryland-high-school-football-top-state-rankings-01m98xqpqkzy' },
  { key: 'IN', scope: 'State', date: 'Dec 2026 (final)', label: 'High School On SI Indiana Top 25', url: 'https://www.si.com/high-school/indiana/indiana-high-school-football-2026-final-top-25-state-rankings-01m8m1vcwqsj' },
  { key: 'IL', scope: 'State', date: 'Dec 2026 (final)', label: 'High School On SI Illinois Top 25', url: 'https://www.si.com/high-school/illinois/illinois-high-school-football-2026-final-top-25-state-rankings-01m8mbranfnf' },
  { key: 'KY', scope: 'State', date: 'Nov 5, 2026', label: 'High School On SI Kentucky Top 25', url: 'https://www.si.com/high-school/kentucky/kentucky-high-school-football-top-25-state-rankings-nov-5-2026-01m6m7y61yw3' },
  { key: 'SC', scope: 'State', date: 'Nov 2, 2026', label: 'High School On SI South Carolina Top 25', url: 'https://www.si.com/high-school/south-carolina/south-carolina-high-school-football-top-25-state-rankings-nov-2-2026-01m6chsk4gvs' },
  { key: 'CO', scope: 'State', date: 'Dec 2, 2026', label: 'High School On SI Colorado Top 25', url: 'https://www.si.com/high-school/colorado/colorado-high-school-football-top-25-state-rankings-dec-2-2026-01m8twq1py7y' },
  { key: 'WA', scope: 'State', date: 'Dec 2, 2026', label: 'High School On SI Washington Top 25', url: 'https://sports.yahoo.com/high-school-sports/articles/washington-high-school-football-top-192810658.html' },
  { key: 'TN', scope: 'State', date: 'Nov 30, 2026', label: 'Tennessee teams in the High School Football America 300', url: 'https://highschoolfootballamerica.com/week-15-of-the-hsfa-300-high-school-football-national-rankings-for-2026/' },
  { key: 'NC', scope: 'State', date: 'Nov 30, 2026', label: 'North Carolina teams in the High School Football America 300', url: 'https://highschoolfootballamerica.com/week-15-of-the-hsfa-300-high-school-football-national-rankings-for-2026/' },
  { key: 'MW', scope: 'Regional', short: 'Mountain West', date: 'Nov 16, 2026', label: 'High School On SI Mountain West Top 25 (UT, ID, WY, MT, SD, ND)', url: 'https://www.si.com/high-school/utah/mountain-west-top-25-high-school-football-state-rankings-nov-16-2026-01m7km3eytvj' },
];
export const rankSource = (key: string) => RANK_SOURCES.find((s) => s.key === key)!;
export const rankShort = (key: string, stateLabel: (st: string) => string) => (key === 'US' ? 'SI Power 25' : (rankSource(key).short ?? stateLabel(key)));
// Who published a list, in a few words.
export const rankPublisher = (key: string) => (rankSource(key).label.startsWith('High School Football America') ? 'High School Football America' : 'High School On SI');

// [name, mascot, city, state, private?, color1, color2]
type Row = [string, string, string, string, 0 | 1, string?, string?];

// Ranked lists, in rank order. An id that already exists (like 'al' for Allen) links to that school.
type Entry = Row | string;

const US: Entry[] = [
  ['Buford', 'Wolves', 'Buford', 'GA', 0, '#a6192e', '#111111'],
  ['IMG Academy', 'Ascenders', 'Bradenton', 'FL', 1, '#0c2340', '#b9975b'],
  'al',
  ['Columbus', 'Explorers', 'Miami', 'FL', 1, '#002d62', '#b0b7bc'],
  ['Carrollton', 'Trojans', 'Carrollton', 'GA', 0, '#5c2d91', '#f2a900'],
  ['Bishop Gorman', 'Gaels', 'Las Vegas', 'NV', 1, '#00205b', '#c8102e'],
  ['Brownsburg', 'Bulldogs', 'Brownsburg', 'IN', 0, '#00205b', '#ffffff'],
  ['Hough', 'Huskies', 'Cornelius', 'NC', 0, '#0c2340', '#00a3e0'],
  ['Thomas County Central', 'Yellow Jackets', 'Thomasville', 'GA', 0, '#f2c200', '#111111'],
  ['De La Salle', 'Spartans', 'Concord', 'CA', 1, '#006747', '#ffffff'],
  ['St. James Performance Academy', 'Strivers', 'Springfield', 'VA', 1, '#0c2340', '#c8102e'],
  ['Central Catholic', 'Vikings', 'Pittsburgh', 'PA', 1, '#5c2d91', '#f2c200'],
  ['North Crowley', 'Panthers', 'Fort Worth', 'TX', 0, '#a6192e', '#111111'],
  ['St. John Bosco', 'Braves', 'Bellflower', 'CA', 1, '#002d72', '#c8102e'],
  ['Bishop Watterson', 'Eagles', 'Columbus', 'OH', 1, '#006747', '#f2c200'],
  ['Trinity', 'Shamrocks', 'Louisville', 'KY', 1, '#006747', '#ffffff'],
  ['Dutch Fork', 'Silver Foxes', 'Irmo', 'SC', 0, '#0c2340', '#a2aaad'],
  ['Tupelo', 'Golden Wave', 'Tupelo', 'MS', 0, '#00205b', '#f2c200'],
  ['Santa Margarita', 'Eagles', 'Rancho Santa Margarita', 'CA', 1, '#00205b', '#f2c200'],
  ['Sierra Canyon', 'Trailblazers', 'Chatsworth', 'CA', 1, '#00205b', '#c8a24a'],
  ['Baylor', 'Red Raiders', 'Chattanooga', 'TN', 1, '#c8102e', '#111111'],
  'sta',
  ['West Boca Raton', 'Bulls', 'Boca Raton', 'FL', 0, '#00205b', '#c8102e'],
  ['Thompson', 'Warriors', 'Alabaster', 'AL', 0, '#00205b', '#c8102e'],
  ['Smithson Valley', 'Rangers', 'Spring Branch', 'TX', 0, '#6d2077', '#f2c200'],
];

const STATE_LISTS: Record<string, Entry[]> = {
  TX: [
    'al', 'North Crowley', 'Smithson Valley',
    ['Frisco Lone Star', 'Rangers', 'Frisco', 'TX', 0, '#0c2340', '#a2aaad'],
    'kt',
    ['C.E. King', 'Panthers', 'Houston', 'TX', 0, '#111111', '#c8102e'],
    ['Stephenville', 'Yellow Jackets', 'Stephenville', 'TX', 0, '#f2c200', '#111111'],
    ['Boerne', 'Greyhounds', 'Boerne', 'TX', 0, '#1d4f91', '#f2c200'],
    ['Mansfield Timberview', 'Wolves', 'Arlington', 'TX', 0, '#0b2d6b', '#a2aaad'],
    ['Carthage', 'Bulldogs', 'Carthage', 'TX', 0, '#c8102e', '#111111'],
    'wl',
    ['Argyle', 'Eagles', 'Argyle', 'TX', 0, '#002868', '#c8102e'],
    ['Denton Ryan', 'Raiders', 'Denton', 'TX', 0, '#111111', '#a2aaad'],
    ['La Porte', 'Bulldogs', 'La Porte', 'TX', 0, '#002d72', '#f2c200'],
    ['Denton Guyer', 'Wildcats', 'Denton', 'TX', 0, '#0a2240', '#a2aaad'],
    ['Brennan', 'Bears', 'San Antonio', 'TX', 0, '#002d72', '#a2aaad'],
    ['Almeta Crawford', 'Chargers', 'Fort Bend County', 'TX', 0, '#0c2340', '#f2a900'],
    ['Columbus', 'Cardinals', 'Columbus', 'TX', 0, '#c8102e', '#ffffff'],
    ['Brock', 'Eagles', 'Brock', 'TX', 0, '#7a0019', '#ffffff'],
    ['Collinsville', '', 'Collinsville', 'TX', 0],
    ['Lindale', 'Eagles', 'Lindale', 'TX', 0],
    ['Shiner', 'Comanches', 'Shiner', 'TX', 0],
    ['Davenport', 'Wolves', 'San Antonio', 'TX', 0],
    ['Duncanville', 'Panthers', 'Duncanville', 'TX', 0, '#002d72', '#f2c200'],
    ['Muenster', '', 'Muenster', 'TX', 0],
  ],
  FL: [
    'IMG Academy', 'Columbus', 'sta', 'West Boca Raton',
    ['Lakeland', 'Dreadnaughts', 'Lakeland', 'FL', 0],
    ['Chaminade-Madonna', 'Lions', 'Hollywood', 'FL', 1, '#002d72', '#f2c200'],
    ['Carrollwood Day', 'Patriots', 'Tampa', 'FL', 1],
    ['Armwood', 'Hawks', 'Seffner', 'FL', 0],
    ['The First Academy', 'Royals', 'Orlando', 'FL', 1],
    ['Mandarin', 'Mustangs', 'Jacksonville', 'FL', 0],
    ['Carol City', 'Chiefs', 'Miami Gardens', 'FL', 0],
    ['American Heritage', 'Patriots', 'Plantation', 'FL', 1, '#002d72', '#c8102e'],
    ['Miami Central', 'Rockets', 'Miami', 'FL', 0],
    ['Venice', 'Indians', 'Venice', 'FL', 0],
    ['DeLand', 'Bulldogs', 'DeLand', 'FL', 0],
    ['Cardinal Mooney', 'Cougars', 'Sarasota', 'FL', 1],
    ['Bolles', 'Bulldogs', 'Jacksonville', 'FL', 1],
    ['Raines', 'Vikings', 'Jacksonville', 'FL', 0],
    ['Cardinal Newman', 'Crusaders', 'West Palm Beach', 'FL', 1],
    ['Vero Beach', 'Fighting Indians', 'Vero Beach', 'FL', 0],
    ['St. Augustine', 'Yellow Jackets', 'St. Augustine', 'FL', 0],
    ['Buchholz', 'Bobcats', 'Gainesville', 'FL', 0],
    ['Vanguard', 'Knights', 'Ocala', 'FL', 0],
    ['True North Classical', 'Titans', 'Miami', 'FL', 0],
    ['Clearwater Central Catholic', 'Marauders', 'Clearwater', 'FL', 1],
  ],
  CA: [
    'Santa Margarita', 'Sierra Canyon', 'De La Salle', 'St. John Bosco',
    ['Folsom', 'Bulldogs', 'Folsom', 'CA', 0],
    'md',
    ['Corona Centennial', 'Huskies', 'Corona', 'CA', 0],
    ['Central East', 'Bengals', 'Fresno', 'CA', 0],
    ['Orange Lutheran', 'Lancers', 'Orange', 'CA', 1],
    ['San Clemente', 'Tritons', 'San Clemente', 'CA', 0],
    ['Mission Viejo', 'Diablos', 'Mission Viejo', 'CA', 0],
    ['Serra', 'Padres', 'San Mateo', 'CA', 1, '#002d72', '#c8102e'],
    ['Carlsbad', 'Lancers', 'Carlsbad', 'CA', 0],
    ['Chaparral', 'Pumas', 'Temecula', 'CA', 0],
    ['San Ramon Valley', 'Wolves', 'Danville', 'CA', 0],
    ['JSerra Catholic', 'Lions', 'San Juan Capistrano', 'CA', 1],
    ['Bishop Amat', 'Lancers', 'La Puente', 'CA', 1],
    ['Cardinal Newman', 'Cardinals', 'Santa Rosa', 'CA', 1],
    ['Crean Lutheran', 'Saints', 'Irvine', 'CA', 1],
    ['Inglewood', 'Sentinels', 'Inglewood', 'CA', 0],
    ['Palos Verdes', 'Sea Kings', 'Palos Verdes Estates', 'CA', 0],
    ['Pacifica', 'Tritons', 'Oxnard', 'CA', 0],
    ['Notre Dame', 'Knights', 'Sherman Oaks', 'CA', 1],
    ['Norco', 'Cougars', 'Norco', 'CA', 0],
    ['Capistrano Valley', 'Cougars', 'Mission Viejo', 'CA', 0],
  ],
  GA: [
    'Buford', 'Carrollton',
    ['Newton', 'Rams', 'Covington', 'GA', 0],
    'Thomas County Central',
    ['Sandy Creek', 'Patriots', 'Tyrone', 'GA', 0],
    ['Creekside', 'Seminoles', 'Fairburn', 'GA', 0],
    ['Valdosta', 'Wildcats', 'Valdosta', 'GA', 0, '#c8102e', '#111111'],
    ['Lee County', 'Trojans', 'Leesburg', 'GA', 0],
    ['Cartersville', 'Purple Hurricanes', 'Cartersville', 'GA', 0, '#5c2d91', '#ffffff'],
    ['Lowndes', 'Vikings', 'Valdosta', 'GA', 0],
    ['Blessed Trinity', 'Titans', 'Roswell', 'GA', 1],
    ['Milton', 'Eagles', 'Milton', 'GA', 0],
    ['Brookwood', 'Broncos', 'Snellville', 'GA', 0],
    ['North Gwinnett', 'Bulldogs', 'Suwanee', 'GA', 0],
    ['Jackson County', 'Panthers', 'Jefferson', 'GA', 0],
    ['Peach County', 'Trojans', 'Fort Valley', 'GA', 0],
    ['Appling County', 'Pirates', 'Baxley', 'GA', 0],
    ['Toombs County', 'Bulldogs', 'Lyons', 'GA', 0],
    ['Gainesville', 'Red Elephants', 'Gainesville', 'GA', 0, '#c8102e', '#111111'],
    ['Coffee', 'Trojans', 'Douglas', 'GA', 0],
    ['East Paulding', 'Raiders', 'Dallas', 'GA', 0],
    ['Westlake', 'Lions', 'Atlanta', 'GA', 0],
    ['Troup County', 'Tigers', 'LaGrange', 'GA', 0],
    ['North Oconee', 'Titans', 'Bogart', 'GA', 0],
    ['Benedictine', 'Cadets', 'Savannah', 'GA', 1],
  ],
  AL: [
    'Thompson',
    ['Hillcrest', 'Patriots', 'Tuscaloosa', 'AL', 0],
    ['Parker', 'Thundering Herd', 'Birmingham', 'AL', 0],
    ['Auburn', 'Tigers', 'Auburn', 'AL', 0],
    ['Vigor', 'Wolves', 'Prichard', 'AL', 0],
    ['Prattville', 'Lions', 'Prattville', 'AL', 0],
    ['Gulf Shores', 'Dolphins', 'Gulf Shores', 'AL', 0],
    ['Clay-Chalkville', 'Cougars', 'Pinson', 'AL', 0],
    ['Central-Phenix City', 'Red Devils', 'Phenix City', 'AL', 0],
    ['Scottsboro', 'Wildcats', 'Scottsboro', 'AL', 0],
    ['Williamson', 'Lions', 'Mobile', 'AL', 0],
    ['Leeds', 'Green Wave', 'Leeds', 'AL', 0],
    ['Saraland', 'Spartans', 'Saraland', 'AL', 0],
    ['Florence', 'Falcons', 'Florence', 'AL', 0],
    ['Benjamin Russell', 'Wildcats', 'Alexander City', 'AL', 0],
    ['Vestavia Hills', 'Rebels', 'Vestavia Hills', 'AL', 0],
    ['Pike Road', 'Patriots', 'Pike Road', 'AL', 0],
    ['Alexandria', 'Valley Cubs', 'Alexandria', 'AL', 0],
    ['Orange Beach', 'Makos', 'Orange Beach', 'AL', 0],
    ['Deshler', 'Tigers', 'Tuscumbia', 'AL', 0],
    ['Homewood', 'Patriots', 'Homewood', 'AL', 0],
    ['Daphne', 'Trojans', 'Daphne', 'AL', 0],
    ['Carver', 'Wolverines', 'Montgomery', 'AL', 0],
    ['Muscle Shoals', 'Trojans', 'Muscle Shoals', 'AL', 0],
    ['Spain Park', 'Jaguars', 'Hoover', 'AL', 0],
  ],
  LA: [
    ['Edna Karr', 'Cougars', 'New Orleans', 'LA', 0],
    ['St. Augustine', 'Purple Knights', 'New Orleans', 'LA', 1, '#5c2d91', '#f2c200'],
    ['Alexandria', 'Trojans', 'Alexandria', 'LA', 0],
    ['Westgate', 'Tigers', 'New Iberia', 'LA', 0],
    ['Neville', 'Tigers', 'Monroe', 'LA', 0],
    ['Archbishop Rummel', 'Raiders', 'Metairie', 'LA', 1],
    ['Ruston', 'Bearcats', 'Ruston', 'LA', 0],
    ['Archbishop Shaw', 'Eagles', 'Marrero', 'LA', 1],
    ['Catholic', 'Bears', 'Baton Rouge', 'LA', 1],
    ['Jesuit', 'Blue Jays', 'New Orleans', 'LA', 1, '#002d72', '#ffffff'],
    ['Destrehan', 'Wildcats', 'Destrehan', 'LA', 0],
    ['St. Thomas More', 'Cougars', 'Lafayette', 'LA', 1],
    ['Barbe', 'Buccaneers', 'Lake Charles', 'LA', 0],
    ['North DeSoto', 'Griffins', 'Stonewall', 'LA', 0],
    ['St. Charles Catholic', 'Comets', 'LaPlace', 'LA', 1],
    ['Calvary Baptist', 'Cavaliers', 'Shreveport', 'LA', 1],
    ['Mandeville', 'Skippers', 'Mandeville', 'LA', 0],
    ['Notre Dame', 'Pioneers', 'Crowley', 'LA', 1],
    ['Riverside Academy', 'Rebels', 'Reserve', 'LA', 1],
    ['Northshore', 'Panthers', 'Slidell', 'LA', 0],
    ['Madison Prep', 'Chargers', 'Baton Rouge', 'LA', 0],
    ['Southside', 'Sharks', 'Youngsville', 'LA', 0],
    ['University Lab', 'Cubs', 'Baton Rouge', 'LA', 0],
    ['Dutchtown', 'Griffins', 'Geismar', 'LA', 0],
    ['East Ascension', 'Spartans', 'Gonzales', 'LA', 0],
  ],
  OK: [
    ['Broken Arrow', 'Tigers', 'Broken Arrow', 'OK', 0],
    ['Carl Albert', 'Titans', 'Midwest City', 'OK', 0],
    ['Elgin', 'Owls', 'Elgin', 'OK', 0],
    ['Jenks', 'Trojans', 'Jenks', 'OK', 0],
    ['Sallisaw', 'Black Diamonds', 'Sallisaw', 'OK', 0],
    ['Lincoln Christian', '', 'Tulsa', 'OK', 1],
    ['Sulphur', '', 'Sulphur', 'OK', 0],
    ['Broken Bow', 'Savages', 'Broken Bow', 'OK', 0],
    ['Choctaw', 'Yellowjackets', 'Choctaw', 'OK', 0],
    ['Bishop McGuinness', '', 'Oklahoma City', 'OK', 1],
    ['Talihina', '', 'Talihina', 'OK', 0],
    ['Cascia Hall', '', 'Tulsa', 'OK', 1],
    ['Washington', '', 'Washington', 'OK', 0],
    ['Piedmont', 'Wildcats', 'Piedmont', 'OK', 0],
    ['Holdenville', '', 'Holdenville', 'OK', 0],
    ['Fairview', '', 'Fairview', 'OK', 0],
    ['Bixby', 'Spartans', 'Bixby', 'OK', 0],
    ['Tuttle', '', 'Tuttle', 'OK', 0],
    ['Community Christian', '', 'Norman', 'OK', 1],
    ['Del City', 'Eagles', 'Del City', 'OK', 0],
    ['Marlow', '', 'Marlow', 'OK', 0],
    ['Mount St. Mary', '', 'Oklahoma City', 'OK', 1],
    ['Ketchum', '', 'Ketchum', 'OK', 0],
    ['Konawa', '', 'Konawa', 'OK', 0],
    ['Stillwater', '', 'Stillwater', 'OK', 0],
  ],
  AZ: [
    ['Liberty', 'Lions', 'Peoria', 'AZ', 0],
    ['Chandler', 'Wolves', 'Chandler', 'AZ', 0],
    ['Hamilton', 'Huskies', 'Chandler', 'AZ', 0],
    ['Centennial', 'Coyotes', 'Peoria', 'AZ', 0],
    ['Basha', 'Bears', 'Chandler', 'AZ', 0],
    ['Higley', 'Knights', 'Gilbert', 'AZ', 0],
    ['Desert Mountain', 'Wolves', 'Scottsdale', 'AZ', 0],
    ['ALA-Gilbert North', 'Eagles', 'Gilbert', 'AZ', 0],
    ['Perry', 'Pumas', 'Gilbert', 'AZ', 0],
    ['Pinnacle', 'Pioneers', 'Phoenix', 'AZ', 0],
    ['Mountain View', 'Toros', 'Mesa', 'AZ', 0],
    ['Brophy College Prep', 'Broncos', 'Phoenix', 'AZ', 1],
    ['Red Mountain', 'Mountain Lions', 'Mesa', 'AZ', 0],
    ['Desert Edge', 'Scorpions', 'Goodyear', 'AZ', 0],
    ['Horizon', 'Huskies', 'Scottsdale', 'AZ', 0],
    ['Notre Dame Prep', 'Saints', 'Scottsdale', 'AZ', 1],
    ["O'Connor", 'Eagles', 'Phoenix', 'AZ', 0],
    ['Williams Field', 'Black Hawks', 'Gilbert', 'AZ', 0],
    ['Benjamin Franklin', 'Chargers', 'Queen Creek', 'AZ', 0],
    ['Marana', 'Tigers', 'Tucson', 'AZ', 0],
    ['Queen Creek', 'Bulldogs', 'Queen Creek', 'AZ', 0],
    ['Highland', 'Hawks', 'Gilbert', 'AZ', 0],
    ['Mesa', 'Jackrabbits', 'Mesa', 'AZ', 0],
    ['McClintock', 'Chargers', 'Tempe', 'AZ', 0],
    ['Chaparral', 'Firebirds', 'Scottsdale', 'AZ', 0],
  ],
  OH: [
    'Bishop Watterson',
    ['Massillon Washington', 'Tigers', 'Massillon', 'OH', 0, '#f26522', '#111111'],
    ['St. Edward', 'Eagles', 'Lakewood', 'OH', 1],
    ['Big Walnut', 'Golden Eagles', 'Sunbury', 'OH', 0],
    ['Anderson', 'Raptors', 'Cincinnati', 'OH', 0],
    ['Princeton', 'Vikings', 'Cincinnati', 'OH', 0],
    ['Lakota West', 'Firebirds', 'West Chester', 'OH', 0],
    ['Archbishop Moeller', 'Crusaders', 'Cincinnati', 'OH', 1],
    ['Elder', 'Panthers', 'Cincinnati', 'OH', 1],
    ['Toledo Central Catholic', 'Fighting Irish', 'Toledo', 'OH', 1],
    ['Highland', 'Hornets', 'Morrow County', 'OH', 0],
    ['Avon', 'Eagles', 'Avon', 'OH', 0],
    ['Liberty Center', 'Tigers', 'Liberty Center', 'OH', 0],
    ['Walsh Jesuit', 'Warriors', 'Cuyahoga Falls', 'OH', 1],
    ['Upper Arlington', 'Golden Bears', 'Upper Arlington', 'OH', 0],
    ['Gahanna Lincoln', 'Golden Lions', 'Gahanna', 'OH', 0],
    ['Glenville', 'Tarblooders', 'Cleveland', 'OH', 0, '#c8102e', '#111111'],
    ['Pickerington North', 'Panthers', 'Pickerington', 'OH', 0],
    ['Wadsworth', 'Grizzlies', 'Wadsworth', 'OH', 0],
    ['Trotwood-Madison', 'Rams', 'Trotwood', 'OH', 0],
    ['Indian Valley', 'Braves', 'Gnadenhutten', 'OH', 0],
    ['Nordonia', 'Knights', 'Macedonia', 'OH', 0],
    ['St. Xavier', 'Bombers', 'Cincinnati', 'OH', 1],
    ['St. Ignatius', 'Wildcats', 'Cleveland', 'OH', 1],
    ['McKinley', 'Bulldogs', 'Canton', 'OH', 0],
  ],
};


// More lists, one school per line: name|mascot|city|1 if private|state (state only for regional lists).
// A line starting with = links to a school already listed above.
const MORE_LISTS: Record<string, string> = {
  MS: `
=Tupelo
Brookhaven|Panthers|Brookhaven
Louisville|Wildcats|Louisville
South Panola|Tigers|Batesville
Winona||Winona
Brandon|Bulldogs|Brandon
Warren Central|Vikings|Vicksburg
Poplarville|Hornets|Poplarville
Picayune|Maroon Tide|Picayune
Heidelberg|Oilers|Heidelberg
Seminary|Bulldogs|Seminary
Oak Grove|Warriors|Hattiesburg
Kosciusko|Whippets|Kosciusko
Jackson Prep|Patriots|Flowood|1
Noxubee County|Tigers|Macon
Germantown|Mavericks|Madison
Hattiesburg|Tigers|Hattiesburg
D'Iberville|Warriors|D'Iberville
Lake Cormorant|Gators|Lake Cormorant
Gulfport|Admirals|Gulfport
Petal|Panthers|Petal
Meridian|Wildcats|Meridian
Oxford|Chargers|Oxford
Senatobia||Senatobia
Starkville|Yellow Jackets|Starkville`,
  PA: `
=Central Catholic
Imhotep Charter|Panthers|Philadelphia
Pine-Richland|Rams|Gibsonia
St. Joseph's Prep|Hawks|Philadelphia|1
State College|Little Lions|State College
Malvern Prep|Friars|Malvern|1
Bishop McDevitt|Crusaders|Harrisburg|1
North Pocono|Trojans|Moscow
Springfield|Cougars|Springfield
Central Bucks West|Bucks|Doylestown
Twin Valley|Raiders|Elverson
Hopewell|Vikings|Aliquippa
Cardinal O'Hara|Lions|Springfield|1
Notre Dame-Green Pond|Crusaders|Easton|1
Southern Lehigh|Spartans|Center Valley
Roman Catholic|Cahillites|Philadelphia|1
Upper St. Clair|Panthers|Upper St. Clair
Chester|Clippers|Chester
Penn-Trafford|Warriors|Harrison City
Harrisburg|Cougars|Harrisburg
Garnet Valley|Jaguars|Glen Mills
Spring-Ford|Rams|Royersford
Dunmore|Bucks|Dunmore
Scranton Prep|Cavaliers|Scranton|1
General McLane|Lancers|Edinboro`,
  IN: `
=Brownsburg
Warren Central|Warriors|Indianapolis
Penn|Kingsmen|Mishawaka
Lawrence North|Wildcats|Indianapolis
Center Grove|Trojans|Greenwood
Carmel|Greyhounds|Carmel
Westfield|Shamrocks|Westfield
Cathedral|Fighting Irish|Indianapolis|1
Carroll|Chargers|Fort Wayne
Bishop Chatard|Trojans|Indianapolis|1
Crown Point|Bulldogs|Crown Point
Zionsville|Eagles|Zionsville
Ben Davis|Giants|Indianapolis
Northridge|Raiders|Middlebury
Bishop Dwenger|Saints|Fort Wayne|1
Roncalli|Royals|Indianapolis|1
East Central|Trojans|St. Leon
New Palestine|Dragons|New Palestine
Avon|Orioles|Avon
Bloomington South|Panthers|Bloomington
Hamilton Southeastern|Royals|Fishers
Franklin Central|Flashes|Indianapolis
Danville|Warriors|Danville
East Noble|Knights|Kendallville
Merrillville|Pirates|Merrillville`,
  IL: `
Brother Rice|Crusaders|Chicago|1
East St. Louis|Flyers|East St. Louis
Mount Carmel|Caravan|Chicago|1
IC Catholic Prep|Knights|Elmhurst|1
Lincoln-Way East|Griffins|Frankfort
New Trier|Trevians|Winnetka
Saint Ignatius College Prep|Wolfpack|Chicago|1
Providence Catholic|Celtics|New Lenox|1
Loyola Academy|Ramblers|Wilmette|1
Nazareth Academy|Roadrunners|La Grange Park|1
Fenwick|Friars|Oak Park|1
Hersey|Huskies|Arlington Heights
Sacred Heart-Griffin|Cyclones|Springfield|1
Downers Grove North|Trojans|Downers Grove
St. Rita|Mustangs|Chicago|1
Morris||Morris
Oswego|Panthers|Oswego
Rochester|Rockets|Rochester
Homewood-Flossmoor|Vikings|Flossmoor
Byron|Tigers|Byron
Bolingbrook|Raiders|Bolingbrook
Geneva|Vikings|Geneva
Batavia|Bulldogs|Batavia
Wheaton-Warrenville South|Tigers|Wheaton
Wheaton North|Falcons|Wheaton`,
  WA: `
Puyallup|Vikings|Puyallup
Lake Stevens|Vikings|Lake Stevens
O'Dea|Fighting Irish|Seattle|1
Graham-Kapowsin|Eagles|Graham
Bellevue|Wolverines|Bellevue
Skyview|Storm|Vancouver
Sumner||Sumner
Tumwater|Thunderbirds|Tumwater
Kennedy Catholic|Lancers|Burien|1
Mead||Spokane
Moses Lake|Mavericks|Moses Lake
Bothell||Bothell
Mount Tahoma||Tacoma
Eastside Catholic|Crusaders|Sammamish|1
Enumclaw||Enumclaw
Ridgeline||Liberty Lake
Federal Way||Federal Way
Stanwood||Stanwood
Lynden||Lynden
Eatonville||Eatonville
Royal||Royal City
Cashmere||Cashmere
Olympia|Bears|Olympia
Tahoma||Maple Valley
Meadowdale||Lynnwood`,
  MD: `
DeMatha Catholic|Stags|Hyattsville|1
Saint Frances Academy|Panthers|Baltimore|1
Archbishop Spalding|Cavaliers|Severn|1
Quince Orchard|Cougars|Gaithersburg
McDonogh School|Eagles|Owings Mills|1
Linganore|Lancers|Frederick
Huntingtown|Hurricanes|Huntingtown
Saint Charles|Spartans|Waldorf
Oakdale|Bears|Ijamsville
Old Mill|Patriots|Millersville
Mergenthaler Vo-Tech||Baltimore
Charles H. Flowers|Jaguars|Springdale
Dunbar|Poets|Baltimore
Sherwood|Warriors|Sandy Spring
Guilford Park||Columbia
Milford Mill Academy|Millers|Baltimore
Henry A. Wise|Pumas|Upper Marlboro
Suitland|Rams|Forestville
Loyola Blakefield|Dons|Towson|1
Calvert Hall|Cardinals|Towson|1
Saint Mary's|Saints|Annapolis|1
Mount Saint Joseph|Gaels|Baltimore|1
Winston Churchill|Bulldogs|Potomac
Fort Hill|Sentinels|Cumberland
Easton|Warriors|Easton`,
  VA: `
=St. James Performance Academy
Varina|Blue Devils|Henrico
Maury|Commodores|Norfolk
Green Run|Stallions|Virginia Beach
Stone Bridge|Bulldogs|Ashburn
Highland Springs|Springers|Highland Springs
South County|Stallions|Lorton
Thomas Dale|Knights|Chester
Episcopal|Maroon|Alexandria|1
Trinity Episcopal|Titans|Richmond|1
Jefferson Forest|Cavaliers|Forest
Indian River|Braves|Chesapeake
Bethel|Bruins|Hampton
James Madison|Warhawks|Vienna
Liberty Christian|Bulldogs|Lynchburg|1
Petersburg|Crimson Wave|Petersburg
King's Fork|Bulldogs|Suffolk
Oscar Smith|Tigers|Chesapeake
Benedictine College Prep|Cadets|Goochland|1
Roanoke Catholic|Celtics|Roanoke|1
Brooke Point|Black-Hawks|Stafford
William Byrd|Terriers|Vinton
Woodberry Forest|Tigers|Woodberry Forest|1
South Lakes|Seahawks|Reston
Woodgrove|Wolverines|Purcellville`,
  SC: `
=Dutch Fork
Northwestern|Trojans|Rock Hill
James Island|Trojans|Charleston
Gaffney|Indians|Gaffney
Dorman|Cavaliers|Roebuck
Westside|Rams|Anderson
Daniel|Lions|Central
J.F. Byrnes|Rebels|Duncan
South Pointe|Stallions|Rock Hill
Berkeley|Stags|Moncks Corner
Indian Land|Warriors|Indian Land
Hilton Head Island|Seahawks|Hilton Head Island
North Augusta|Yellow Jackets|North Augusta
Lugoff-Elgin|Demons|Lugoff
Camden|Bulldogs|Camden
T.L. Hanna|Yellow Jackets|Anderson
Strom Thurmond|Rebels|Johnston
Wren|Hurricanes|Piedmont
Carolina Forest|Panthers|Myrtle Beach
Oceanside Collegiate|Landsharks|Mount Pleasant
Ridge View|Blazers|Columbia
Fort Mill|Yellow Jackets|Fort Mill
Hanahan|Hawks|Hanahan
South Florence|Bruins|Florence
River Bluff|Gators|Lexington`,
  CO: `
Cherry Creek|Bruins|Greenwood Village
Palmer Ridge|Bears|Monument
Valor Christian|Eagles|Highlands Ranch|1
Roosevelt|Roughriders|Johnstown
Montrose|Red Hawks|Montrose
Timnath|Cubs|Timnath
Wellington|Eagles|Wellington
Limon|Badgers|Limon
Broomfield||Broomfield
Mountain Vista|Golden Eagles|Highlands Ranch
Monarch||Louisville
Grandview||Aurora
Delta||Delta
Palisade||Palisade
Burlington||Burlington
Mead||Longmont
Ponderosa||Parker
Elizabeth||Elizabeth
Fort Collins||Fort Collins
Holy Family||Broomfield|1
Loveland||Loveland
Evergreen||Evergreen
Ralston Valley||Arvada
Pueblo West||Pueblo West
Colorado Springs Christian||Colorado Springs|1`,
  KY: `
=Trinity
Frederick Douglass|Broncos|Lexington
Highlands|Bluebirds|Fort Thomas
Christian Academy-Louisville|Centurions|Louisville|1
Pulaski County|Maroons|Somerset
Boyle County|Rebels|Danville
Corbin|Redhounds|Corbin
Manual|Crimsons|Louisville
Madison Central|Indians|Richmond
Beechwood|Tigers|Fort Mitchell
Lexington Christian|Eagles|Lexington|1
Covington Catholic|Colonels|Park Hills|1
Lexington Catholic|Knights|Lexington|1
Owensboro Catholic|Aces|Owensboro|1
Woodford County|Yellow Jackets|Versailles
Owensboro|Red Devils|Owensboro
South Warren|Spartans|Bowling Green
Scott County|Cardinals|Georgetown
Pikeville|Panthers|Pikeville
Paducah Tilghman|Blue Tornado|Paducah
LaRue County|Hawks|Hodgenville
Sayre|Spartans|Lexington|1
Ashland Blazer|Tomcats|Ashland
Kentucky Country Day|Bearcats|Louisville|1
West Jessamine|Colts|Nicholasville`,
  MW: `
Bishop Kelly|Knights|Boise|1|ID
Ridgeline|Riverhawks|Millville||UT
Skyridge|Falcons|Lehi||UT
Corner Canyon|Chargers|Draper||UT
West|Panthers|Salt Lake City||UT
Star Valley|Braves|Afton||WY
Orem|Tigers|Orem||UT
Homedale|Trojans|Homedale||ID
Rocky Mountain|Grizzlies|Meridian||ID
Kindred|Vikings|Kindred||ND
Jefferson|Cavaliers|Sioux Falls||SD
Mountain Ridge|Sentinels|Herriman||UT
Sioux Falls Christian|Chargers|Sioux Falls|1|SD
Natrona County|Mustangs|Casper||WY
Coeur d'Alene|Vikings|Coeur d'Alene||ID
Rigby|Trojans|Rigby||ID
Morgan|Trojans|Morgan||UT
Glacier|Wolfpack|Kalispell||MT
Columbia|Wildcats|Nampa||ID
Skyline|Eagles|Salt Lake City||UT
T.F. Riggs|Governors|Pierre||SD
Big Horn|Rams|Big Horn||WY
Cody|Broncs|Cody||WY
Herriman|Mustangs|Herriman||UT
Manhattan|Tigers|Manhattan||MT`,
};
for (const [key, text] of Object.entries(MORE_LISTS)) {
  STATE_LISTS[key] = text.trim().split('\n').map((line): Entry => {
    if (line.startsWith('=')) return line.slice(1);
    const [name, mascot, city, priv, st] = line.split('|');
    return [name, mascot ?? '', city ?? '', st || key, priv === '1' ? 1 : 0];
  });
}

// Newest lists from High School Football America (records included), used where High School On SI's
// latest state list is older, or where it has none. Format: name|mascot|city|1 if private|state|record|color1|color2
const LATEST_LISTS: Record<string, string> = {
  CA: `
=Santa Margarita||||CA|10-0
=Sierra Canyon||||CA|10-0
=De La Salle||||CA|9-0
=md||||CA|8-2
Corona Centennial|Huskies|Corona|||7-3
=St. John Bosco||||CA|7-3
Folsom|Bulldogs|Folsom|||9-0
Mission Viejo|Diablos|Mission Viejo|||8-1
Orange Lutheran|Lancers|Orange|1||5-5
Central East|Bengals|Fresno|||9-0
Servite|Friars|Anaheim|1||4-6
Serra|Padres|San Mateo|1||8-1|#002d72|#c8102e
Cathedral Catholic|Dons|San Diego|1||7-3
Pittsburg|Pirates|Pittsburg|||6-3
Inglewood|Sentinels|Inglewood|||9-1
JSerra Catholic|Lions|San Juan Capistrano|1||4-6
Oak Ridge|Trojans|El Dorado Hills|||6-3
San Juan Hills|Stallions|San Juan Capistrano|||8-2
San Clemente|Tritons|San Clemente|||8-1
Huntington Beach|Oilers|Huntington Beach|||10-0
Palos Verdes|Sea Kings|Palos Verdes Estates|||9-1
Bishop Amat|Lancers|La Puente|1||8-2
Carlsbad|Lancers|Carlsbad|||9-1
Crean Lutheran|Saints|Irvine|1||8-2
Mission Hills|Grizzlies|San Marcos|||8-2`,
  GA: `
=Buford||||GA|13-0
=Carrollton||||GA|13-0
=Thomas County Central||||GA|13-0
Newton|Rams|Covington|||13-0
Grayson|Rams|Loganville|||9-4
Sandy Creek|Patriots|Tyrone|||13-0
Lee County|Trojans|Leesburg|||12-1
Lowndes|Vikings|Valdosta|||10-2
Milton|Eagles|Milton|||12-1
Valdosta|Wildcats|Valdosta|||11-2|#c8102e|#111111
Colquitt County|Packers|Moultrie|||9-4
Rabun Gap-Nacoochee|Eagles|Rabun Gap|1||10-5
Creekside|Seminoles|Fairburn|||11-2
North Gwinnett|Bulldogs|Suwanee|||11-2
Gainesville|Red Elephants|Gainesville|||9-4|#c8102e|#111111
Roswell|Hornets|Roswell|||8-4
Brookwood|Broncos|Snellville|||11-2
Coffee|Trojans|Douglas|||11-2
Westlake|Lions|Atlanta|||9-3
Parkview|Panthers|Lilburn|||9-3
Marist|War Eagles|Atlanta|1||11-2
Blessed Trinity|Titans|Roswell|1||12-1
Cartersville|Purple Hurricanes|Cartersville|||13-0|#5c2d91|#ffffff
East Paulding|Raiders|Dallas|||12-1
McEachern|Indians|Powder Springs|||9-3`,
  OH: `
St. Edward|Eagles|Lakewood|1||11-1
Massillon Washington|Tigers|Massillon|||10-1|#f26522|#111111
=Bishop Watterson||||OH|11-0
Princeton|Vikings|Cincinnati|||12-0
Glenville|Tarblooders|Cleveland|||8-3|#c8102e|#111111
Archbishop Moeller|Crusaders|Cincinnati|1||8-4
Anderson|Raptors|Cincinnati|||11-1
Elder|Panthers|Cincinnati|1||10-2
Big Walnut|Golden Eagles|Sunbury|||11-1
Toledo Central Catholic|Fighting Irish|Toledo|1||10-2
Avon|Eagles|Avon|||10-2
Olentangy Liberty|Patriots|Powell|||8-4
St. Xavier|Bombers|Cincinnati|1||7-6
Gahanna Lincoln|Golden Lions|Gahanna|||11-1
Lakota West|Firebirds|West Chester|||9-2
Pickerington North|Panthers|Pickerington|||10-3
Upper Arlington|Golden Bears|Upper Arlington|||9-3
Winton Woods|Warriors|Cincinnati|||9-3
Nordonia|Knights|Macedonia|||11-1
Walsh Jesuit|Warriors|Cuyahoga Falls|1||8-3
Archbishop Hoban|Knights|Akron|1||4-7
Springfield|Wildcats|Springfield|||9-2
Harrison|Wildcats|Harrison|||10-2
Trotwood-Madison|Rams|Trotwood|||8-3
Ironton|Fighting Tigers|Ironton|||11-1`,
  TN: `
=Baylor||||TN|12-0
Alcoa|Tornadoes|Alcoa|||14-0
Brentwood Academy|Eagles|Brentwood|1||9-2
Riverdale|Warriors|Murfreesboro|||13-1
Maryville|Rebels|Maryville|||12-2
Briarcrest Christian|Saints|Eads|1||10-2
Knoxville Catholic|Fighting Irish|Knoxville|1||7-3
Lipscomb Academy|Mustangs|Nashville|1||7-5
Oakland|Patriots|Murfreesboro|||9-3
Ensworth|Tigers|Nashville|1||5-6
Battle Ground Academy|Wildcats|Franklin|1||12-1
Montgomery Bell Academy|Big Red|Nashville|1||9-3
Brentwood|Bruins|Brentwood|||10-2
Whitehaven|Tigers|Memphis|||8-5
Southwind|Jaguars|Memphis|||11-2
Ravenwood|Raptors|Brentwood|||9-3`,
  NC: `
=Hough||||NC|13-0
Providence Day|Chargers|Charlotte|1||12-1
Weddington|Warriors|Matthews|||13-0
Lake Norman|Wildcats|Mooresville|||13-0
Grimsley|Whirlies|Greensboro|||12-1
Chambers|Cougars|Charlotte|||11-2
Mallard Creek|Mavericks|Charlotte|||9-3
Millbrook|Wildcats|Raleigh|||10-1-1
Hoggard|Vikings|Wilmington|||12-1
Rolesville|Rams|Rolesville|||9-3-1
West Charlotte|Lions|Charlotte|||7-5`,
};
const RECORDS: Record<string, Record<string, string>> = {};
// Records printed with the High School On SI lists (same order as the lists above).
const SI_RECORDS: Record<string, string> = {
  US: '14-0 10-0 14-0 13-1 14-0 12-1 14-0 13-0 14-0 12-0 8-1 13-0 14-0 10-3 14-0 14-1 13-0 15-0 11-1 11-1 12-1 11-2 12-2 13-1 13-0',
  TX: '13-0 14-0 13-0 14-0 14-0 13-1 14-0 14-0 14-0 12-1 13-1 13-1 12-1 12-2 12-1 13-1 13-1 14-0 13-1 14-0 14-0 14-0 11-3 9-4 13-1',
  FL: '10-0 13-1 11-2 12-2 12-2 10-4 14-0 13-1 11-3 13-1 7-3 9-4 8-5 9-4 13-1 13-1 11-2 10-3 9-4 13-1 13-1 11-2 12-2 8-4 10-3',
};
for (const [key, text] of Object.entries(SI_RECORDS)) RECORDS[key] = Object.fromEntries(text.split(' ').map((r, i) => [i, r]));
for (const [key, text] of Object.entries(LATEST_LISTS)) {
  RECORDS[key] = {};
  STATE_LISTS[key] = text.trim().split('\n').map((line, i): Entry => {
    const [name, mascot, city, priv, st, record, c1, c2] = line.split('|');
    if (record) RECORDS[key][i] = record;
    if (name.startsWith('=')) return name.slice(1);
    return [name, mascot ?? '', city ?? '', st || key, priv === '1' ? 1 : 0, c1 || undefined, c2 || undefined];
  });
}

// High School Football America 300, Week 15 (Nov 30, 2026), in rank order, with records.
// Format: name|mascot|city|1 if private|state|record  (=id links to a school already listed above)
const H300_TEXT = `
=buford-ga||||GA|13-0
=baylor-tn||||TN|12-0
=carrollton-ga||||GA|13-0
=lakeland-fl||||FL|12-1
=al||||TX|13-0
=columbus-fl||||FL|12-1
=bishop-gorman-nv||||NV|11-1
=img-academy-fl||||FL|10-0
=brownsburg-in||||IN|14-0
=de-la-salle-ca||||CA|12-0
=st-john-bosco-ca||||CA|10-3
=santa-margarita-ca||||CA|11-1
=thomas-county-central-ga||||GA|13-0
=north-crowley-tx||||TX|13-0
=trinity-ky||||KY|13-1
=chaminade-madonna-fl||||FL|10-3
=hough-nc||||NC|13-0
=sta||||FL|11-2
St. John's College|Cadets|Washington|1|DC|11-1
=west-boca-raton-fl||||FL|11-2
DeSoto|Eagles|DeSoto||TX|11-2
=sierra-canyon-ca||||CA|11-1
=corona-centennial-ca||||CA|9-4
=md||||CA|8-3
=st-james-performance-academy-va||||VA|8-1
=c-e-king-tx||||TX|12-1
=thompson-al||||AL|11-1
=providence-day-nc||||NC|12-1
=central-catholic-pa||||PA|12-0
=st-edward-oh||||OH|13-1
=newton-ga||||GA|13-0
St. Frances Academy|Panthers|Baltimore|1|MD|6-3
=bishop-watterson-oh||||OH|13-0
Waxahachie|Indians|Waxahachie||TX|12-1
=dutch-fork-sc||||SC|12-0
=duncanville-tx||||TX|9-4
Don Bosco Prep|Ironmen|Ramsey|1|NJ|10-2
=grayson-ga||||GA|9-4
=american-heritage-fl||||FL|9-3
Bridgeland|Bears|Cypress||TX|12-1
Iona Prep|Gaels|New Rochelle|1|NY|12-0
Detroit Catholic Central|Shamrocks|Novi|1|MI|13-1
=central-phenix-city-al||||AL|11-2
North Shore|Mustangs|Houston||TX|11-2
=the-first-academy-fl||||FL|10-3
=brother-rice-il||||IL|12-2
Cornerstone Christian||San Antonio|1|TX|9-3
=st-joseph-s-prep-pa||||PA|10-2
=mount-carmel-il||||IL|12-2
=massillon-washington-oh||||OH|10-2
South Oak Cliff|Golden Bears|Dallas||TX|11-2
=sandy-creek-ga||||GA|13-0
=raines-fl||||FL|10-3
=chandler-az||||AZ|11-1
=mandarin-fl||||FL|12-1
=venice-fl||||FL|9-4
=alcoa-tn||||TN|14-0
=roman-catholic-pa||||PA|8-2
=dematha-catholic-md||||MD|9-3
=deland-fl||||FL|12-1
=kt||||TX|13-0
Ridge Point|Panthers|Missouri City||TX|12-1
=folsom-ca||||CA|12-1
=carrollwood-day-fl||||FL|13-0
=mission-viejo-ca||||CA|8-2
=weddington-nc||||NC|13-0
=armwood-fl||||FL|12-1
=sc||||TX|11-2
=vero-beach-fl||||FL|12-1
=lee-county-ga||||GA|12-1
=cardinal-newman-fl||||FL|9-3
=lowndes-ga||||GA|10-2
=carol-city-fl||||FL|7-3
=miami-central-fl||||FL|8-5
=orange-lutheran-ca||||CA|5-6
=liberty-az||||AZ|10-2
Bergen Catholic|Crusaders|Oradell|1|NJ|7-5
=northwestern-sc||||SC|11-2
=hamilton-az||||AZ|9-3
=cherry-creek-co||||CO|12-1
=milton-ga||||GA|12-1
=princeton-oh||||OH|14-0
=valdosta-ga||||GA|11-2
=cardinal-mooney-fl||||FL|12-1
=brentwood-academy-tn||||TN|9-2
=wl||||TX|12-1
=colquitt-county-ga||||GA|9-4
=rabun-gap-nacoochee-ga||||GA|9-5
=smithson-valley-tx||||TX|12-0
=broken-arrow-ok||||OK|12-0
Brother Martin|Crusaders|New Orleans|1|LA|9-3
=st-augustine-la||||LA|11-1
=prattville-al||||AL|12-1
=st-augustine-fl||||FL|12-1
=clay-chalkville-al||||AL|10-3
=creekside-ga||||GA|11-2
=east-st-louis-il||||IL|11-2
St. Joseph Regional|Green Knights|Montvale|1|NJ|6-5
=lake-norman-nc||||NC|13-0
=grimsley-nc||||NC|12-1
St. Peter's Prep|Marauders|Jersey City|1|NJ|8-3
=north-gwinnett-ga||||GA|12-2
=gainesville-ga||||GA|9-4
=glenville-oh||||OH|8-3
Lewisville|Farmers|Lewisville||TX|10-3
=buchholz-fl||||FL|11-2
=frisco-lone-star-tx||||TX|13-0
=warren-central-in||||IN|12-1
=corner-canyon-ut||||UT|12-2
=skyridge-ut||||UT|11-2
=riverdale-tn||||TN|13-1
=serra-ca||||CA|11-1
=edna-karr-la||||LA|10-2
=maryville-tn||||TN|12-2
Summer Creek|Bulldogs|Houston||TX|8-5
=archbishop-moeller-oh||||OH|8-4
=mountain-ridge-ut||||UT|12-1
=anderson-oh||||OH|13-1
=imhotep-charter-pa||||PA|11-1
=tupelo-ms||||MS|14-0
=hillcrest-al||||AL|14-0
=chambers-nc||||NC|11-2
Romeo|Bulldogs|Romeo||MI|13-1
Cass Tech|Technicians|Detroit||MI|12-1
=elder-oh||||OH|10-3
=archbishop-spalding-md||||MD|9-2
Atascocita|Eagles|Humble||TX|9-4
=mallard-creek-nc||||NC|9-3
Lake Wales|Highlanders|Lake Wales||FL|10-2
Monsignor Farrell|Lions|Staten Island|1|NY|10-2
Shadow Creek|Sharks|Pearland||TX|10-2
=varina-va||||VA|11-1-1
=basha-az||||AZ|9-3
=auburn-al||||AL|10-3
=vanguard-fl||||FL|11-2
Dickinson|Gators|Dickinson||TX|7-4
Jones|Fightin' Tigers|Orlando||FL|9-4
=malvern-prep-pa||||PA|8-2
Prosper|Eagles|Prosper||TX|9-2
=servite-ca||||CA|4-6
=carl-albert-ok||||OK|12-0
Jesuit|Tigers|Tampa|1|FL|10-2
Tampa Bay Tech|Titans|Tampa||FL|10-2
=bolles-fl||||FL|10-2
=big-walnut-oh||||OH|11-1
=maury-va||||VA|11-2
=denton-guyer-tx||||TX|11-2
=state-college-pa||||PA|13-1
=ruston-la||||LA|10-2
=briarcrest-christian-tn||||TN|10-2
=bishop-mcdevitt-pa||||PA|12-1
=jenks-ok||||OK|9-2
=cathedral-catholic-ca||||CA|9-3
=bixby-ok||||OK|10-2
=san-juan-hills-ca||||CA|12-2
=pine-richland-pa||||PA|12-1
=neville-la||||LA|10-1
=o-dea-wa||||WA|13-0
=alexandria-la||||LA|11-1
=millbrook-nc||||NC|10-1-1
Port Charlotte|Pirates|Port Charlotte||FL|10-2
St. Mary's Prep|Eaglets|Orchard Lake|1|MI|11-3
=toledo-central-catholic-oh||||OH|11-3
=lawrence-north-in||||IN|9-3
=center-grove-in||||IN|9-3
=clearwater-central-catholic-fl||||FL|10-3
=hoggard-nc||||NC|12-1
Palmetto|Tigers|Palmetto||FL|11-2
=rolesville-nc||||NC|9-3-1
=archbishop-rummel-la||||LA|8-4
=centennial-az||||AZ|8-3
=roswell-ga||||GA|8-4
=knoxville-catholic-tn||||TN|7-3
John Curtis|Patriots|River Ridge|1|LA|5-7
=carmel-in||||IN|8-5
=palos-verdes-ca||||CA|12-2
=westfield-in||||IN|8-2
=san-clemente-ca||||CA|8-2
Gonzaga|Eagles|Washington|1|DC|7-4
=lipscomb-academy-tn||||TN|7-5
=oakland-tn||||TN|9-3
=west-ut||||UT|14-0
=oak-ridge-ca||||CA|10-3
=vestavia-hills-al||||AL|9-3
=ensworth-tn||||TN|5-6
St. John's Prep|Eagles|Danvers|1|MA|12-0
Richmond Randle|Lions|Richmond||TX|10-1
=inglewood-ca||||CA|10-2
Hewitt-Trussville|Huskies|Trussville||AL|8-5
=catholic-la||||LA|8-3
=frederick-douglass-ky||||KY|13-1
=jesuit-la||||LA|9-3
=jserra-catholic-ca||||CA|4-6
=stephenville-tx||||TX|13-0
=mansfield-timberview-tx||||TX|13-0
Bentonville|Tigers|Bentonville||AR|11-1
=brandon-ms||||MS|10-3
=cathedral-in||||IN|11-3
Jackson|Indians|Jackson||MO|13-0
=oak-grove-ms||||MS|10-3
Choctawhatchee|Indians|Fort Walton Beach||FL|9-3
=brookwood-ga||||GA|11-2
Edgewater|Eagles|Orlando||FL|8-5
=west-charlotte-nc||||NC|7-5
=battle-ground-academy-tn||||TN|12-1
=lincoln-way-east-il||||IL|10-1
Columbia|Tigers|Lake City||FL|11-1
=montgomery-bell-academy-tn||||TN|9-3
=central-east-ca||||CA|9-1
=pittsburg-ca||||CA|7-4
=gulfport-ms||||MS|9-2
=coffee-ga||||GA|11-2
=brennan-tx||||TX|12-1
=highlands-ky||||KY|12-2
Westfield|Mustangs|Houston||TX|11-2
Har-Ber|Wildcats|Springdale||AR|10-3
Cibolo Steele|Knights|Cibolo||TX|9-2-1
=westlake-ga||||GA|9-3
Longview|Lobos|Longview||TX|11-2
=parker-al||||AL|13-1
Shiloh Christian|Saints|Springdale|1|AR|10-2
=lt||||TX|7-4-1
=parkview-ga||||GA|9-3
=gulf-shores-al||||AL|13-1
Bentonville West|Wolverines|Centerton||AR|9-4
=pickerington-north-oh||||OH|11-4
Rockwall|Yellowjackets|Rockwall||TX|9-3
=st-xavier-oh||||OH|7-6
=olentangy-liberty-oh||||OH|8-5
Coconut Creek|Cougars|Coconut Creek||FL|11-2
=archbishop-shaw-la||||LA|11-1
Cardinal Ritter|Lions|St. Louis|1|MO|9-5
Round Rock|Dragons|Round Rock||TX|9-4
=saraland-al||||AL|10-2
=gahanna-lincoln-oh||||OH|11-1
Christian Brothers College|Cadets|St. Louis|1|MO|6-5
=lakota-west-oh||||OH|9-2
Lake Oswego|Lakers|Lake Oswego||OR|13-0
Dripping Springs|Tigers|Dripping Springs||TX|11-1
=north-desoto-la||||LA|12-0
Kapolei|Hurricanes|Kapolei||HI|11-1
=huntington-beach-ca||||CA|10-1
=marist-ga||||GA|11-2
=blessed-trinity-ga||||GA|12-1
Paramus Catholic|Paladins|Paramus|1|NJ|8-5
Arlington Martin|Warriors|Arlington||TX|12-1
Merritt Island|Mustangs|Merritt Island||FL|13-0
Johnson|Jaguars|San Antonio||TX|10-1
=loyola-academy-il||||IL|10-2
=ic-catholic-prep-il||||IL|13-1
=st-thomas-more-la||||LA|9-3
Cardinal Newman|Cardinals|Santa Rosa|1|CA|10-3
Klein|Bearkats|Spring||TX|11-2
Good Counsel|Falcons|Olney|1|MD|4-7
=upper-arlington-oh||||OH|9-3
Omaha Westside|Warriors|Omaha||NE|13-0
San Ramon Valley|Wolves|Danville||CA|11-2
=valor-christian-co||||CO|11-2
The Woodlands|Highlanders|The Woodlands||TX|10-2
=brentwood-tn||||TN|10-2
Eau Gallie|Commodores|Melbourne||FL|8-5
=argyle-tx||||TX|12-1
=cartersville-ga||||GA|13-0
=denton-ryan-tx||||TX|10-2
=east-paulding-ga||||GA|12-1
Buchanan|Bears|Clovis||CA|10-2
=mceachern-ga||||GA|9-3
Permian|Panthers|Odessa||TX|12-1
=new-trier-il||||IL|12-2
Millard South|Patriots|Omaha||NE|11-2
=dorman-sc||||SC|10-2
St. Ignatius|Wolfpack|Chicago|1|IL|10-3
Acalanes|Dons|Lafayette||CA|10-2
=carlsbad-ca||||CA|10-2
Chaparral|Pumas|Temecula||CA|8-5
=mission-hills-ca||||CA|8-3
De Smet|Spartans|St. Louis|1|MO|7-3
=orem-ut||||UT|10-3
=meridian-ms||||MS|8-4
Mililani|Trojans|Mililani||HI|9-3
Pearland|Oilers|Pearland||TX|10-2
Eagle Academy II||Brooklyn||NY|12-0
=whitehaven-tn||||TN|8-5
=southwind-tn||||TN|11-2
Western|Wildcats|Davie||FL|10-3
=petal-ms||||MS|9-3
Kahuku|Red Raiders|Kahuku||HI|7-6
=winton-woods-oh||||OH|9-3
Aledo|Bearcats|Aledo||TX|9-4
=ravenwood-tn||||TN|9-3
=puyallup-wa||||WA|13-0
Christian Academy of Louisville|Centurions|Louisville|1|KY|14-0
Bishop Verot|Vikings|Fort Myers|1|FL|9-3
=manual-ky||||KY|14-0
Pacifica|Tritons|Oxnard||CA|10-3
=walsh-jesuit-oh||||OH|8-3
=bishop-amat-ca||||CA|8-3
=quince-orchard-md||||MD|13-0
=covington-catholic-ky||||KY|10-4
=jackson-prep-ms||||MS|12-1
`;
const H300: Entry[] = [];
RECORDS.H300 = {};
H300_TEXT.trim().split('\n').forEach((line, i) => {
  const [name, mascot, city, priv, st, record] = line.split('|');
  if (record) RECORDS.H300[i] = record;
  H300.push(name.startsWith('=') ? name.slice(1) : [name, mascot ?? '', city ?? '', st, priv === '1' ? 1 : 0]);
});

// Well-known former players (adults who have finished high school), public record.
const A = (name: string, pos: string, college: string): Alum => ({ name, pos, college });
const ALUMNI: Record<string, Alum[]> = {
  'img-academy-fl': [A('Evan Neal', 'OL', 'Alabama'), A('Nolan Smith Jr.', 'EDGE', 'Georgia')],
  'carrollton-ga': [A('Julian Lewis', 'QB', 'Colorado')],
  'bishop-gorman-nv': [A('Tate Martell', 'QB', 'Ohio State, Miami')],
  'de-la-salle-ca': [A('Maurice Jones-Drew', 'RB', 'UCLA'), A('Amani Toomer', 'WR', 'Michigan'), A('D.J. Williams', 'LB', 'Miami')],
  'st-john-bosco-ca': [A('Josh Rosen', 'QB', 'UCLA'), A('DJ Uiagalelei', 'QB', 'Clemson, Oregon State')],
  'central-catholic-pa': [A('Dan Marino', 'QB', 'Pittsburgh')],
  'trinity-ky': [A('Brian Brohm', 'QB', 'Louisville')],
  'santa-margarita-ca': [A('Carson Palmer', 'QB', 'USC')],
  'serra-ca': [A('Tom Brady', 'QB', 'Michigan'), A('Lynn Swann', 'WR', 'USC')],
  'cartersville-ga': [A('Trevor Lawrence', 'QB', 'Clemson')],
  'gainesville-ga': [A('Deshaun Watson', 'QB', 'Clemson')],
  'american-heritage-fl': [A('Patrick Surtain II', 'CB', 'Alabama')],
  'miami-central-fl': [A('Dalvin Cook', 'RB', 'Florida State')],
  'destrehan-la': [A('Ed Reed', 'S', 'Miami')],
  'st-augustine-la': [A('Leonard Fournette', 'RB', 'LSU')],
  'massillon-washington-oh': [A('Chris Spielman', 'LB', 'Ohio State')],
  'glenville-oh': [A('Ted Ginn Jr.', 'WR', 'Ohio State'), A('Troy Smith', 'QB', 'Ohio State')],
  'saraland-al': [A('Ryan Williams', 'WR', 'Alabama')],
};

// Madden NFL 27 ratings checked on EA's ratings pages (Dec 2026).
const MADDEN: Record<string, GameAlum[]> = {
  'cartersville-ga': [{ name: 'Trevor Lawrence', pos: 'QB', ovr: 89, team: 'Jaguars' }],
  'american-heritage-fl': [{ name: 'Patrick Surtain II', pos: 'CB', ovr: 97, team: 'Broncos' }],
  'img-academy-fl': [{ name: 'Nolan Smith Jr.', pos: 'EDGE', ovr: 81, team: 'Eagles' }],
};

const PALETTE: [string, string][] = [
  ['#0c2340', '#c8a24a'], ['#7a0019', '#f2c200'], ['#00205b', '#c8102e'], ['#006747', '#f2c200'],
  ['#5c2d91', '#f2c200'], ['#111111', '#c8102e'], ['#002d72', '#a2aaad'], ['#a6192e', '#111111'],
  ['#d4691b', '#111111'], ['#00594f', '#ffffff'],
];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function buildRankedSchools(existing: School[]): School[] {
  const byId = new Map(existing.map((s) => [s.id, s]));
  const byName = new Map<string, School>();
  const added: School[] = [];

  const resolve = (e: Entry, listState: string): School => {
    if (typeof e === 'string') {
      const found = byId.get(e) ?? byName.get(`${e}|${listState}`) ?? [...byName.values()].find((s) => s.name === e);
      if (!found) throw new Error(`Unknown ranked school ${e}`);
      return found;
    }
    const [name, mascot, city, state, priv, c1, c2] = e;
    const key = `${name}|${state}`;
    const had = byName.get(key);
    if (had) return had;
    const id = `${slug(name)}-${state.toLowerCase()}`;
    const school: School = {
      id, name, mascot, city, state,
      colors: c1 && c2 ? [c1, c2] : PALETTE[hash(id) % PALETTE.length],
      colorsGuess: !(c1 && c2),
      kind: priv ? 'Private' : 'Public',
      titles: '', titlesShort: '–',
      gameAlumni: MADDEN[id] ?? [], collegeAlumni: ALUMNI[id] ?? [],
      alumniPending: true,
      ranks: [], sources: [],
    };
    byName.set(key, school);
    byId.set(id, school);
    added.push(school);
    return school;
  };

  const addRank = (s: School, key: string, rank: number) => {
    const src = rankSource(key);
    const record = RECORDS[key]?.[rank - 1];
    s.ranks = [...(s.ranks ?? []).filter((r) => r.key !== key), { key, scope: src.scope, rank, ...(record ? { record } : null) }];
    if (!s.sources.some((x) => x.url === src.url)) s.sources = [...s.sources, { label: `${src.label}, ${src.date}`, url: src.url }];
  };

  US.forEach((e, i) => addRank(resolve(e, ''), 'US', i + 1));
  for (const [st, list] of Object.entries(STATE_LISTS)) list.forEach((e, i) => addRank(resolve(e, st), st, i + 1));
  H300.forEach((e, i) => addRank(resolve(e, typeof e === 'string' ? '' : e[3]), 'H300', i + 1));

  for (const s of added) s.titles = rankTitles(s);
  return added;
}

// One line per ranking, naming who published it and when.
export function rankTitles(s: School): string {
  return (s.ranks ?? [])
    .map((r) => {
      const src = rankSource(r.key);
      const where = r.key === 'US' || r.key === 'H300' ? 'in the nation' : r.scope === 'Regional' ? 'in the Mountain West' : r.key === 'TN' || r.key === 'NC' ? `among ${s.state} teams in the HSFA 300` : `in ${s.state}`;
      return `No. ${r.rank} ${where} (${rankPublisher(r.key)}, ${src.date})`;
    })
    .join(' · ');
}

// State lists, in rank order, as school ids (for the Rankings screen).
export function stateRankings(all: School[], key: string): School[] {
  return all
    .filter((s) => s.ranks?.some((r) => r.key === key))
    .sort((a, b) => a.ranks!.find((r) => r.key === key)!.rank - b.ranks!.find((r) => r.key === key)!.rank);
}
