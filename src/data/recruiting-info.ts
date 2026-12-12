// Recruiting facts that apply to everyone: the NCAA calendar, signing dates, college class rankings,
// camps and all-star games. No high school players' names are stored here (they're minors).

export type Period = { kind: 'Dead' | 'Quiet' | 'Contact' | 'Evaluation'; start: string; end: string; note?: string };

// NCAA Division I FBS football recruiting calendar (updated Nov 5, 2026).
export const NCAA_CALENDAR_URL = 'https://ncaaorg.s3.amazonaws.com/compliance/recruiting/calendar/2026-27/2026-27D1Rec_FBSRecruitingCalendar.pdf';
export const NCAA_PERIODS: Period[] = [
  { kind: 'Evaluation', start: '2026-09-01', end: '2026-11-29', note: '33 evaluation days per school (42 for service academies)' },
  { kind: 'Dead', start: '2026-11-30', end: '2026-12-31', note: 'No in-person contact, evaluations or visits' },
  { kind: 'Quiet', start: '2027-01-01', end: '2027-01-13', note: 'Contact only on the college campus' },
  { kind: 'Contact', start: '2027-01-14', end: '2027-01-31', note: 'Coaches can meet recruits and families in person' },
  { kind: 'Dead', start: '2027-02-01', end: '2027-02-28' },
  { kind: 'Quiet', start: '2027-03-01', end: '2027-03-28' },
  { kind: 'Contact', start: '2027-03-29', end: '2027-05-23', note: 'Spring evaluation and contact window' },
  { kind: 'Dead', start: '2027-05-24', end: '2027-06-02' },
  { kind: 'Quiet', start: '2027-06-03', end: '2027-06-27', note: 'Camps and official visits season' },
  { kind: 'Dead', start: '2027-06-28', end: '2027-08-31' },
  { kind: 'Evaluation', start: '2027-09-01', end: '2027-11-28' },
];
export const PERIOD_INFO: Record<Period['kind'], string> = {
  Dead: 'No in-person recruiting contact or evaluations, and no campus visits. Calls and messages are still allowed for recruits old enough under NCAA rules.',
  Quiet: 'Coaches can meet recruits in person only on their own campus. No off-campus contact or evaluations.',
  Contact: 'Coaches can meet recruits and families in person, on or off campus.',
  Evaluation: 'Coaches can watch recruits play and practice off campus, but can\'t talk with them in person there.',
};

export type KeyDate = { date: string; title: string; detail: string; url?: string };
export const KEY_DATES: KeyDate[] = [
  { date: '2026-12-02', title: 'Early signing period opens', detail: 'Class of 2027 can sign with colleges, Dec 2-4, 2026.', url: 'https://bleacherreport.com/articles/25537537-early-national-signing-day-2026-dates-announcement-schedules-and-latest-rumors' },
  { date: '2027-01-09', title: 'Navy All-American Bowl', detail: 'Alamodome, San Antonio, TX · 1:30 PM ET on NBC and Peacock.', url: 'https://www.nbcsports.com/pressbox/press-releases/head-coaches-selected-for-the-2027-navy-all-american-bowl' },
  { date: '2027-01-14', title: 'Contact period opens', detail: 'Coaches can visit recruits in person, Jan 14-31.', url: NCAA_CALENDAR_URL },
  { date: '2027-01-15', title: 'Polynesian Bowl', detail: 'Honolulu, HI · 5:00 PM HT.', url: 'https://polynesianbowl.com' },
  { date: '2027-02-03', title: 'National Signing Day', detail: 'Regular signing period opens for the Class of 2027.', url: 'https://bleacherreport.com/articles/25537537-early-national-signing-day-2026-dates-announcement-schedules-and-latest-rumors' },
  { date: '2027-03-29', title: 'Spring contact period', detail: 'Mar 29 - May 23, when coaches hit the road to see juniors.', url: NCAA_CALENDAR_URL },
  { date: '2027-06-03', title: 'Summer camp and visit window', detail: 'Quiet period Jun 3-27, when most college camps and official visits happen.', url: NCAA_CALENDAR_URL },
];

// ESPN 2027 team recruiting class rankings, Dec 8, 2026 (after the early signing period).
export const CLASS_RANKINGS_SOURCE = { label: 'ESPN 2027 class rankings', date: 'Dec 8, 2026', url: 'https://www.espn.com/college-football/recruiting/story/_/id/48503376/2027-college-football-recruiting-class-rankings-top-teams-schools' };
export const CLASS_RANKINGS = [
  'Miami', 'Notre Dame', 'Texas A&M', 'Oregon', 'Florida', 'Georgia', 'Ohio State', 'Texas Tech', 'Texas', 'Oklahoma',
  'Michigan', 'Ole Miss', 'Auburn', 'UCLA', 'LSU', 'Nebraska', 'Clemson', 'Kentucky', 'USC', 'South Carolina',
  'Virginia Tech', 'Penn State', 'Tennessee', 'Alabama', 'Washington', 'Indiana', 'Missouri', 'Vanderbilt',
];

export type Camp = { date: string; end?: string; name: string; org: string; city: string; state: string; venue?: string; status?: 'Scheduled' | 'Proposed'; url: string };
const UA = 'https://ua.ucfootballcamps.com/site/?slug=ua-next-combine';
const OD = 'https://o-d.com/football-summer-camp-dates-and-locations/';
const GF = 'https://gridironfootballusa.com/elite-camps/';
export const CAMPS: Camp[] = [
  { date: '2027-01-23', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Elite Training Academy', city: '', state: '', status: 'Scheduled', url: GF },
  { date: '2027-02-13', name: 'Combine Tour', org: 'UA Next', city: 'Tampa', state: 'FL', url: UA },
  { date: '2027-02-13', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Rosepine High School', city: 'Rosepine', state: 'LA', status: 'Scheduled', url: GF },
  { date: '2027-02-27', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Neville High School', city: 'Monroe', state: 'LA', status: 'Proposed', url: GF },
  { date: '2027-03-06', name: 'Combine Tour', org: 'UA Next', city: 'Phoenix', state: 'AZ', url: UA },
  { date: '2027-03-13', name: 'Combine Tour', org: 'UA Next', city: 'New Orleans', state: 'LA', url: UA },
  { date: '2027-03-13', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Mississippi Gulf Coast Community College', city: '', state: 'MS', status: 'Proposed', url: GF },
  { date: '2027-03-20', name: 'Combine Tour', org: 'UA Next', city: 'Kansas City', state: 'MO', url: UA },
  { date: '2027-03-20', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Breaux Bridge High School', city: 'Breaux Bridge', state: 'LA', status: 'Proposed', url: GF },
  { date: '2027-04-03', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Beaumont or Jasper area (site TBA)', city: '', state: 'TX', status: 'Proposed', url: GF },
  { date: '2027-04-17', name: 'Elite Camp', org: 'Gridiron Football', venue: 'St. Louis Catholic High School', city: 'Lake Charles', state: 'LA', status: 'Proposed', url: GF },
  { date: '2027-04-24', name: 'Combine Tour', org: 'UA Next', city: 'Columbus', state: 'OH', url: UA },
  { date: '2027-04-24', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Northlake Christian School', city: 'Covington', state: 'LA', status: 'Proposed', url: GF },
  { date: '2027-05-01', name: 'Combine Tour', org: 'UA Next', city: 'Hackensack', state: 'NJ', url: UA },
  { date: '2027-05-08', name: 'Combine Tour', org: 'UA Next', city: 'Charlotte', state: 'NC', url: UA },
  { date: '2027-05-15', name: 'Combine Tour', org: 'UA Next', city: 'Baltimore', state: 'MD', url: UA },
  { date: '2027-05-29', name: 'Elite Camp', org: 'Gridiron Football', city: 'Natchez', state: 'MS', status: 'Proposed', url: GF },
  { date: '2027-06-04', end: '2027-06-06', name: 'Mega Camp', org: 'Offense-Defense', city: 'Denver', state: 'CO', url: OD },
  { date: '2027-06-11', end: '2027-06-13', name: 'Mega Camp', org: 'Offense-Defense', city: 'Sacramento', state: 'CA', url: OD },
  { date: '2027-06-18', end: '2027-06-20', name: 'Mega Camp', org: 'Offense-Defense', city: 'San Diego', state: 'CA', url: OD },
  { date: '2027-06-18', end: '2027-06-20', name: 'Mega Camp', org: 'Offense-Defense', city: 'Austin', state: 'TX', url: OD },
  { date: '2027-06-19', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Terrebonne / Morgan City area', city: '', state: 'LA', status: 'Proposed', url: GF },
  { date: '2027-06-25', end: '2027-06-27', name: 'Mega Camp', org: 'Offense-Defense', city: 'Flagstaff', state: 'AZ', url: OD },
  { date: '2027-06-25', end: '2027-06-27', name: 'Mega Camp', org: 'Offense-Defense', city: 'Atlanta', state: 'GA', url: OD },
  { date: '2027-06-26', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Louisiana Christian University', city: 'Pineville', state: 'LA', status: 'Proposed', url: GF },
  { date: '2027-07-03', name: 'Combine Tour', org: 'UA Next', city: 'Maui', state: 'HI', url: UA },
  { date: '2027-07-09', end: '2027-07-11', name: 'Mega Camp', org: 'Offense-Defense', city: 'Orlando', state: 'FL', url: OD },
  { date: '2027-07-09', end: '2027-07-11', name: 'Mega Camp', org: 'Offense-Defense', city: 'Chicago', state: 'IL', url: OD },
  { date: '2027-07-10', name: 'Elite Camp', org: 'Gridiron Football', venue: 'Escambia High School', city: 'Pensacola', state: 'FL', status: 'Proposed', url: GF },
  { date: '2027-07-16', end: '2027-07-18', name: 'Mega Camp', org: 'Offense-Defense', city: 'Myrtle Beach', state: 'SC', url: OD },
  { date: '2027-07-16', end: '2027-07-18', name: 'Mega Camp', org: 'Offense-Defense', city: 'Union', state: 'NJ', url: OD },
  { date: '2027-07-23', end: '2027-07-25', name: 'Mega Camp', org: 'Offense-Defense', city: 'Raleigh-Durham', state: 'NC', url: OD },
  { date: '2027-07-23', end: '2027-07-25', name: 'Mega Camp', org: 'Offense-Defense', city: 'Baltimore', state: 'MD', url: OD },
  { date: '2027-07-30', end: '2027-08-01', name: 'Mega Camp', org: 'Offense-Defense', city: 'Rochester', state: 'NY', url: OD },
];

export const ALL_STAR: Camp[] = [
  { date: '2027-01-09', name: 'Navy All-American Bowl', org: 'All-star game', venue: 'Alamodome', city: 'San Antonio', state: 'TX', url: 'https://www.nbcsports.com/pressbox/press-releases/head-coaches-selected-for-the-2027-navy-all-american-bowl' },
  { date: '2027-01-15', name: 'Polynesian Bowl', org: 'All-star game', city: 'Honolulu', state: 'HI', url: 'https://polynesianbowl.com' },
];

const DAY = 86400000;
export const periodOn = (iso: string) => NCAA_PERIODS.find((p) => iso >= p.start && iso <= p.end);
export const fmtDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export const fmtShort = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const daysUntil = (iso: string, now = new Date()) => Math.ceil((new Date(`${iso}T12:00:00`).getTime() - now.getTime()) / DAY);
export const todayIso = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
