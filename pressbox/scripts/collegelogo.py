import json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
UA = {'User-Agent': 'PressboxLookup/1.0 (https://claude.ai/code; AI assistant fetching school logos for a private app)'}
def get(params):
    q = 'https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode({**params, 'format': 'json', 'formatversion': 2})
    for i in range(8):
        try:
            time.sleep(0.25)
            with urllib.request.urlopen(urllib.request.Request(q, headers=UA), timeout=30) as r: return json.load(r)
        except Exception as e:
            time.sleep(min(60, 4 * (i + 1)))
    return {}
ALIAS = {'Miami': 'Miami Hurricanes', 'Miami (OH)': 'Miami RedHawks', 'Ohio': 'Ohio Bobcats', 'USC': 'USC Trojans', 'LSU': 'LSU Tigers', 'TCU': 'TCU Horned Frogs', 'SMU': 'SMU Mustangs', 'BYU': 'BYU Cougars', 'UCF': 'UCF Knights', 'UCLA': 'UCLA Bruins', 'UAB': 'UAB Blazers', 'UNLV': 'UNLV Rebels', 'UTSA': 'UTSA Roadrunners', 'App State': 'Appalachian State Mountaineers', 'Ole Miss': 'Ole Miss Rebels', 'NC State': 'NC State Wolfpack', 'Louisiana': "Louisiana Ragin' Cajuns", 'UL Monroe': 'Louisiana–Monroe Warhawks', 'Louisiana-Monroe': 'Louisiana–Monroe Warhawks', 'Florida International': 'FIU Panthers', 'Hawai\'i': "Hawaii Rainbow Warriors", 'UConn': 'UConn Huskies', 'Pittsburgh': 'Pittsburgh Panthers', 'Washington': 'Washington Huskies', 'California': 'California Golden Bears', 'Georgia': 'Georgia Bulldogs', 'Texas': 'Texas Longhorns', 'Florida': 'Florida Gators', 'Indiana': 'Indiana Hoosiers', 'Michigan': 'Michigan Wolverines', 'Virginia': 'Virginia Cavaliers', 'Houston': 'Houston Cougars', 'Memphis': 'Memphis Tigers', 'Delaware': 'Delaware Fightin\' Blue Hens', 'Navy': 'Navy Midshipmen', 'Massachusetts': 'UMass Minutemen', 'Buffalo': 'Buffalo Bulls', 'Akron': 'Akron Zips', 'Toledo': 'Toledo Rockets', 'Charlotte': 'Charlotte 49ers', 'Liberty': 'Liberty Flames', 'Rice': 'Rice Owls', 'Tulsa': 'Tulsa Golden Hurricane', 'Tulane': 'Tulane Green Wave', 'Temple': 'Temple Owls', 'Troy': 'Troy Trojans', 'Marshall': 'Marshall Thundering Herd', 'Monmouth': 'Monmouth Hawks', 'Wofford': 'Wofford Terriers', 'Chattanooga': 'Chattanooga Mocs', 'Nevada': 'Nevada Wolf Pack', 'Wyoming': 'Wyoming Cowboys', 'Cincinnati': 'Cincinnati Bearcats', 'Rutgers': 'Rutgers Scarlet Knights', 'Stanford': 'Stanford Cardinal', 'Syracuse': 'Syracuse Orange', 'Duke': 'Duke Blue Devils', 'Purdue': 'Purdue Boilermakers', 'Minnesota': 'Minnesota Golden Gophers', 'Kansas': 'Kansas Jayhawks', 'Illinois': 'Illinois Fighting Illini', 'Arkansas': 'Arkansas Razorbacks', 'Iowa': 'Iowa Hawkeyes', 'Wisconsin': 'Wisconsin Badgers', 'Utah': 'Utah Utes', 'Arizona': 'Arizona Wildcats', 'Colorado': 'Colorado Buffaloes', 'Maryland': 'Maryland Terrapins', 'Missouri': 'Missouri Tigers', 'Clemson': 'Clemson Tigers', 'Auburn': 'Auburn Tigers', 'Kentucky': 'Kentucky Wildcats', 'Louisville': 'Louisville Cardinals', 'Oklahoma': 'Oklahoma Sooners', 'Vanderbilt': 'Vanderbilt Commodores', 'Nebraska': 'Nebraska Cornhuskers', 'Oregon': 'Oregon Ducks', 'Tennessee': 'Tennessee Volunteers', 'Alabama': 'Alabama Crimson Tide', 'Baylor': 'Baylor Bears', 'Northwestern': 'Northwestern Wildcats', 'Notre Dame': 'Notre Dame Fighting Irish', 'Boston College': 'Boston College Eagles', 'Wake Forest': 'Wake Forest Demon Deacons', 'Clemson': 'Clemson Tigers', 'North Texas': 'North Texas Mean Green', 'Ball State': 'Ball State Cardinals', 'Kent State': 'Kent State Golden Flashes', 'Bowling Green': 'Bowling Green Falcons', 'James Madison': 'James Madison Dukes', 'Old Dominion': 'Old Dominion Monarchs', 'Sacramento State': 'Sacramento State Hornets', 'Northern Arizona': 'Northern Arizona Lumberjacks', 'San José State': 'San Jose State Spartans', 'Fresno State': 'Fresno State Bulldogs', 'Boise State': 'Boise State Broncos', 'New Mexico': 'New Mexico Lobos', 'New Mexico State': 'New Mexico State Aggies', 'Utah State': 'Utah State Aggies', 'Colorado State': 'Colorado State Rams', 'San Diego State': 'San Diego State Aztecs'}
def logo_for(name):
    base = ALIAS.get(name)
    titles = [base + ' football'] if base else []
    r = get({'action': 'query', 'list': 'search', 'srsearch': f'{name} college football team', 'srlimit': 6})
    titles += [h['title'] for h in r.get('query', {}).get('search', []) if h['title'].endswith(' football') and not re.search(r'\d{4}', h['title'])]
    for t in titles:
        rr = get({'action': 'query', 'prop': 'revisions', 'rvprop': 'content', 'rvslots': 'main', 'titles': t, 'redirects': 1})
        p = rr.get('query', {}).get('pages', [])
        if not p or 'revisions' not in p[0]: continue
        txt = p[0]['revisions'][0]['slots']['main']['content']
        m = re.search(r'\|\s*(?:logo|image)\s*=\s*(?:\[\[(?:File|Image):)?([^|\]\n{}]+\.(?:png|svg|jpg|gif))', txt, re.I)
        if not m: continue
        f = m.group(1).strip()
        ii = get({'action': 'query', 'titles': 'File:' + f, 'prop': 'imageinfo', 'iiprop': 'url', 'iiurlwidth': 400}).get('query', {}).get('pages', [])
        if ii and 'imageinfo' in ii[0]:
            return {'name': name, 'page': p[0]['title'], 'file': f, 'url': ii[0]['imageinfo'][0].get('thumburl') or ii[0]['imageinfo'][0]['url']}
    return {'name': name}
names = json.load(open(sys.argv[1]))
with ThreadPoolExecutor(3) as ex: res = list(ex.map(logo_for, names))
json.dump(res, open(sys.argv[2], 'w'), indent=0)
print(sum(1 for r in res if r.get('url')), len(res))
