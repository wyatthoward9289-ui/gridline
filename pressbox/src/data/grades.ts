// Scouting traits by position and the 20-80 scale pro scouts use.
export const TRAITS: Record<string, string[]> = {
  QB: ['Arm strength', 'Accuracy', 'Processing', 'Pocket presence', 'Mobility', 'Leadership'],
  RB: ['Vision', 'Burst', 'Contact balance', 'Hands', 'Pass pro', 'Long speed'],
  WR: ['Release', 'Route running', 'Hands', 'Separation', 'After the catch', 'Blocking'],
  OL: ['Pass set', 'Anchor', 'Run blocking', 'Hand use', 'Footwork', 'Finish'],
  DL: ['First step', 'Hand use', 'Bend', 'Power', 'Run defense', 'Motor'],
  LB: ['Instincts', 'Range', 'Tackling', 'Coverage', 'Blitzing', 'Physicality'],
  DB: ['Footwork', 'Ball skills', 'Speed', 'Press', 'Tackling', 'Instincts'],
  ATH: ['Speed', 'Agility', 'Hands', 'Toughness', 'Versatility', 'Football IQ'],
};
export const traitGroup = (pos: string) => {
  const p = pos.toUpperCase();
  if (p.includes('QB')) return 'QB';
  if (p.includes('RB')) return 'RB';
  if (p.includes('WR') || p.includes('TE')) return 'WR';
  if (['OT', 'OG', 'IOL', 'OL', 'C'].some((x) => p === x || p.startsWith(x))) return 'OL';
  if (['DT', 'DE', 'DL', 'EDGE'].some((x) => p.includes(x))) return 'DL';
  if (p.includes('LB')) return 'LB';
  if (['CB', 'S', 'DB'].some((x) => p === x || p.includes(x))) return 'DB';
  return 'ATH';
};
export const SCALE: [number, string][] = [
  [80, 'Elite'],
  [70, 'Plus-plus'],
  [60, 'Plus'],
  [50, 'Average starter'],
  [40, 'Below average'],
  [30, 'Well below'],
  [20, 'Poor'],
];
export const scaleLabel = (n: number) => SCALE.find(([v]) => n >= v - 2.5)?.[1] ?? 'Poor';
export const overall = (traits: Record<string, number>) => {
  const v = Object.values(traits);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0;
};
export const gradeColor = (n: number) => (n >= 70 ? '#3DF5A6' : n >= 60 ? '#5AC8FA' : n >= 50 ? '#F2F3F5' : n >= 40 ? '#FFB547' : '#FF5A4E');
