import json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
ST = {'AL':'Alabama','AK':'Alaska','AZ':'Arizona','AR':'Arkansas','CA':'California','CO':'Colorado','CT':'Connecticut','DE':'Delaware','DC':'Washington, D.C.','FL':'Florida','GA':'Georgia','HI':'Hawaii','ID':'Idaho','IL':'Illinois','IN':'Indiana','IA':'Iowa','KS':'Kansas','KY':'Kentucky','LA':'Louisiana','ME':'Maine','MD':'Maryland','MA':'Massachusetts','MI':'Michigan','MN':'Minnesota','MS':'Mississippi','MO':'Missouri','MT':'Montana','NE':'Nebraska','NV':'Nevada','NH':'New Hampshire','NJ':'New Jersey','NM':'New Mexico','NY':'New York','NC':'North Carolina','ND':'North Dakota','OH':'Ohio','OK':'Oklahoma','OR':'Oregon','PA':'Pennsylvania','RI':'Rhode Island','SC':'South Carolina','SD':'South Dakota','TN':'Tennessee','TX':'Texas','UT':'Utah','VT':'Vermont','VA':'Virginia','WA':'Washington','WV':'West Virginia','WI':'Wisconsin','WY':'Wyoming'}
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
def norm(s): return re.sub(r'[^a-z0-9 ]', '', s.lower())
def candidates(s):
    st = ST.get(s['state'], s['state'])
    qs = [f"{s['name']} High School {s['city']} {st} football", f"{s['name']} {s['city']} {st} school"]
    seen = []
    for q in qs:
        r = get({'action': 'query', 'list': 'search', 'srsearch': q, 'srlimit': 5})
        for h in r.get('query', {}).get('search', []):
            if h['title'] not in seen: seen.append(h['title'])
    return seen
def good_title(s, t):
    n, tt = norm(s['name']).split(), norm(t)
    if not all(w in tt.split() for w in n if w not in ('the', 'st', 'saint')): return False
    if not re.search(r'school|academy|prep|institute|college|high', tt): return False
    if re.search(r'district|list of|football team|university|middle school|elementary', tt): return False
    return True
FIELDS = ['logo', 'seal', 'image', 'image_name', 'emblem', 'crest', 'athletics_logo']
def infobox_image(title, s):
    r = get({'action': 'query', 'prop': 'revisions|extracts', 'rvprop': 'content', 'rvslots': 'main', 'titles': title, 'redirects': 1, 'exintro': 1, 'explaintext': 1, 'exsentences': 3})
    pages = r.get('query', {}).get('pages', [])
    if not pages or 'revisions' not in pages[0]: return None, None
    txt = pages[0]['revisions'][0]['slots']['main']['content']
    st = ST.get(s['state'], s['state'])
    if st not in txt[:6000] and s['city'] not in txt[:6000]: return None, 'wrong-place'
    head = txt[:9000]
    def fld(*names):
        for n in names:
            m = re.search(r'\|\s*' + n + r'\s*=\s*([^\n]*)', head, re.I)
            if m and m.group(1).strip(): return m.group(1).strip()
        return None
    am = re.search(r'==\s*Notable alumni\s*==([\s\S]*?)(\n==[^=]|$)', txt, re.I)
    INFO[s['id']] = {'page': pages[0]['title'], 'extract': pages[0].get('extract'), 'founded': fld('established', 'founded', 'opened'), 'enrollment': fld('enrollment', 'students'),
      'nickname': fld('nickname', 'team_name', 'mascot'), 'colors': fld('colors', 'colours', 'color'), 'conference': fld('athletics_conference', 'conference', 'athletics'),
      'stadium': fld('stadium', 'football_stadium'), 'district': fld('district', 'school_district'), 'alumni': am.group(1)[:12000] if am else None}
    found = {}
    for f in FIELDS:
        m = re.search(r'\|\s*' + f + r'\s*=\s*(?:\[\[(?:File|Image):)?([^|\]\n{}]+\.(?:png|svg|jpg|jpeg|gif|webp))', txt, re.I)
        if m: found[f] = m.group(1).strip()
    for f in FIELDS:
        if f in found: return found[f], pages[0]['title']
    return None, pages[0]['title']
def file_url(name):
    r = get({'action': 'query', 'titles': 'File:' + name, 'prop': 'imageinfo', 'iiprop': 'url|size|mime', 'iiurlwidth': 400})
    p = r.get('query', {}).get('pages', [])
    if p and 'imageinfo' in p[0]:
        ii = p[0]['imageinfo'][0]; return ii.get('thumburl') or ii['url'], ii.get('width'), ii.get('height')
    return None
def one(s):
    try:
        for t in candidates(s)[:6]:
            if not good_title(s, t): continue
            f, page = infobox_image(t, s)
            if page == 'wrong-place': continue
            if f:
                u = file_url(f)
                if u: return {'id': s['id'], 'page': page, 'file': f, 'url': u[0], 'w': u[1], 'h': u[2]}
            return {'id': s['id'], 'page': page, 'file': None}
    except Exception as e:
        return {'id': s['id'], 'err': str(e)}
    return {'id': s['id'], 'page': None}
INFO = {}
d = json.load(open(sys.argv[1]))
schools = d['schools']
with ThreadPoolExecutor(3) as ex: res = list(ex.map(one, schools))
json.dump(res, open(sys.argv[2], 'w'), indent=0)
json.dump(INFO, open(sys.argv[2].replace('.json', '-info.json'), 'w'))
print(sum(1 for r in res if r.get('url')), sum(1 for r in res if r.get('page')), len(res))
