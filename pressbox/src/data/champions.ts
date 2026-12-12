// 2025 UIL football state champions (defending champions for 2026).
// Sources: FOX 4 Dallas-Fort Worth and High School On SI recaps of the 2025 finals at AT&T Stadium.
export type Champ = { bracket: string; label: string; winner: string; loser?: string; score?: string };

export const CHAMPS_2025: Champ[] = [
  { bracket: 'tx-6a-d1', label: '6A Division I', winner: 'Galena Park North Shore', loser: 'Duncanville', score: '10-7' },
  { bracket: 'tx-6a-d2', label: '6A Division II', winner: 'DeSoto', loser: 'C.E. King', score: '55-27' },
  { bracket: 'tx-5a-d1', label: '5A Division I', winner: 'Smithson Valley', loser: 'Frisco Lone Star', score: '28-6' },
  { bracket: 'tx-5a-d2', label: '5A Division II', winner: 'South Oak Cliff', loser: 'Richmond Randle' },
  { bracket: 'tx-4a-d1', label: '4A Division I', winner: 'Stephenville', loser: 'Kilgore' },
  { bracket: 'tx-4a-d2', label: '4A Division II', winner: 'Carthage' },
  { bracket: 'tx-3a-d1', label: '3A Division I', winner: 'Yoakum', loser: 'Grandview', score: '45-29' },
  { bracket: 'tx-3a-d2', label: '3A Division II', winner: 'Wall', loser: 'Newton', score: '25-24' },
  { bracket: 'tx-2a-d1', label: '2A Division I', winner: 'Hamilton', loser: 'Joaquin', score: '21-7' },
  { bracket: 'tx-2a-d2', label: '2A Division II', winner: 'Muenster', loser: 'Shiner', score: '28-0' },
  { bracket: 'tx-1a-d1', label: '1A Six-Man Division I', winner: 'Gordon', loser: 'Rankin', score: '69-22' },
  { bracket: 'tx-1a-d2', label: '1A Six-Man Division II', winner: 'Jayton', loser: 'Richland Springs', score: '99-54' },
];

export const CHAMP_SOURCES = [
  { label: 'FOX 4: 2025 UIL championships wrap up', url: 'https://www.fox4news.com/news/2025-uil-texas-high-school-football-championships-wrap-up-att-stadium' },
  { label: 'High School On SI: Dec 17, 2025 finals recap', url: 'https://www.si.com/high-school/texas/texas-high-school-football-state-championship-schedule-scores-recaps-december-17-2025-01kckqwqbss7' },
];
