import type { Role } from '@/lib/store';

// Sections on the Today screen people can show, hide and (by role) reorder.
export const TODAY_SECTIONS: [string, string, string][] = [
  ['title', 'Title week', 'State finals countdown and brackets'],
  ['heisman', 'Heisman Watch', 'Finalists, countdown and your pick'],
  ['tools', 'Player tools', 'Graphic maker, NIL, 7on7, eligibility and more'],
  ['games', 'Playoff games', 'Upcoming games, title games and final scores'],
  ['headlines', 'Headlines', 'Latest high school football news'],
  ['teams', 'Your teams', 'The schools you follow'],
  ['national', 'National top 10', 'High School Football America 300'],
  ['state', 'State top 5', 'Your home state rankings'],
  ['signed', 'Signed recruits', 'Class of 2027 signings'],
  ['rivalries', 'Rivalries', 'The biggest rivalries in the game'],
  ['calendar', 'Recruiting calendar', 'Dead, quiet and contact periods'],
];

export const ROLES: { id: Role; label: string; blurb: string; icon: string }[] = [
  { id: 'player', label: 'Player', blurb: 'Get recruited: tools, NIL, eligibility, your player card', icon: 'figure.run' },
  { id: 'scout', label: 'Future scout', blurb: 'Grade players, log combine numbers, build your board', icon: 'binoculars.fill' },
  { id: 'fan', label: 'Fan', blurb: 'Scores, rankings, rivalries and pick\'em', icon: 'megaphone.fill' },
  { id: 'parent', label: 'Parent', blurb: 'Eligibility, NIL rules, camps and the calendar', icon: 'person.2.fill' },
  { id: 'coach', label: 'Coach', blurb: 'Rankings, recruits and opponent scouting', icon: 'clipboard.fill' },
];

const ORDER: Record<Role, string[]> = {
  player: ['title', 'tools', 'games', 'teams', 'signed', 'heisman', 'headlines', 'state', 'national', 'calendar', 'rivalries'],
  scout: ['title', 'signed', 'tools', 'games', 'national', 'state', 'heisman', 'teams', 'headlines', 'calendar', 'rivalries'],
  fan: ['title', 'games', 'heisman', 'teams', 'headlines', 'national', 'state', 'rivalries', 'signed', 'tools', 'calendar'],
  parent: ['title', 'tools', 'teams', 'games', 'calendar', 'headlines', 'state', 'national', 'signed', 'heisman', 'rivalries'],
  coach: ['title', 'games', 'state', 'national', 'signed', 'teams', 'headlines', 'tools', 'calendar', 'heisman', 'rivalries'],
};
export const sectionOrder = (role: Role | undefined, hidden: string[] = []) => (ORDER[role ?? 'fan'] ?? ORDER.fan).filter((k) => !hidden.includes(k));
