"""Build Pressbox's db.json and logo map from the exported Gridline data + Wikipedia lookups."""
import json, os, re, sys, unicodedata

W = '/home/user/work'
APP = '/home/user/gridline/pressbox'
d = json.load(open(f'{W}/old.json'))
wiki = json.load(open(f'{W}/school-wiki.json')) if os.path.exists(f'{W}/school-wiki.json') else {}
cwiki = json.load(open(f'{W}/college-logos.json')) if os.path.exists(f'{W}/college-logos.json') else {}
ACCEPT = set(json.load(open(f'{W}/accepted-files.json'))) if os.path.exists(f'{W}/accepted-files.json') else set()
local = json.load(open(f'{W}/local-logos.json')) if os.path.exists(f'{W}/local-logos.json') else {'hs': {}, 'college': {}, 'colors': {}}

def norm(s):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
    s = s.replace('saint ', 'st ').replace('st. ', 'st ')
    return re.sub(r'[^a-z0-9 ]', '', s).strip()

def clean(v):
    if not v: return None
    v = re.sub(r'<ref[^>]*/>', '', v)
    v = re.sub(r'<ref[^>]*>.*?</ref>', '', v)
    v = re.sub(r'<ref[^>]*>.*$', '', v)
    v = re.sub(r'<!--.*?-->', '', v)
    for _ in range(3): v = re.sub(r'\{\{(?:nowrap|nobr|small|lang\|[a-z]+)\|([^{}]*)\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{(?:start date|start date and age)\|(\d{4})[^}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{(?:color box|colorbox)[^}]*\}\}', '', v, flags=re.I)
    v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    v = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]', r'\1', v)
    v = re.sub(r'<br\s*/?>', ', ', v)
    v = re.sub(r'<[^>]+>', '', v)
    v = re.sub(r"'''?", '', v)
    v = re.sub(r'\s+', ' ', v).strip(' ,;|')
    return v if v and len(v) < 120 else None

FOOT = re.compile(r'\b(NFL|National Football League|football|quarterback|linebacker|wide receiver|running back|cornerback|safety|tight end|offensive (?:lineman|tackle|guard)|defensive (?:end|tackle|back)|kicker|punter|Heisman|Super Bowl|CFL|XFL|USFL|Pro Football Hall)\b', re.I)
def alumni(raw):
    if not raw: return []
    out = []
    for line in raw.split('\n'):
        if not line.startswith('*') or not FOOT.search(line): continue
        m = re.search(r'\[\[([^|\]]+)(?:\|([^\]]+))?\]\]', line)
        if not m: continue
        name = (m.group(2) or m.group(1)).strip()
        name = re.sub(r'\s*\(.*?\)$', '', name)
        rest = clean(line[m.end():]) or ''
        rest = re.sub(r'^[\s,\-–—:]+', '', rest)
        if len(rest) > 90: rest = rest[:88].rsplit(' ', 1)[0] + '…'
        out.append(f'{name}: {rest}' if rest else name)
        if len(out) >= 14: break
    return out

# ---- schools
schools = []
for s in d['schools']:
    w = wiki.get(s['id'], {})
    about = {}
    if w:
        about = {k: clean(w.get(k)) for k in ['founded', 'enrollment', 'district', 'conference', 'stadium', 'nickname']}
        about = {k: v for k, v in about.items() if v}
        if about.get('founded'):
            m = re.search(r'(1[6-9]\d\d|20[0-2]\d)', about['founded']); about['founded'] = m.group(1) if m else None
        if about.get('enrollment'):
            m = re.search(r'\d[\d,]{1,6}', about['enrollment']); about['enrollment'] = m.group(0) if m else None
        about = {k: v for k, v in about.items() if v}
        if w.get('extract'): about['extract'] = w['extract']
        about['wiki'] = 'https://en.wikipedia.org/wiki/' + w['page'].replace(' ', '_')
    schools.append({
        'id': s['id'], 'name': s['name'], 'mascot': s['mascot'], 'city': s['city'], 'state': s['state'], 'kind': s.get('kind'),
        'colors': s['colors'], 'titles': '' if 'No. ' in (s.get('titles') or '') else (s.get('titles') or ''), 'ranks': s.get('ranks') or [], 'gameAlumni': s.get('gameAlumni') or [],
        'collegeAlumni': s.get('collegeAlumni') or [], 'sources': s.get('sources') or [], 'about': about or None, 'nfl': alumni(w.get('alumni')) or None,
    })
by_state = {}
for s in schools: by_state.setdefault(s['state'], []).append(s)

# ---- recruits -> schools
def match_hs(hs, city, st):
    base = norm(re.sub(r'\b(High School|Senior High School|Sr\.? High School|High)\b\s*$', '', hs))
    best, score = None, 0
    for s in by_state.get(st, []):
        n = norm(s['name'])
        sc = 0
        if base == n: sc = 3
        elif base.endswith(' ' + n) and norm(city) == norm(s['city']): sc = 2.5
        elif (n in base or base in n) and norm(city) == norm(s['city']): sc = 2
        elif base.replace(' ', '') == n.replace(' ', ''): sc = 3
        if sc > score: best, score = s, sc
    if score >= 3 and best and norm(city) != norm(best['city']):
        # Same name, different town (e.g. two "Westlake"s): require city agreement unless it's unique in state.
        same = [x for x in by_state.get(st, []) if norm(x['name']) == base]
        if len(same) > 1: return None
    return best['id'] if score >= 2 else None

recruits = []
for i, r in enumerate(d['RECRUITS']):
    rid = re.sub(r'[^a-z0-9]+', '-', norm(r['name'])).strip('-') + f'-{r["st"].lower()}-{i}'
    recruits.append({**r, 'id': rid, 'school': match_hs(r['hs'], r['city'], r['st'])})
print('recruits matched to schools:', sum(1 for r in recruits if r['school']), 'of', len(recruits))

# ---- playoffs: team -> school, plus latest scores
ALIAS = {'fort bend crawford': 'almeta-crawford-tx', 'sa brennan': 'brennan-tx', 'sa northside brennan': 'brennan-tx', 'sa davenport': 'davenport-tx',
         'sheldon ce king': 'c-e-king-tx', 'austin westlake': 'wl', 'cypress bridgeland': 'bridgeland-tx', 'katy': 'kt', 'allen': 'al', 'southlake carroll': 'sc'}
tx = by_state.get('TX', [])
def team_school(name):
    n = norm(name)
    if n.startswith('winner'): return None
    if n in ALIAS: return ALIAS[n]
    for s in tx:
        sn = norm(s['name'])
        if n == sn or n.endswith(' ' + sn): return s['id']
    return None
SCORES = {  # Friday Dec 11 semifinals (High School Football America final scores page)
    'tx-6a-d2-sf1': (6, 32), 'tx-5a-d2-sf1': (32, 49), 'tx-5a-d2-sf2': (40, 34), 'tx-4a-d1-sf1': (13, 49), 'tx-4a-d2-sf1': (38, 10),
    'tx-3a-d2-sf1': (49, 14),
}
SCORES.update(json.load(open(f'{W}/scores-extra.json')) if os.path.exists(f'{W}/scores-extra.json') else {})
brackets = d['TX_BRACKETS']
games = {g['id']: g for b in brackets for r in b['rounds'] for g in r['games']}
for gid, (sa, sb) in SCORES.items():
    g = games.get(gid)
    if g: g.update({'sa': sa, 'sb': sb, 'status': 'final'})
# Advance winners into finals
for b in brackets:
    rounds = b['rounds']
    for ri in range(len(rounds) - 1):
        nxt = rounds[ri + 1]['games']
        for gi, g in enumerate(rounds[ri]['games']):
            if g.get('status') != 'final': continue
            w = g['a'] if g['sa'] > g['sb'] else g['b']
            target = nxt[gi // 2] if gi // 2 < len(nxt) else None
            if not target: continue
            slot = 'a' if gi % 2 == 0 else 'b'
            cur = target[slot]
            if cur['name'].startswith('Winner:') or norm(cur['name']) == norm(w['name']):
                rec = w.get('record')
                target[slot] = {'name': w['name'], **({'record': rec} if rec else {})}
for b in brackets:
    for r in b['rounds']:
        for g in r['games']:
            for k in ('a', 'b'):
                sid = team_school(g[k]['name'])
                if sid: g[k]['schoolId'] = sid
for x in d['SIX_MAN_FINALS']:
    for k in ('a', 'b'):
        sid = team_school(x['game'][k]['name'])
        if sid: x['game'][k]['schoolId'] = sid

ri = d['RI']
db = {
    'updated': 'Dec 12, 2026',
    'sources': d['RANK_SOURCES'], 'schools': schools, 'recruits': recruits, 'recruitsSource': d['RECRUITS_SOURCE'],
    'brackets': brackets, 'sixMan': d['SIX_MAN_FINALS'], 'playoffSources': d['PLAYOFF_SOURCES'],
    'finalsInfo': d['FINALS_INFO'], 'rivalries': d['RIVALRIES'], 'venues': d['VENUES'], 'periods': ri['NCAA_PERIODS'], 'periodInfo': ri['PERIOD_INFO'],
    'keyDates': ri['KEY_DATES'], 'camps': ri['CAMPS'], 'allStar': ri['ALL_STAR'],
    'classRankings': [{'rank': i + 1, 'school': c} for i, c in enumerate(ri['CLASS_RANKINGS'])], 'classSource': ri['CLASS_RANKINGS_SOURCE'],
    'calendarUrl': ri['NCAA_CALENDAR_URL'],
}
json.dump(db, open(f'{APP}/src/data/db.json', 'w'), separators=(',', ':'), ensure_ascii=False)

# ---- logo map: bundled files when downloaded, else remote URLs
old_logo = {s['id']: s['logo'] for s in d['schools'] if s.get('logo')}
lines = ['// Generated by scripts/build_db.py. School and college logos: bundled files first, then remote images.', "import type { ImageSource } from 'expo-image';", '']
hs_local = local.get('hs', {})
lines.append('const HS: Record<string, ImageSource> = {')
n_hs = 0
for s in schools:
    sid = s['id']
    if sid in hs_local:
        lines.append(f"  {json.dumps(sid)}: require('../../assets/logos/hs/{hs_local[sid]}'),"); n_hs += 1
    else:
        wv = wiki.get(sid, {})
        wurl = wv.get('url') if wv.get('file') in ACCEPT else None
        url = old_logo.get(sid) if 'txhslogoproject' in (old_logo.get(sid) or '') else (wurl or old_logo.get(sid))
        if url: lines.append(f"  {json.dumps(sid)}: {{ uri: {json.dumps(url)} }},"); n_hs += 1
lines.append('};')
col_local = local.get('college', {})
names = sorted({r['college'] for r in recruits if r['college']} | set(cwiki.keys()))
old_c = {c['name']: c['logo'] for c in d['colleges'] if c.get('logo')}
lines.append('const COLLEGE: Record<string, ImageSource> = {')
n_c = 0
for c in names:
    if c in col_local:
        lines.append(f"  {json.dumps(c)}: require('../../assets/logos/college/{col_local[c]}'),"); n_c += 1
    else:
        url = (cwiki.get(c) or {}).get('url') or old_c.get(c)
        if url: lines.append(f"  {json.dumps(c)}: {{ uri: {json.dumps(url)} }},"); n_c += 1
lines.append('};')
CUR = {'Texas': '#BF5700', 'Texas A&M': '#500000', 'Texas Tech': '#CC0000', 'Baylor': '#154734', 'TCU': '#4D1979', 'SMU': '#0033A0', 'Houston': '#C8102E', 'Oklahoma': '#841617', 'Oklahoma State': '#FF7300', 'LSU': '#461D7C', 'Alabama': '#9E1B32', 'Georgia': '#BA0C2F', 'Florida': '#0021A5', 'Florida State': '#782F40', 'Miami': '#F47321', 'Ohio State': '#BB0000', 'Michigan': '#00274C', 'Notre Dame': '#0C2340', 'USC': '#990000', 'Oregon': '#154733', 'Clemson': '#F56600', 'Tennessee': '#FF8200', 'Auburn': '#0C2340', 'Ole Miss': '#CE1126', 'Mississippi State': '#660000', 'Arkansas': '#9D2235', 'Missouri': '#F1B82D', 'Kentucky': '#0033A0', 'South Carolina': '#73000A', 'Vanderbilt': '#866D4B', 'Penn State': '#041E42', 'Wisconsin': '#C5050C', 'Iowa': '#FFCD00', 'Nebraska': '#E41C38', 'Colorado': '#CFB87C', 'Utah': '#CC0000', 'Arizona State': '#8C1D40', 'Arizona': '#CC0033', 'UCLA': '#2D68C4', 'Washington': '#4B2E83', 'Stanford': '#8C1515', 'California': '#003262', 'Wake Forest': '#9E7E38', 'North Carolina': '#7BAFD4', 'NC State': '#CC0000', 'Duke': '#003087', 'Virginia Tech': '#630031', 'Louisville': '#AD0000', 'Kansas': '#0051BA', 'Kansas State': '#512888', 'Iowa State': '#C8102E', 'West Virginia': '#002855', 'Cincinnati': '#E00122', 'UCF': '#BA9B37', 'BYU': '#002E5D', 'Indiana': '#990000', 'Purdue': '#CEB888', 'Minnesota': '#7A0019', 'Illinois': '#E84A27', 'Northwestern': '#4E2A84', 'Maryland': '#E03A3E', 'Rutgers': '#CC0033', 'Michigan State': '#18453B', 'Boise State': '#0033A0', 'Pittsburgh': '#003594', 'Syracuse': '#F76900', 'Boston College': '#98002E', 'Georgia Tech': '#B3A369', 'Virginia': '#232D4B', 'UTSA': '#0C2340', 'North Texas': '#00853E', 'Rice': '#00205B', 'Tulane': '#006747'}
lines.append('const COLLEGE_COLOR: Record<string, string> = ' + json.dumps({**local.get('colors', {}), **CUR}) + ';')
lines.append('export const schoolLogoSrc = (id: string): ImageSource | undefined => HS[id];')
lines.append("export const collegeLogoSrc = (name: string): ImageSource | undefined => COLLEGE[name.split(',')[0].trim()];")
lines.append("export const collegeColor = (name: string): string | undefined => COLLEGE_COLOR[name];")
lines.append('export const COLLEGE_NAMES = Object.keys(COLLEGE).sort();')
open(f'{APP}/src/data/logo-map.ts', 'w').write('\n'.join(lines) + '\n')
print('hs logos', n_hs, 'of', len(schools), '| college logos', n_c, 'of', len(names), '| local hs', len(hs_local), 'local college', len(col_local))
print('wiki about', sum(1 for s in schools if s['about']), 'nfl lists', sum(1 for s in schools if s['nfl']))
