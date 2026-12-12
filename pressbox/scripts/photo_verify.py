"""Keep a photo for a school's notable alum only if that person's Wikipedia page links to the school's page."""
import json, time, urllib.parse, urllib.request, sys
UA = {'User-Agent': 'PressboxLookup/1.0 (https://claude.ai/code; AI assistant fetching school logos for a private app)'}
API = 'https://en.wikipedia.org/w/api.php'
db = json.load(open('/home/user/gridline/pressbox/src/data/db.json'))
photos = json.load(open('/home/user/work/photos.json'))
ok = {}
for s in db['schools']:
    wiki = (s.get('about') or {}).get('wiki') or next((x['url'] for x in s.get('sources', []) if x['label'] == 'Wikipedia'), None)
    if not wiki: continue
    st = urllib.parse.unquote(wiki.split('/wiki/')[1]).replace('_', ' ')
    names = [l.split(':')[0].strip() for l in (s.get('nfl') or [])] + [a['name'] for a in s['collegeAlumni'] + s['gameAlumni']]
    pages = {n: urllib.parse.unquote(photos[n]['page'].split('/wiki/')[1]).replace('_', ' ') for n in names if n in photos}
    if not pages: continue
    linked = set(); cont = {}
    for _ in range(6):
        params = {'action': 'query', 'list': 'backlinks', 'bltitle': st, 'blredirect': 1, 'bllimit': 'max', 'blnamespace': 0, 'format': 'json', 'redirects': 1, **cont}
        r = {}
        for i in range(4):
            try:
                r = json.load(urllib.request.urlopen(urllib.request.Request(API + '?' + urllib.parse.urlencode(params), headers=UA), timeout=40)); break
            except Exception as e:
                print('err', e, file=sys.stderr); time.sleep(5 * (i + 1))
        for b in r.get('query', {}).get('backlinks', []):
            linked.add(b['title'])
            for rr in b.get('redirlinks', []): linked.add(rr['title'])
        if 'continue' not in r: break
        cont = r['continue']
    for n, t in pages.items():
        if t in linked:
            ok.setdefault(s['id'], {})[n] = photos[n]
    time.sleep(1.2)
json.dump(ok, open('/home/user/work/photos-verified.json', 'w'))
print('schools', len(ok), 'people', sum(len(v) for v in ok.values()))
