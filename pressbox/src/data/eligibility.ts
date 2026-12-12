// NCAA initial-eligibility core course rules (NCAA Eligibility Center).
export type Div = 'I' | 'II';
export const CORE: Record<Div, { id: string; label: string; need: number }[]> = {
  I: [
    { id: 'eng', label: 'English', need: 4 },
    { id: 'math', label: 'Math (Algebra I or higher)', need: 3 },
    { id: 'sci', label: 'Natural or physical science', need: 2 },
    { id: 'ems', label: 'Extra English, math or science', need: 1 },
    { id: 'soc', label: 'Social science', need: 2 },
    { id: 'add', label: 'Additional core (language, philosophy...)', need: 4 },
  ],
  II: [
    { id: 'eng', label: 'English', need: 3 },
    { id: 'math', label: 'Math (Algebra I or higher)', need: 2 },
    { id: 'sci', label: 'Science (1 lab if offered)', need: 2 },
    { id: 'ems', label: 'Extra English, math or science', need: 3 },
    { id: 'soc', label: 'Social science', need: 2 },
    { id: 'add', label: 'Additional core', need: 4 },
  ],
};
export const MIN_GPA: Record<Div, number> = { I: 2.3, II: 2.2 };
export const ELIG_NOTES = [
  'Only NCAA-approved core courses count. Ask your counselor for your school\'s approved list.',
  'Division I: 10 core courses done before senior year, and 7 of those in English, math or science. Those 10 get locked in for your GPA.',
  'SAT and ACT scores are no longer required for Division I or II.',
  'Register with the NCAA Eligibility Center, usually by sophomore or junior year.',
];
export const ELIG_SOURCES: [string, string][] = [
  ['NCAA: Division I requirements', 'https://www.ncaa.org/eligibility-center/initial-eligibility-requirements/division-i/'],
  ['IMG Academy: NCAA eligibility guide', 'https://www.imgacademy.com/resources/articles/ncaa-eligibility-requirements'],
];
