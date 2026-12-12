import sys, json, re
sys.path.insert(0, '/home/user/scripts')
from wikibatch import *
import wikibatch
d = json.load(open('/home/user/work/old.json'))
db = json.load(open('/home/user/gridline/pressbox/src/data/db.json'))
lm = open('/home/user/gridline/pressbox/src/data/logo-map.ts').read()
have = set(re.findall(r'^  "([^"]+)": ', lm.split('const COLLEGE')[0], re.M))
miss = [s for s in db['schools'] if s['id'] not in have]
log('missing', len(miss))
def cget(params):
    import urllib.request, urllib.parse, time
    params = {**params, 'format': 'json', 'formatversion': 2}
    for i in range(8):
        try:
            time.sleep(1.1)
            req = urllib.request.Request('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params), headers=UA)
            with urllib.request.urlopen(req, timeout=40) as r: return json.load(r)
        except Exception as e:
            log('err', e); time.sleep(10 * (i + 1))
    return {}
def norm(s): return re.sub(r'[^a-z0-9 ]', ' ', s.lower())
out = {}
for s in miss:
    words = [w for w in norm(s['name']).split() if w not in ('st', 'the', 'of')]
    q = f'{s["name"]} {s["mascot"]} logo' 
    r = cget({'action': 'query', 'list': 'search', 'srnamespace': 6, 'srsearch': q, 'srlimit': 8})
    for h in r.get('query', {}).get('search', []):
        t = h['title'][5:]
        nt = norm(t)
        if all(w in nt.split() for w in words) and re.search(r'logo|seal|crest|emblem|mascot|wordmark|athletic', t, re.I) and not re.search(r'universit|college(?! prep)|district|middle|elementary', t, re.I):
            out[s['id']] = t; log(s['id'], '->', t); break
json.dump(out, open('/home/user/work/commons-hits.json', 'w'), indent=0)
log('commons hits', len(out))
