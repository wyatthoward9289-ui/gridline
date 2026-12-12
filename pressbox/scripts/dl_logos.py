import json, os, re, sys, time, urllib.request, urllib.error, io
from PIL import Image
UA = {'User-Agent': 'PressboxLookup/1.0 (https://claude.ai/code; AI assistant fetching school logos for a private app)'}
OUT = '/home/user/work/logos'
os.makedirs(OUT + '/hs', exist_ok=True); os.makedirs(OUT + '/college', exist_ok=True)
lm = open('/home/user/gridline/pressbox/src/data/logo-map.ts').read()
hs_part, col_part = lm.split('const COLLEGE: ')[0], lm.split('const COLLEGE: ')[1]
jobs = [('hs', k, u) for k, u in re.findall(r'^  "([^"]+)": \{ uri: "([^"]+)" \}', hs_part, re.M)]
jobs += [('college', k, u) for k, u in re.findall(r'^  "([^"]+)": \{ uri: "([^"]+)" \}', col_part.split('const COLLEGE_COLOR')[0], re.M)]
jobs.sort(key=lambda j: j[0] != 'college')
def thumb(u):
    m = re.match(r'https://upload\.wikimedia\.org/wikipedia/(commons|en)/([0-9a-f])/([0-9a-f]{2})/([^/?]+)$', u)
    if not m or u.lower().endswith('.svg'): return u
    return f'https://upload.wikimedia.org/wikipedia/{m[1]}/thumb/{m[2]}/{m[3]}/{m[4]}/330px-{m[4]}'
print('jobs', len(jobs), flush=True)
def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
done = json.load(open(OUT + '/done.json')) if os.path.exists(OUT + '/done.json') else {}
for kind, key, url in jobs:
    url = url.replace('://thumb.wikimedia.org/', '://upload.wikimedia.org/').split('?utm_')[0]
    if '/thumb/' not in url and not url.lower().endswith('.svg'): url = thumb(url)
    k = f'{kind}:{key}'
    if k in done: continue
    for i in range(8):
        try:
            time.sleep(2.5)
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r: data = r.read()
            im = Image.open(io.BytesIO(data)).convert('RGBA')
            fn = slug(key) + '.png'
            im.save(f'{OUT}/{kind}/raw-{fn}')
            done[k] = fn; print('ok', k, im.size, flush=True); break
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get('Retry-After') or 0) or 20 * (i + 1)
            print('http', e.code, k, 'wait', wait, flush=True); time.sleep(min(wait, 120))
            if e.code in (403, 404): break
        except Exception as e:
            print('err', k, e, flush=True); time.sleep(3)
            if 'Tunnel' in str(e): break
    json.dump(done, open(OUT + '/done.json', 'w'))
print('finished', len(done), flush=True)
