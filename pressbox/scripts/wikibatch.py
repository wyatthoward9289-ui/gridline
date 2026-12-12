import json, re, sys, time, urllib.parse, urllib.request, urllib.error
UA = {'User-Agent': 'PressboxLookup/1.0 (https://claude.ai/code; AI assistant fetching school logos for a private app)'}
ST = {'AL':'Alabama','AK':'Alaska','AZ':'Arizona','AR':'Arkansas','CA':'California','CO':'Colorado','CT':'Connecticut','DE':'Delaware','DC':'Washington, D.C.','FL':'Florida','GA':'Georgia','HI':'Hawaii','ID':'Idaho','IL':'Illinois','IN':'Indiana','IA':'Iowa','KS':'Kansas','KY':'Kentucky','LA':'Louisiana','ME':'Maine','MD':'Maryland','MA':'Massachusetts','MI':'Michigan','MN':'Minnesota','MS':'Mississippi','MO':'Missouri','MT':'Montana','NE':'Nebraska','NV':'Nevada','NH':'New Hampshire','NJ':'New Jersey','NM':'New Mexico','NY':'New York','NC':'North Carolina','ND':'North Dakota','OH':'Ohio','OK':'Oklahoma','OR':'Oregon','PA':'Pennsylvania','RI':'Rhode Island','SC':'South Carolina','SD':'South Dakota','TN':'Tennessee','TX':'Texas','UT':'Utah','VT':'Vermont','VA':'Virginia','WA':'Washington','WV':'West Virginia','WI':'Wisconsin','WY':'Wyoming'}
def log(*a): print(*a, flush=True)
def get(params, post=False):
    params = {**params, 'format': 'json', 'formatversion': 2, 'maxlag': 5}
    for i in range(10):
        try:
            time.sleep(1.1)
            if post:
                req = urllib.request.Request('https://en.wikipedia.org/w/api.php', data=urllib.parse.urlencode(params).encode(), headers=UA)
            else:
                req = urllib.request.Request('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(params), headers=UA)
            with urllib.request.urlopen(req, timeout=40) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get('Retry-After') or 0) or 10 * (i + 1)
            log('http', e.code, 'wait', wait); time.sleep(min(wait, 90))
        except Exception as e:
            log('err', e); time.sleep(5)
    return {}
def chunks(l, n):
    for i in range(0, len(l), n): yield l[i:i + n]
def resolve(titles):
    """title -> final page title (or None)"""
    out = {}
    for ch in chunks(titles, 50):
        r = get({'action': 'query', 'titles': '|'.join(ch), 'redirects': 1}, post=True)
        q = r.get('query', {})
        norm = {x['from']: x['to'] for x in q.get('normalized', [])}
        red = {x['from']: x['to'] for x in q.get('redirects', [])}
        exist = {p['title'] for p in q.get('pages', []) if not p.get('missing') and not p.get('invalid')}
        for t in ch:
            f = norm.get(t, t); f = red.get(f, f)
            out[t] = f if f in exist else None
    return out
def contents(titles):
    out = {}
    for ch in chunks(titles, 20):
        r = get({'action': 'query', 'titles': '|'.join(ch), 'prop': 'revisions', 'rvprop': 'content', 'rvslots': 'main'}, post=True)
        for p in r.get('query', {}).get('pages', []):
            if 'revisions' in p: out[p['title']] = p['revisions'][0]['slots']['main']['content']
    return out
def extracts(titles):
    out = {}
    for ch in chunks(titles, 20):
        r = get({'action': 'query', 'titles': '|'.join(ch), 'prop': 'extracts', 'exintro': 1, 'explaintext': 1, 'exsentences': 3, 'exlimit': 20}, post=True)
        for p in r.get('query', {}).get('pages', []):
            if p.get('extract'): out[p['title']] = p['extract']
    return out
def fileurls(files):
    out = {}
    for ch in chunks(files, 50):
        r = get({'action': 'query', 'titles': '|'.join('File:' + f for f in ch), 'prop': 'imageinfo', 'iiprop': 'url|size', 'iiurlwidth': 400}, post=True)
        q = r.get('query', {})
        norm = {x['to']: x['from'] for x in q.get('normalized', [])}
        for p in q.get('pages', []):
            if 'imageinfo' in p:
                ii = p['imageinfo'][0]
                key = norm.get(p['title'], p['title'])[5:]
                out[key] = ii.get('thumburl') or ii['url']
    return out
FIELDS = ['logo', 'seal', 'image', 'image_name', 'emblem', 'crest', 'athletics_logo']
IMG = r'\.(?:png|svg|jpg|jpeg|gif|webp)'
def grab(txt, f):
    m = re.search(r'\|\s*' + f + r'\s*=\s*(?:\[\[)?(?:File:|Image:)?\s*([^|\]\n{}=]+' + IMG + ')', txt, re.I)
    return m.group(1).strip() if m else None
def fld(head, *names):
    for n in names:
        m = re.search(r'\|\s*' + n + r'\s*=\s*([^\n]*)', head, re.I)
        if m and m.group(1).strip(): return m.group(1).strip()
    return None
