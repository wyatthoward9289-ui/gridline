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
  // Colleges from the 2027 recruit commitments.
  Akron: 2006, "Alabama State": 2011, "App State": 2026, "Arkansas State": 2032, "Ball State": 2050, "Boston College": 103, "Bowling Green": 189, Buffalo: 2084, "Cal Poly": 13, California: 25, "Central Michigan": 2117, Charlotte: 2429, Chattanooga: 236, "Coastal Carolina": 324, "Colorado State": 36, Dartmouth: 159, Delaware: 48, "East Carolina": 151, "Eastern Michigan": 2199, "Florida A&M": 50, "Florida Atlantic": 2226, "Florida International": 2229, "Fresno State": 278, "Georgia Southern": 290, "Georgia State": 2247, Hampton: 2261, Harvard: 108, "Hawai'i": 62, "Illinois State": 2287, "Jackson State": 2296, "Jacksonville State": 55, "James Madison": 256, "Kennesaw State": 338, "Kent State": 2309, Liberty: 2335, "Long Island University": 2341, Louisiana: 309, "Louisiana Tech": 2348, Marshall: 276, Massachusetts: 113, Memphis: 235, "Miami (OH)": 193, "Middle Tennessee": 2393, "Missouri State": 2623, Monmouth: 2405, "Montana State": 147, "Murray State": 93, Nevada: 2440, "New Hampshire": 160, "New Mexico": 167, "New Mexico State": 166, "North Carolina Central": 2428, "North Dakota State": 2449, "Northern Arizona": 2464, "Northern Illinois": 2459, "Northern Iowa": 2460, Ohio: 195, "Old Dominion": 295, "Prairie View A&M": 2504, Princeton: 163, "Sacramento State": 16, "Sam Houston": 2534, "San Diego State": 21, "San Jos\u00e9 State": 23, "South Alabama": 6, "South Carolina State": 2569, "South Dakota State": 2571, "South Florida": 58, "Southern Miss": 2572, Temple: 218, "Texas State": 326, Toledo: 2649, Troy: 2653, Tulane: 2655, Tulsa: 202, UAB: 5, "UC Davis": 302, UConn: 41, "UL Monroe": 2433, UNLV: 2439, "UT Martin": 2630, UTEP: 2638, "Utah State": 328, "West Georgia": 2698, "Western Kentucky": 98, "Western Michigan": 2711, Wofford: 2747, Wyoming: 2751,
};

export const collegeLogo = (college: string): string | undefined => {
  if (!USE_REAL_LOGOS) return undefined;
  const id = ESPN_ID[college.split(',')[0].trim()];
  return id ? `https://a.espncdn.com/i/teamlogos/ncaa/500/${id}.png` : undefined;
};

// High school logos: each school's logo file from its Wikipedia article (Dec 2026), by Gridline school id.
// Schools not listed keep their generated crest.
const HS_LOGO: Record<string, string> = {
  'al': 'https://thumb.wikimedia.org/wikipedia/en/thumb/4/46/Allen_High_School_logo.svg/330px-Allen_High_School_logo.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'almeta-crawford-tx': 'https://upload.wikimedia.org/wikipedia/en/b/bd/Almeta_Crawford_HS_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'american-heritage-fl': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/American_Heritage_Schools_logo.png/330px-American_Heritage_Schools_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'archbishop-moeller-oh': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/M-Shield_Blue_Bkg.jpg/330px-M-Shield_Blue_Bkg.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'archbishop-rummel-la': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Archbishop_Rummel_R.png/330px-Archbishop_Rummel_R.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'armwood-fl': 'https://upload.wikimedia.org/wikipedia/en/7/7b/ArmwoodLogo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'auburn-al': 'https://upload.wikimedia.org/wikipedia/en/2/29/Auburn_high_crest.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'basha-az': 'https://upload.wikimedia.org/wikipedia/en/2/25/BHS_Bears.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'bishop-mcguinness-ok': 'https://upload.wikimedia.org/wikipedia/en/d/db/BMCHS_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'bishop-watterson-oh': 'https://upload.wikimedia.org/wikipedia/en/2/23/Logo_of_Bishop_Watterson_High_School.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'blessed-trinity-ga': 'https://upload.wikimedia.org/wikipedia/en/9/92/BlessedTrinityHScrest.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'brookwood-ga': 'https://upload.wikimedia.org/wikipedia/en/4/4b/BrookwoodHScrest.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'brownsburg-in': 'https://upload.wikimedia.org/wikipedia/commons/c/c9/BHS-Bulldogs-Letter.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'carlsbad-ca': 'https://upload.wikimedia.org/wikipedia/en/8/8e/Carlsbad_High_School_%28California%29_logo.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'cathedral-catholic-ca': 'https://upload.wikimedia.org/wikipedia/en/0/00/Cathedral_Catholic_High_School_Logo.jpeg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'catholic-la': 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/24/CHS_Logo_Baton_Rouge%2C_LA.png/330px-CHS_Logo_Baton_Rouge%2C_LA.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'central-catholic-pa': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/School_Seal.png/330px-School_Seal.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'chandler-az': 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/f8/Chandler_High_School_Formal_Logo.svg/330px-Chandler_High_School_Formal_Logo.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'chaparral-az': 'https://thumb.wikimedia.org/wikipedia/en/thumb/f/ff/Chaparral_High_School_%28Arizona%29_Logo.png/330px-Chaparral_High_School_%28Arizona%29_Logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'coffee-ga': 'https://upload.wikimedia.org/wikipedia/en/6/69/CoffeeHSGAlogo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'columbus-tx': 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/23/Columbus_High_School_%28Columbus%2C_Texas%29_logo.png/330px-Columbus_High_School_%28Columbus%2C_Texas%29_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'creekside-ga': 'https://upload.wikimedia.org/wikipedia/en/4/4f/CreeksideHSGAlogo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'denton-ryan-tx': 'https://upload.wikimedia.org/wikipedia/en/2/2f/Billy_Ryan_High_School_Raider_Mascot.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'desert-edge-az': 'https://thumb.wikimedia.org/wikipedia/en/thumb/8/87/Desert_Edge_High_School_logo.svg/330px-Desert_Edge_High_School_logo.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'desert-mountain-az': 'https://thumb.wikimedia.org/wikipedia/en/thumb/1/17/Desert_Mountain_High_School_Logo.png/330px-Desert_Mountain_High_School_Logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'dutch-fork-sc': 'https://upload.wikimedia.org/wikipedia/en/d/d5/Dutch_Fork_High_School_%28logo%29.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'dutchtown-la': 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/da/Dutchtown_High_School_%28Louisiana%29_logo.png/330px-Dutchtown_High_School_%28Louisiana%29_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'frisco-lone-star-tx': 'https://thumb.wikimedia.org/wikipedia/en/thumb/d/d5/Lone_Star_High_School_%28Frisco%2C_Texas%29_logo.svg/330px-Lone_Star_High_School_%28Frisco%2C_Texas%29_logo.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'gainesville-ga': 'https://upload.wikimedia.org/wikipedia/en/4/42/GainesvilleHSGAcrest.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'germantown-ms': 'https://upload.wikimedia.org/wikipedia/en/c/c9/Germantown_High_School_%28Mississippi%29_Logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'grayson-ga': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Grayson_High_School_coat_of_arms.jpg/330px-Grayson_High_School_coat_of_arms.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'highland-az': 'https://upload.wikimedia.org/wikipedia/en/b/bc/HHS_Hawks.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'higley-az': 'https://upload.wikimedia.org/wikipedia/en/d/d0/HHS_Knights.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'horizon-az': 'https://upload.wikimedia.org/wikipedia/en/0/0a/Horizon_High_School_%28Scottsdale%2C_Arizona%29_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'img-academy-fl': 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/e2/IMG_Academy_Logo.svg/330px-IMG_Academy_Logo.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'jackson-prep-ms': 'https://upload.wikimedia.org/wikipedia/en/9/9b/JPprepcrest.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'kt': 'https://upload.wikimedia.org/wikipedia/en/e/e7/Katy_High_School_Logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'lowndes-ga': 'https://upload.wikimedia.org/wikipedia/commons/c/cd/Lowndescoatofarms.JPG?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'mandarin-fl': 'https://upload.wikimedia.org/wikipedia/en/9/93/Mandarin_High_School_Logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'marist-ga': 'https://upload.wikimedia.org/wikipedia/en/f/f2/MaristSchoolGAcrest.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'mceachern-ga': 'https://upload.wikimedia.org/wikipedia/en/e/e3/McEachernHSseal.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'md': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Materdeilogo.png/330px-Materdeilogo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'mesa-az': 'https://thumb.wikimedia.org/wikipedia/en/thumb/e/ec/Mesa_high_school_seal.svg/330px-Mesa_high_school_seal.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'milton-ga': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Milton_High_School_%28Georgia%29_logo.svg/330px-Milton_High_School_%28Georgia%29_logo.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'mission-viejo-ca': 'https://upload.wikimedia.org/wikipedia/en/f/fe/Mission_Viejo_High_School_Seal.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'mountain-view-az': 'https://upload.wikimedia.org/wikipedia/en/f/f2/MVHS_Toros.gif?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'north-gwinnett-ga': 'https://upload.wikimedia.org/wikipedia/en/3/34/North_Gwinnett_High_School_%28logo%29.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'notre-dame-la': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/NDHS_Crest_Circle.png/330px-NDHS_Crest_Circle.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'orange-lutheran-ca': 'https://upload.wikimedia.org/wikipedia/en/5/59/Lutheran_Highschool_of_Orange_Logo.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'palos-verdes-ca': 'https://upload.wikimedia.org/wikipedia/en/d/db/Sea_king_blk.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'perry-az': 'https://upload.wikimedia.org/wikipedia/en/b/b3/PHS_Puma.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'pinnacle-az': 'https://upload.wikimedia.org/wikipedia/en/d/dc/Pinnacle_High_School_logo.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'princeton-oh': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/VikingHead2026.jpg/330px-VikingHead2026.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'raines-fl': 'https://thumb.wikimedia.org/wikipedia/en/thumb/3/3b/William_M._Raines_High_School_logo.jpeg/330px-William_M._Raines_High_School_logo.jpeg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'red-mountain-az': 'https://upload.wikimedia.org/wikipedia/en/6/64/RMHS_Mountain_Lions.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'roswell-ga': 'https://upload.wikimedia.org/wikipedia/en/e/ec/RHSCrest.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'sallisaw-ok': 'https://upload.wikimedia.org/wikipedia/en/6/6c/Sallisaw_High_School_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'san-clemente-ca': 'https://upload.wikimedia.org/wikipedia/en/7/71/Schs-logo.gif?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'san-juan-hills-ca': 'https://upload.wikimedia.org/wikipedia/en/c/cd/San_Juan_Hills_High_School_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'santa-margarita-ca': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/SMlogo.png/330px-SMlogo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'scottsboro-al': 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Scottsboro_High_School_Logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'servite-ca': 'https://upload.wikimedia.org/wikipedia/en/e/e8/Servite_High_School_Anaheim_CA_logo.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'smithson-valley-tx': 'https://upload.wikimedia.org/wikipedia/commons/4/47/SV_Logo.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'spain-park-al': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Sphslogomain.png/330px-Sphslogomain.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'st-john-bosco-ca': 'https://upload.wikimedia.org/wikipedia/en/4/4f/SJB_Official_Seal.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'st-xavier-oh': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Seal_of_St._Xavier_High_School_%28Cincinnati%29.svg/330px-Seal_of_St._Xavier_High_School_%28Cincinnati%29.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'sta': 'https://upload.wikimedia.org/wikipedia/en/1/10/Aquinas_updated_logo%2C_2015.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'the-first-academy-fl': 'https://thumb.wikimedia.org/wikipedia/en/thumb/2/2b/The_First_Academy_logo.png/330px-The_First_Academy_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'trinity-ky': 'https://upload.wikimedia.org/wikipedia/en/9/97/Trinity_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'valdosta-ga': 'https://upload.wikimedia.org/wikipedia/en/c/c0/ValdostaHSGAcrest.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'venice-fl': 'https://thumb.wikimedia.org/wikipedia/en/thumb/0/0f/Venice_FL_High_School_logo.png/330px-Venice_FL_High_School_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'vestavia-hills-al': 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Vestavia_Hills_High_School_logo.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  'west-boca-raton-fl': 'https://thumb.wikimedia.org/wikipedia/en/thumb/b/b6/West_Boca_Raton_Community_High_School_Logo.svg/330px-West_Boca_Raton_Community_High_School_Logo.svg.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  'williams-field-az': 'https://upload.wikimedia.org/wikipedia/en/f/f9/WFHS_Black_Hawks.png?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
};

export const schoolLogo = (schoolId: string): string | undefined => (USE_REAL_LOGOS ? HS_LOGO[schoolId] : undefined);
