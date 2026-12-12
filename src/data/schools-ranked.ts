// Ranked high school football programs, public and private, 2026 season.
// Rankings: High School On SI state Top 25 lists and the national Power 25.
// Names, ranks and most mascots come from those lists. Cities, school type and colors
// are filled in from public school info; colors marked as a best match until a school confirms them.
import type { Alum, School } from './index';

export type RankSource = { key: string; label: string; url: string; scope: 'National' | 'State'; date: string };

export const RANK_SOURCES: RankSource[] = [
  { key: 'US', scope: 'National', date: 'Dec 7, 2026', label: 'High School On SI Power 25', url: 'https://www.si.com/high-school/football/high-school-on-si-power-25-national-high-school-football-rankings-dec-7-2026-01m978wbywbf' },
  { key: 'TX', scope: 'State', date: 'Dec 9, 2026', label: 'High School On SI Texas Top 25', url: 'https://www.si.com/high-school/texas/top-25-texas-high-school-football-state-week-14-rankings-dec-9-01m9e3c7nyzw' },
  { key: 'FL', scope: 'State', date: 'Dec 9, 2026', label: 'High School On SI Florida Top 25', url: 'https://www.si.com/high-school/florida/florida-high-school-football-top-25-state-rankings-dec-9-01m9efkpw3wp' },
  { key: 'CA', scope: 'State', date: 'Oct 19, 2026', label: 'High School On SI California Top 25', url: 'https://www.si.com/high-school/california/california-high-school-football-top-25-state-rankings-oct-19-2026-01m5bc4ee91s' },
  { key: 'GA', scope: 'State', date: 'Nov 2026', label: 'High School On SI Georgia Top 25', url: 'https://www.si.com/high-school/georgia-high-school-football-final-top-25-rankings-2026-playoff-preview' },
  { key: 'AL', scope: 'State', date: 'Dec 3, 2026', label: 'High School On SI Alabama Top 25', url: 'https://www.si.com/high-school/alabama/alabama-high-school-football-top-25-state-rankings-dec-3-2026-01m8z687ygz6' },
  { key: 'LA', scope: 'State', date: 'Oct 28, 2026', label: 'High School On SI Louisiana Top 25', url: 'https://www.si.com/high-school/louisiana/louisiana-high-school-football-top-25-state-rankings-oct-28-2026-01m623jwr89a' },
  { key: 'OK', scope: 'State', date: 'Dec 2, 2026', label: 'High School On SI Oklahoma rankings', url: 'https://www.si.com/high-school/oklahoma/oklahoma-high-school-football-state-rankings-dec-2-2026-01m8w03hgsbr' },
  { key: 'AZ', scope: 'State', date: 'Nov 4, 2026', label: 'High School On SI Arizona Top 25', url: 'https://www.si.com/high-school/arizona-high-school-football-top-25-state-rankings-nov-4-2026-01m6m0jejcq6' },
  { key: 'OH', scope: 'State', date: 'Oct 6, 2026', label: 'High School On SI Ohio Top 25', url: 'https://www.si.com/high-school/ohio/ohio-high-school-football-top-25-state-rankings-oct-6-2026-01m48xgy2amh' },
];
export const rankSource = (key: string) => RANK_SOURCES.find((s) => s.key === key)!;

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

// Well-known former players (adults who have finished high school), public record.
const A = (name: string, pos: string, college: string): Alum => ({ name, pos, college });
const ALUMNI: Record<string, Alum[]> = {
  'img-academy-fl': [A('Evan Neal', 'OL', 'Alabama'), A('Nolan Smith', 'EDGE', 'Georgia')],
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
      gameAlumni: [], collegeAlumni: ALUMNI[id] ?? [],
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
    s.ranks = [...(s.ranks ?? []), { key, scope: src.scope, rank }];
    if (!s.sources.some((x) => x.url === src.url)) s.sources = [...s.sources, { label: `${src.label}, ${src.date}`, url: src.url }];
  };

  US.forEach((e, i) => addRank(resolve(e, ''), 'US', i + 1));
  for (const [st, list] of Object.entries(STATE_LISTS)) list.forEach((e, i) => addRank(resolve(e, st), st, i + 1));

  for (const s of added) {
    const state = s.ranks?.find((r) => r.scope === 'State');
    const nat = s.ranks?.find((r) => r.scope === 'National');
    s.titles = [nat ? `No. ${nat.rank} in the nation` : '', state ? `No. ${state.rank} in ${s.state}` : '']
      .filter(Boolean)
      .join(' · ') + ' (High School On SI, 2026)';
  }
  return added;
}

// State lists, in rank order, as school ids (for the Rankings screen).
export function stateRankings(all: School[], key: string): School[] {
  return all
    .filter((s) => s.ranks?.some((r) => r.key === key))
    .sort((a, b) => a.ranks!.find((r) => r.key === key)!.rank - b.ranks!.find((r) => r.key === key)!.rank);
}
