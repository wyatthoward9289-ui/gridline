"""Find free Wikipedia/Wikimedia lead photos for ADULT football players (alumni, Heisman). Never recruits."""
import json, re, sys, time, urllib.parse, urllib.request
UA = {'User-Agent': 'PressboxLookup/1.0 (https://claude.ai/code; AI assistant fetching school logos for a private app)'}
API = 'https://en.wikipedia.org/w/api.php'

def q(titles):
    data = urllib.parse.urlencode({'action': 'query', 'prop': 'pageimages|description', 'piprop': 'thumbnail', 'pithumbsize': 360,
                                   'titles': '|'.join(titles), 'format': 'json', 'redirects': 1}).encode()
    for i in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(API, data=data, headers=UA), timeout=40))
        except Exception as e:
            print('retry', e, file=sys.stderr); time.sleep(5 * (i + 1))
    return {}

FOOT = re.compile(r'football|quarterback|linebacker|receiver|running back|tight end|lineman|cornerback|safety|defensive|kicker|punter|NFL', re.I)

def lookup(names):
    out = {}
    cands = []
    for n in names:
        cands += [(n, f'{n} (American football)'), (n, n)]
    for k in range(0, len(cands), 50):
        chunk = cands[k:k + 50]
        r = q([t for _, t in chunk])
        qq = r.get('query', {})
        norm = {x['from']: x['to'] for x in qq.get('normalized', [])}
        redir = {x['from']: x['to'] for x in qq.get('redirects', [])}
        pages = {p['title']: p for p in qq.get('pages', {}).values()}
        for n, t in chunk:
            if n in out: continue
            t2 = norm.get(t, t); t2 = redir.get(t2, t2)
            p = pages.get(t2)
            if not p or 'missing' in p: continue
            desc = p.get('description', '')
            if not FOOT.search(desc): continue
            th = p.get('thumbnail', {}).get('source')
            if th: out[n] = {'img': th, 'page': 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(t2.replace(' ', '_')), 'desc': desc}
        time.sleep(1)
    return out

if __name__ == '__main__':
    names = json.load(open(sys.argv[1]))
    res = lookup(names)
    json.dump(res, open(sys.argv[2], 'w'), indent=0)
    print('found', len(res), 'of', len(names))
