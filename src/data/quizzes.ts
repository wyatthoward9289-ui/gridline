// Quiz questions. "hs" facts come from the same public sources as the school data.
// "ig" questions are drawn as play diagrams (see components/play-diagram.tsx).

import { SCHOOLS, STATE_NAME, type School } from './index';

export type Diagram = {
  offense: [number, number][];
  defense?: [number, number][];
  routes?: string[]; // SVG path strings in a 300x200 box, line of scrimmage at y=130
  caption?: string;
};
export type Question = { q: string; options: string[]; answer: number; diagram?: Diagram };

export const HS_QUESTIONS: Question[] = [
  { q: 'Which high school did Matthew Stafford go to?', options: ['Highland Park', 'Westlake', 'Katy', 'Allen'], answer: 0 },
  { q: 'Lake Travis won five straight Texas state titles. Which years?', options: ['2007–2011', '2016–2020', '1997–2001', '2019–2023'], answer: 0 },
  { q: 'Which Mater Dei alum is a 95 in Madden 27?', options: ['Amon-Ra St. Brown', 'Bryce Young', 'Matt Leinart', 'JT Daniels'], answer: 0 },
  { q: 'Westlake won three straight state titles. Which years?', options: ['2019–2021', '2007–2009', '2016–2018', '2011–2013'], answer: 0 },
  { q: 'Kyler Murray played high school football at…', options: ['Allen', 'Southlake Carroll', 'Lake Travis', 'Katy'], answer: 0 },
  { q: 'Nick and Joey Bosa both went to…', options: ['St. Thomas Aquinas', 'Mater Dei', 'Westlake', 'Highland Park'], answer: 0 },
  { q: 'Baker Mayfield is an alum of…', options: ['Lake Travis', 'Westlake', 'Allen', 'Katy'], answer: 0 },
  { q: 'Since 2025, Texas lets high school athletes sign NIL deals starting at what age?', options: ['17', '15', '16', '18'], answer: 0 },
  { q: 'Quinn Ewers went to which high school?', options: ['Southlake Carroll', 'Highland Park', 'Westlake', 'Katy'], answer: 0 },
  { q: 'Andy Dalton played high school football at…', options: ['Katy', 'Lake Travis', 'Allen', 'Westlake'], answer: 0 },
  { q: 'How many Florida state titles does St. Thomas Aquinas have?', options: ['18', '8', '12', '25'], answer: 0 },
  { q: 'Drew Brees, Nick Foles and Sam Ehlinger all went to…', options: ['Westlake', 'Lake Travis', 'Highland Park', 'Southlake Carroll'], answer: 0 },
  { q: 'Tom Brady played high school football at…', options: ['Serra (San Mateo, CA)', 'De La Salle', 'Mater Dei', 'St. John Bosco'], answer: 0 },
  { q: 'Trevor Lawrence is an alum of which Georgia school?', options: ['Cartersville', 'Buford', 'Valdosta', 'Gainesville'], answer: 0 },
  { q: 'Deshaun Watson went to high school at…', options: ['Gainesville (GA)', 'Cartersville', 'Carrollton', 'Lowndes'], answer: 0 },
  { q: 'Dan Marino went to which Pittsburgh school?', options: ['Central Catholic', 'Trinity', 'St. Edward', 'Elder'], answer: 0 },
  { q: 'Maurice Jones-Drew played for which California power?', options: ['De La Salle', 'Mater Dei', 'Serra', 'Bishop Amat'], answer: 0 },
  { q: 'Ed Reed played high school football at…', options: ['Destrehan', 'Edna Karr', 'Jesuit', 'Ruston'], answer: 0 },
  { q: 'Who was No. 1 in the High School On SI national rankings on Dec 7, 2026?', options: ['Buford', 'IMG Academy', 'Allen', 'Columbus (Miami)'], answer: 0 },
  { q: 'Glenville in Cleveland has one of the strangest mascots. What is it?', options: ['Tarblooders', 'Thundering Herd', 'Red Elephants', 'Black Diamonds'], answer: 0 },
];

const OL: [number, number][] = [[120, 140], [135, 140], [150, 140], [165, 140], [180, 140]];

export const IG_QUESTIONS: Question[] = [
  { q: 'Which route is the receiver running?', diagram: { offense: [...OL, [150, 152], [40, 138]], routes: ['M40 130V100L90 70'] }, options: ['Slant', 'Go', 'Out', 'Curl'], answer: 0 },
  { q: 'Which route is the receiver running?', diagram: { offense: [...OL, [150, 152], [260, 138]], routes: ['M260 130V20'] }, options: ['Go (fly)', 'Post', 'Comeback', 'Drag'], answer: 0 },
  { q: 'Which route is the receiver running?', diagram: { offense: [...OL, [150, 152], [40, 138]], routes: ['M40 130V40L90 10'] }, options: ['Post', 'Corner', 'Slant', 'Out'], answer: 0 },
  { q: 'Which route is the receiver running?', diagram: { offense: [...OL, [150, 152], [60, 138]], routes: ['M60 130V80H15'] }, options: ['Out', 'In (dig)', 'Curl', 'Wheel'], answer: 0 },
  { q: 'Name the formation.', diagram: { offense: [...OL, [150, 152], [150, 170], [150, 188], [30, 138], [270, 138]], caption: 'QB under center, two backs stacked behind' }, options: ['I-formation', 'Shotgun', 'Empty', 'Pistol'], answer: 0 },
  { q: 'Name the formation.', diagram: { offense: [...OL, [150, 175], [125, 175], [30, 138], [230, 138], [270, 138], [250, 148]], caption: 'QB 5 yards back, three receivers to one side' }, options: ['Shotgun trips right', 'I-formation', 'Wishbone', 'Shotgun empty'], answer: 0 },
  { q: 'Which coverage is the defense showing?', diagram: { offense: [...OL, [150, 175], [30, 138], [270, 138]], defense: [[30, 112], [270, 112], [90, 40], [210, 40], [150, 110], [110, 110], [190, 110]] }, options: ['Cover 2', 'Cover 3', 'Cover 0', 'Cover 1'], answer: 0 },
  { q: 'Which coverage is the defense showing?', diagram: { offense: [...OL, [150, 175], [30, 138], [270, 138]], defense: [[30, 60], [270, 60], [150, 30], [150, 110], [105, 112], [195, 112]] }, options: ['Cover 3', 'Cover 2', 'Cover 4', 'Cover 0'], answer: 0 },
  { q: 'Two receivers cross underneath each other on shallow routes. What concept is it?', diagram: { offense: [...OL, [150, 175], [40, 138], [260, 138]], routes: ['M40 130L250 105', 'M260 130L50 115'] }, options: ['Mesh', 'Four Verticals', 'Smash', 'Flood'], answer: 0 },
  { q: 'The outside WR runs a 5-yard hitch and the slot runs a corner. What concept is it?', diagram: { offense: [...OL, [150, 175], [30, 138], [80, 138]], routes: ['M30 130V105', 'M80 130V80L35 45'] }, options: ['Smash', 'Mesh', 'Stick', 'Levels'], answer: 0 },
];

export const shuffle = <T,>(a: T[]): T[] => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

// "sch" questions are made fresh each time from the ranked schools list.
const schoolQuestions = (): Question[] => {
  const real = SCHOOLS.filter((s) => !s.sample && s.mascot);
  const pick = (n: number, not: (s: School) => boolean) => shuffle(real.filter(not)).slice(0, n);
  return shuffle(real)
    .slice(0, 12)
    .map((s, n) => {
      if (n % 3 === 0) {
        const wrong = [...new Set(pick(20, (x) => x.mascot !== s.mascot).map((x) => x.mascot))].slice(0, 3);
        return { q: `What is the mascot of ${s.name} (${s.city}, ${s.state})?`, options: [s.mascot, ...wrong], answer: 0 };
      }
      if (n % 3 === 1) {
        const wrong = [...new Set(pick(20, (x) => x.state !== s.state).map((x) => STATE_NAME[x.state] ?? x.state))].slice(0, 3);
        return { q: `Which state is ${s.name} ${s.mascot} in?`, options: [STATE_NAME[s.state] ?? s.state, ...wrong], answer: 0 };
      }
      const wrong = pick(3, (x) => x.city !== s.city && x.state === s.state).map((x) => x.city);
      while (wrong.length < 3) wrong.push(['Springfield', 'Riverside', 'Franklin'][wrong.length]);
      return { q: `Which city is home to the ${s.name} ${s.mascot}?`, options: [s.city, ...wrong], answer: 0 };
    });
};

export type QuizKind = 'hs' | 'ig' | 'sch';
export const buildQuiz = (kind: QuizKind, count = 8): Question[] =>
  shuffle(kind === 'hs' ? HS_QUESTIONS : kind === 'ig' ? IG_QUESTIONS : schoolQuestions())
    .slice(0, count)
    .map((q) => {
      const order = shuffle(q.options.map((_, i) => i));
      return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
    });
