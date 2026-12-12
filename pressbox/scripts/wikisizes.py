import sys, json
sys.path.insert(0, '/home/user/scripts')
from wikibatch import *
w = json.load(open('/home/user/work/school-wiki.json'))
files = sorted({v['file'] for v in w.values() if v.get('file')})
out = {}
for ch in chunks(files, 50):
    r = get({'action': 'query', 'titles': '|'.join('File:' + f for f in ch), 'prop': 'imageinfo', 'iiprop': 'size|mime'}, post=True)
    q = r.get('query', {})
    nm = {x['to']: x['from'] for x in q.get('normalized', [])}
    for p in q.get('pages', []):
        if 'imageinfo' in p:
            ii = p['imageinfo'][0]; out[nm.get(p['title'], p['title'])[5:]] = [ii['width'], ii['height'], ii['mime']]
json.dump(out, open('/home/user/work/wiki-sizes.json', 'w'))
log('sizes', len(out), 'of', len(files))
