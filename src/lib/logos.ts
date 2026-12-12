// Real team logos. Wyatt asked for them while Gridline is private (not on the App Store).
// Logos are trademarks of each school: turn this OFF before any public release, promo video or screenshots
// meant for the public, and the app falls back to Gridline's own generated crests and color badges.
export const USE_REAL_LOGOS = true;

// College logos: ESPN's public team logo images, loaded on the phone by team id.
const ESPN_ID: Record<string, number> = {
  Alabama: 333, Arizona: 12, 'Arizona State': 9, Arkansas: 8, Auburn: 2, Baylor: 239, BYU: 252, Clemson: 228, Colorado: 38,
  Duke: 150, 'Eastern Washington': 331, Florida: 57, 'Florida State': 52, Georgia: 61, 'Georgia Tech': 59, Houston: 248,
  Illinois: 356, Indiana: 84, Iowa: 2294, 'Iowa State': 66, Kansas: 2305, 'Kansas State': 2306, Kentucky: 96,
  'Louisiana-Monroe': 2433, Louisville: 97, LSU: 99, Maryland: 120, Miami: 2390, Michigan: 130, 'Michigan State': 127,
  Minnesota: 135, 'Mississippi State': 344, Missouri: 142, Nebraska: 158, 'North Carolina': 153, 'NC State': 152,
  'North Texas': 249, Northwestern: 77, 'Notre Dame': 87, 'Ohio State': 194, Oklahoma: 201, 'Oklahoma State': 197,
  'Ole Miss': 145, Oregon: 2483, 'Oregon State': 204, 'Penn State': 213, Pittsburgh: 221, Purdue: 2509, Rice: 242,
  Rutgers: 164, SMU: 2567, 'South Carolina': 2579, Stanford: 24, Syracuse: 183, TCU: 2628, Tennessee: 2633, Texas: 251,
  'Texas A&M': 245, 'Texas Tech': 2641, UCF: 2116, UCLA: 26, USC: 30, Utah: 254, UTSA: 2636, Vanderbilt: 238,
  Virginia: 258, 'Virginia Tech': 259, 'Wake Forest': 154, Washington: 264, 'Washington State': 265, 'West Virginia': 277,
  Wisconsin: 275, Cincinnati: 2132, Boise: 68, 'Boise State': 68, Army: 349, Navy: 2426, 'Air Force': 2005,
};

export const collegeLogo = (college: string): string | undefined => {
  if (!USE_REAL_LOGOS) return undefined;
  const id = ESPN_ID[college.split(',')[0].trim()];
  return id ? `https://a.espncdn.com/i/teamlogos/ncaa/500/${id}.png` : undefined;
};

// High school logos: official files, by Gridline school id. Schools not listed keep their generated crest.
const HS_LOGO: Record<string, string> = {};

export const schoolLogo = (schoolId: string): string | undefined => (USE_REAL_LOGOS ? HS_LOGO[schoolId] : undefined);
