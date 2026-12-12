// High school NIL status by state, with the date each status was last confirmed. Check your state association before signing.
export type NilStatus = 'yes' | 'limited' | 'no' | 'unclear';
export type NilState = { st: string; status: NilStatus; note?: string; asOf: string };

const NO = ['AL', 'AR', 'DE', 'HI', 'MS', 'MT', 'SD', 'WI', 'WY'];
const LIMITED: Record<string, string> = {
  KS: 'Allowed with limits.',
  NV: 'Allowed with limits.',
  NC: 'Private-school athletes only. Public-school athletes are not allowed.',
};
const NEW_2026: Record<string, string> = {
  MI: 'MHSAA approved "Personal Brand Activities" on Jan 27, 2026, effective immediately. Disclose every deal to the MHSAA within 7 days. No school names, logos, mascots or uniforms. No coaches, boosters or collectives.',
  IN: 'IHSAA approved "Personal Branding Activity" rules in May 2026. Report deals to your school within 48 hours. No school names, logos, uniforms or facilities, and nothing tied to your school or your stats.',
  OH: 'OHSAA approved high school NIL in November 2025. No school marks, and the school cannot be involved.',
};
const ALL = ['AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'];

export const NIL_STATES: NilState[] = ALL.map((st) => {
  if (st === 'TX') return { st, status: 'no', asOf: 'Jun 2025', note: 'UIL still bars high school athletes from NIL money. HB 126 (June 2025) lets athletes 17 and older sign an NIL deal, but they cannot be paid until they are enrolled in college and in the program, and every deal must be disclosed.' };
  if (st === 'AZ') return { st, status: 'unclear', asOf: 'Nov 2025', note: 'Reports conflict on whether Arizona allows it. Ask the AIA before signing anything.' };
  if (NEW_2026[st]) return { st, status: 'yes', asOf: st === 'OH' ? 'Nov 2025' : '2026', note: NEW_2026[st] };
  if (LIMITED[st]) return { st, status: 'limited', asOf: 'Nov 2025', note: LIMITED[st] };
  if (NO.includes(st)) return { st, status: 'no', asOf: 'Nov 2025', note: 'Not allowed as of Nov 2025. A few states changed in 2026, so check your state association.' };
  return { st, status: 'yes', asOf: 'Nov 2025', note: 'Allowed. The usual rules: no school logos or uniforms, nothing tied to recruiting or your stats, and disclose deals to your school.' };
});

export const NIL_SUMMARY = 'Most states now allow high school NIL. SI counted 7 bans left as of May 2026, and the red states below were last confirmed in Nov 2025, so a few may have flipped.';

// The rules that hold almost everywhere high school NIL is allowed.
export const NIL_RULES: [string, string][] = [
  ['No school marks', 'Keep your school name, logo, mascot and uniform out of every deal and post.'],
  ['No pay-for-play', 'A deal cannot pay for your stats, wins, or for picking a school.'],
  ['Disclose it', 'Most states make you report a deal to your school or association within days.'],
  ['Banned categories', 'Most states ban deals for alcohol, tobacco and vaping, cannabis, gambling and sports betting, and adult content.'],
  ['Parents sign', 'If you are under 18, a parent or guardian signs the contract.'],
  ['Taxes', 'NIL money is income. Keep records, because you may owe taxes.'],
];

export const COLLEGE_NIL: [string, string][] = [
  ['Revenue sharing', 'Since the House v. NCAA settlement, schools can pay athletes directly. The cap is $20.5M per school for 2025-26 and about $21.3M for 2026-27.'],
  ['NIL Go', 'The College Sports Commission reviews third-party NIL deals through the NIL Go system before they count.'],
  ['Federal law', 'There is no federal NIL law yet. The Senate passed the Protect College Sports Act 77-22, and it still needs the House.'],
  ['For recruits', 'A school cannot pay you to sign. Get any NIL promise in writing and run it past your family before National Signing Day.'],
];

export const NIL_SOURCES: [string, string][] = [
  ['UIL NIL information', 'https://www.uiltexas.org/policy/2025-26-policy-info/nil-information'],
  ['SI: Texas approves NIL for 17-year-olds', 'https://www.si.com/high-school/texas/texas-approves-nil-deals-for-17-year-old-athletes-with-major-restrictions-01jwz1ka6ed7'],
  ['WFSB: state list (Nov 2025)', 'https://www.wfsb.com/2025/11/25/another-state-joins-growing-list-where-high-school-athletes-can-make-money-off-their-name-image-or-likeness/'],
  ['SI: Michigan approves NIL (Jan 2026)', 'https://www.si.com/high-school/michigan/a-landmark-announcement-just-opened-the-door-for-michigan-high-schoolers-to-score-a-massive-financial-windfall-01kg1ahrrxb0'],
  ['SI: Indiana approves NIL (May 2026)', 'https://www.si.com/high-school/indiana/indiana-becomes-the-latest-state-to-approve-nil-rules-for-high-school-athletes-01krv3ff6007'],
  ['MultiState: NIL law update (Sep 2026)', 'https://www.multistate.us/insider/2026/9/29/the-new-economics-of-college-athletics-an-update-on-name-image-and-likeness-laws'],
];

// "Is this deal OK?" checker. bad = the answer that makes it a problem.
export const DEAL_CHECKS: { id: string; q: string; bad: boolean; why: string }[] = [
  { id: 'marks', q: 'Uses your school name, logo, mascot or uniform', bad: true, why: 'School marks are off-limits in almost every state.' },
  { id: 'perf', q: 'Pays you for stats, wins or committing to a school', bad: true, why: 'That counts as pay-for-play or a recruiting inducement.' },
  { id: 'cat', q: 'Alcohol, vape, cannabis, betting or adult brand', bad: true, why: 'Banned categories for high school athletes.' },
  { id: 'booster', q: 'Comes from a booster, collective or coach', bad: true, why: 'Most states keep boosters, collectives and school staff out of HS deals.' },
  { id: 'lock', q: 'Locks you in for years or takes a cut of future college NIL', bad: true, why: 'Big red flag. Never sign away future earnings as a high schooler.' },
  { id: 'report', q: 'You will report it to your school or association', bad: false, why: 'Most states require disclosure, often within 2 to 7 days.' },
  { id: 'parent', q: 'A parent or guardian reviews and signs it', bad: false, why: 'Minors need a parent or guardian on the contract.' },
];

export const DEAL_TYPES: [string, string, string][] = [
  ['Camps and clinics', 'Run your own youth camp or private lessons.', 'figure.run'],
  ['Social posts', 'Paid posts for a local business on IG or TikTok.', 'camera.fill'],
  ['Autographs', 'Paid signings at shops and card shows.', 'signature'],
  ['Your own merch', 'Shirts with your own name and logo, not the school\'s.', 'tshirt.fill'],
  ['Local ads', 'A restaurant, gym or car dealer puts you in an ad.', 'megaphone.fill'],
  ['Appearances', 'Paid visits to events, openings and fundraisers.', 'person.2.fill'],
];

export const GLOSSARY: [string, string][] = [
  ['NIL', 'Name, image and likeness. Getting paid for your personal brand, not for playing.'],
  ['Collective', 'A booster-funded group that pays college athletes. Mostly off-limits for high schoolers.'],
  ['Revenue sharing', 'College schools paying athletes directly, under the House v. NCAA settlement cap.'],
  ['Disclosure', 'Reporting a deal to your school or state association.'],
  ['Inducement', 'Anything of value offered to get you to pick a school. Not allowed.'],
  ['NIL Go', 'The College Sports Commission system that reviews third-party college NIL deals.'],
];

export const TX_TIMELINE: [string, string][] = [
  ['Now', 'UIL rules: no NIL money while you play high school sports in Texas.'],
  ['Age 17', 'Under HB 126 you can sign an NIL deal with a college program, and it must be disclosed.'],
  ['Enrolled', 'The money starts once you are enrolled in college and in the program.'],
];
