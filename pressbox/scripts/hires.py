import json, re, time, urllib.request, io
from PIL import Image
UA = {'User-Agent': 'PressboxLookup/1.0 (https://claude.ai/code; AI assistant fetching school logos for a private app)'}
o = json.load(open('/home/user/work/old.json'))
n = 0
for s in o['schools']:
    u = s.get('logo') or ''
    if 'txhslogoproject' not in u: continue
    big = re.sub(r'-\d+x\d+(\.\w+)$', r'\1', u)
    for url in (big, u):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
            im = Image.open(io.BytesIO(data)).convert('RGBA')
            im.save(f"/home/user/work/logos/hs/raw-{s['id']}.png"); n += 1
            print('ok', s['id'], im.size, flush=True); break
        except Exception as e:
            print('fail', url, e, flush=True)
    time.sleep(0.5)
print('done', n)
