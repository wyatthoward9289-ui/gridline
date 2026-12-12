import { Circle, Ellipse, G, Path } from 'react-native-svg';

// Simple mascot artwork for generated crests, picked from the mascot's name.
// Drawn in a 64x64 box, centered near (32, 31).
export type GlyphKind = 'paw' | 'wing' | 'star' | 'bolt' | 'flame' | 'helmet' | 'horseshoe' | 'anchor' | 'crown' | 'horns' | 'shamrock' | 'arrow' | 'storm' | 'fin' | 'football';

const RULES: [RegExp, GlyphKind][] = [
  [/irish|shamrock|celtic|green wave/i, 'shamrock'],
  [/longhorn|bull(?!dog)|ram|steer|buffalo|bison|toro|stag|buck|elephant|herd|ox\b/i, 'horns'],
  [/eagle|hawk|falcon|owl|raven|cardinal|jay|oriole|bird|raptor|seahawk|warhawk|thunderbird|firebird|griffin|eaglet|flyer|roadrunner|chaparral|bluebird|ascender/i, 'wing'],
  [/tiger|panther|lion|wildcat|cougar|jaguar|bobcat|bengal|puma|cat|bulldog|wolf|wolves|husk|bear|bruin|grizzl|coyote|fox|dog|hound|whippet|terrier|cub|lobo|bearkat|gator|wolverine|badger|jackrabbit|scorpion|bearcat|rabbit|mustang?s?$/i, 'paw'],
  [/mustang|bronco|colt|stallion|charger|pony|cavalier|lancer|rider|horse|maverick|broncs/i, 'horseshoe'],
  [/trojan|spartan|knight|crusader|warrior|viking|titan|gladiator|centurion|paladin|cadet|patriot|rebel|raider|saint|friar|scot|highlander|gael|sentinel|ironmen|colonel|governor|admiral|commodore|kingsmen|giant|savage|marauder|pioneer|explorer|trailblazer|dreadnaught/i, 'helmet'],
  [/pirate|buccaneer|skipper|clipper|mariner|sailor|anchor|dolphin|triton|sea king|laker/i, 'anchor'],
  [/shark|mako|landshark|fin/i, 'fin'],
  [/king|monarch|royal|crown|regal|duke|prince|don\b|dons/i, 'crown'],
  [/devil|demon|diablo|flame|fire|blaze|blazer|heat|torch/i, 'flame'],
  [/hurricane|tornado|cyclone|storm|thunder|wave|tide|whirl/i, 'storm'],
  [/jacket|hornet|bolt|lightning|flash|comet|rocket|bomber|aces|star|ranger|texan|cowboy|oiler|black diamond/i, 'bolt'],
  [/brave|chief|indian|comanche|seminole|arrow|archer/i, 'arrow'],
];

export const glyphFor = (mascot: string): GlyphKind => {
  if (!mascot) return 'football';
  for (const [re, kind] of RULES) if (re.test(mascot)) return kind;
  return 'star';
};

export const MascotGlyph = ({ kind, fill, line }: { kind: GlyphKind; fill: string; line: string }) => {
  const sw = { stroke: line, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'paw':
      return (
        <G fill={fill} {...sw}>
          <Path d="M32 28c6.5 0 11.5 5.8 11.5 10.8 0 4-3.3 5.7-6.4 5.7-2.3 0-3.4-1.3-5.1-1.3s-2.8 1.3-5.1 1.3c-3.1 0-6.4-1.7-6.4-5.7C20.5 33.8 25.5 28 32 28Z" />
          <Ellipse cx="20" cy="26" rx="3.8" ry="4.9" transform="rotate(-25 20 26)" />
          <Ellipse cx="27" cy="19.5" rx="3.9" ry="5.2" transform="rotate(-8 27 19.5)" />
          <Ellipse cx="37" cy="19.5" rx="3.9" ry="5.2" transform="rotate(8 37 19.5)" />
          <Ellipse cx="44" cy="26" rx="3.8" ry="4.9" transform="rotate(25 44 26)" />
        </G>
      );
    case 'wing':
      return (
        <Path
          fill={fill}
          {...sw}
          d="M12 41c6-15 20-24 40-25-4 2.5-6.5 4.8-8 7.5 3.5-.4 6.3.2 8.5 1.6-4.6 1.3-8.3 3-10.8 5 3 .2 5.4 1 7.3 2.4-5.4 1.2-9.8 3-13.3 5.4 2.4.6 4.2 1.7 5.6 3.1C33 42.6 22 43.4 12 41Z"
        />
      );
    case 'star':
      return <Path fill={fill} {...sw} d="M32 15.5 36.2 26.4 47.8 27.1 38.8 34.4 41.7 45.6 32 39.3 22.3 45.6 25.2 34.4 16.2 27.1 27.8 26.4Z" />;
    case 'bolt':
      return <Path fill={fill} {...sw} d="M36.5 12 20 35h10.5L26 52l18-25.5H33.5L38.5 12Z" />;
    case 'flame':
      return (
        <G fill={fill} {...sw}>
          <Path d="M32 11c2 8 13 12 12.5 24.5C44 44 38.5 49 32 49s-12.5-5-12.5-12.5c0-7 5-10 6-16.5 3 2.6 4.2 6 4 9.5 4.5-4.5 4.8-11.5 2.5-18.5Z" />
          <Path d="M32 33c1 3.5 5.5 5 5.2 9.2-.2 3.3-2.4 5-5.2 5s-5.2-1.8-5.2-5c0-2.7 2-4 2.6-6.5 1.2 1 1.8 2.5 1.7 3.8 1.5-1.8 1.5-4.4.9-6.5Z" fill={line} stroke="none" opacity={0.5} />
        </G>
      );
    case 'helmet':
      return (
        <G>
          {/* plume */}
          <Path d="M15 25C18 11 36 6 50 17" fill="none" stroke={line} strokeWidth={8.5} strokeLinecap="round" />
          <Path d="M15 25C18 11 36 6 50 17" fill="none" stroke={fill} strokeWidth={6} strokeLinecap="round" />
          {/* helmet with a T-shaped face opening */}
          <Path d="M19 47V32c0-9.5 6-15.5 14-15.5S47 22.5 47 32v15h-7.5V38H35v9Z" fill={fill} stroke={line} strokeWidth={1.6} strokeLinejoin="round" />
          <Path d="M31 28h16v4.2H35.2V42H31Z" fill={line} />
        </G>
      );
    case 'horseshoe':
      return (
        <G>
          <Path d="M21 14v17a11 11 0 0 0 22 0V14" fill="none" stroke={line} strokeWidth={10} strokeLinecap="round" />
          <Path d="M21 14v17a11 11 0 0 0 22 0V14" fill="none" stroke={fill} strokeWidth={7} strokeLinecap="round" />
          {[
            [21, 20],
            [21, 28],
            [43, 20],
            [43, 28],
            [26, 39],
            [38, 39],
          ].map(([x, y]) => (
            <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} fill={line} />
          ))}
        </G>
      );
    case 'anchor':
      return (
        <G fill="none" strokeLinecap="round">
          {[
            [line, 6.5],
            [fill, 3.8],
          ].map(([c, w]) => (
            <G key={String(c) + w} stroke={String(c)} strokeWidth={Number(w)}>
              <Circle cx="32" cy="15.5" r="3.6" />
              <Path d="M32 19v28M24 25h16M17 35c2 7.5 8 12 15 12s13-4.5 15-12" />
            </G>
          ))}
          <Path d="M14 37l3.5-4 3.5 4M43 37l3.5-4 3.5 4" stroke={fill} strokeWidth={2.4} />
        </G>
      );
    case 'crown':
      return (
        <G fill={fill} {...sw}>
          <Path d="M16 41 14 21l10 8 8-13 8 13 10-8-2 20Z" />
          <Path d="M16 44h32v4H16Z" />
          <Circle cx="14" cy="20" r="2.4" />
          <Circle cx="32" cy="15" r="2.4" />
          <Circle cx="50" cy="20" r="2.4" />
        </G>
      );
    case 'horns':
      return (
        <G fill={fill} {...sw}>
          <Path d="M8 21c2.5 9.5 10 13.5 19 13.5h10c9 0 16.5-4 19-13.5-4.2 5-10 6.8-17 6.8H25c-7 0-12.8-1.8-17-6.8Z" />
          <Path d="M26 32h12l-1.6 12.5c-.4 2.6-2.2 4-4.4 4s-4-1.4-4.4-4Z" />
        </G>
      );
    case 'shamrock':
      return (
        <G fill={fill} {...sw}>
          <Circle cx="32" cy="20" r="7" />
          <Circle cx="23.5" cy="31" r="7" />
          <Circle cx="40.5" cy="31" r="7" />
          <Path d="M31 33c0 6-1.5 11-5 15" fill="none" stroke={fill} strokeWidth={3.4} strokeLinecap="round" />
        </G>
      );
    case 'arrow':
      return (
        <G strokeLinecap="round" strokeLinejoin="round">
          <Path d="M16 48 46 18" stroke={line} strokeWidth={6} />
          <Path d="M16 48 46 18" stroke={fill} strokeWidth={3.4} />
          <Path d="M49 14.5 37.5 18.5l8 8Z" fill={fill} stroke={line} strokeWidth={1.4} />
          <Path d="M16 48l-1-8 4 4.5M16 48l8 1-4.5-4" fill="none" stroke={fill} strokeWidth={2.6} />
        </G>
      );
    case 'storm':
      return (
        <G fill="none" strokeLinecap="round">
          {[
            [line, 6.4],
            [fill, 3.6],
          ].map(([c, w]) => (
            <Path key={String(c)} stroke={String(c)} strokeWidth={Number(w)} d="M15 18h34M19 26h26M23 34h18M27 42h10M31 49h3" />
          ))}
        </G>
      );
    case 'fin':
      return <Path fill={fill} {...sw} d="M14 44c9-2 14-12 16-30 5 8 13 18 20 30Z" />;
    default:
      return (
        <G>
          <Ellipse cx="32" cy="31" rx="17" ry="10.5" fill={fill} stroke={line} strokeWidth={1.6} transform="rotate(-30 32 31)" />
          <Path d="M25 34.5 39 27.5" stroke={line} strokeWidth={1.8} strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => {
            const x = 28.2 + i * 2.7;
            const y = 33.2 - i * 1.35;
            return <Path key={i} d={`M${x - 1.2} ${y - 2.2} L${x + 1.2} ${y + 2.2}`} stroke={line} strokeWidth={1.4} strokeLinecap="round" />;
          })}
        </G>
      );
  }
};
