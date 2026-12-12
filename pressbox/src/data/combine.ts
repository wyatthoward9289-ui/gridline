// NFL Scouting Combine averages by position (Ourlads NFL Scouting Services). Lower is better for 40 and shuttle.
export type Drill = 'forty' | 'shuttle' | 'vert' | 'broad' | 'bench';
export const DRILLS: { id: Drill; label: string; unit: string; lowerBetter: boolean }[] = [
  { id: 'forty', label: '40-yard dash', unit: 's', lowerBetter: true },
  { id: 'shuttle', label: '20-yard shuttle', unit: 's', lowerBetter: true },
  { id: 'vert', label: 'Vertical', unit: 'in', lowerBetter: false },
  { id: 'broad', label: 'Broad jump', unit: 'in', lowerBetter: false },
  { id: 'bench', label: 'Bench (225 reps)', unit: 'reps', lowerBetter: false },
];
type Row = Partial<Record<Drill, number>>;
export const NFL_AVG: Record<string, Row> = {
  QB: { forty: 4.82, vert: 31.0, broad: 110.3, shuttle: 4.35 },
  RB: { forty: 4.52, bench: 19.4, vert: 34.5, broad: 118.4, shuttle: 4.25 },
  WR: { forty: 4.49, vert: 35.2, broad: 120.3, shuttle: 4.24 },
  TE: { forty: 4.74, bench: 21.4, vert: 33.0, broad: 114.9, shuttle: 4.4 },
  OL: { forty: 5.23, bench: 25.1, vert: 27.9, broad: 102.5, shuttle: 4.76 },
  DL: { forty: 5.03, bench: 27.5, vert: 29.9, broad: 106.6, shuttle: 4.61 },
  EDGE: { forty: 4.73, bench: 23.4, vert: 33.9, broad: 116.4, shuttle: 4.37 },
  LB: { forty: 4.74, bench: 22.5, vert: 33.3, broad: 114.9, shuttle: 4.32 },
  CB: { forty: 4.49, vert: 35.7, broad: 121.8, shuttle: 4.18 },
  S: { forty: 4.56, bench: 17.2, vert: 35.2, broad: 120.0, shuttle: 4.23 },
};
export const COMBINE_POS = Object.keys(NFL_AVG);
export const COMBINE_SOURCE = { label: 'Ourlads: NFL Combine averages by position', url: 'https://www.ourlads.com/nfl-draft/nfl-combine-performance.aspx' };

// How a number compares with the NFL average: + is better.
export const vsAvg = (pos: string, d: Drill, v: number) => {
  const avg = NFL_AVG[pos]?.[d];
  if (!avg) return null;
  const lower = DRILLS.find((x) => x.id === d)!.lowerBetter;
  const diff = lower ? avg - v : v - avg;
  const pct = lower ? avg / v : v / avg;
  return { avg, diff, pct };
};
