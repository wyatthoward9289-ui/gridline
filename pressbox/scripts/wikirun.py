import sys, json, re
sys.path.insert(0, '/home/user/scripts')
from wikibatch import *
d = json.load(open('/home/user/work/old.json'))
schools = d['schools']
# ---- colleges first
ALIAS = eval(re.search(r"ALIAS = (\{.*?\})\n", open('/home/user/scripts/collegelogo.py').read(), re.S).group(1))
cols = [c['name'] for c in d['colleges']]
cand = {c: [ALIAS.get(c, c) + ' football'] + ([c + ' football'] if c not in ALIAS else []) for c in cols}
res = resolve(sorted({t for v in cand.values() for t in v}))
cpage = {}
for c in cols:
    for t in cand[c]:
        if res.get(t): cpage[c] = res[t]; break
log('college pages', len(cpage), 'of', len(cols))
txt = contents(sorted(set(cpage.values())))
cfile = {}
for c, p in cpage.items():
    t = txt.get(p, '')
    f = grab(t, 'logo') or grab(t, 'image')
    if f: cfile[c] = f
urls = fileurls(sorted(set(cfile.values())))
college = {c: {'page': cpage.get(c), 'file': cfile.get(c), 'url': urls.get(cfile.get(c))} for c in cols}
json.dump(college, open('/home/user/work/college-logos.json', 'w'), indent=0)
log('college logos', sum(1 for v in college.values() if v['url']))
# ---- schools
def cands(s):
    n, c, stn = s['name'], s['city'], ST.get(s['state'], s['state'])
    out = []
    has = re.search(r'\b(Academy|School|Prep|College|Institute|Catholic|Christian|Lutheran|Jesuit)\b', n)
    for base in ([n] if has else []) + [n + ' High School']:
        out += [f'{base} ({c}, {stn})', f'{base} ({stn})', f'{base} ({c})', base]
    if not has: out += [f'{c} {n} High School', f'{n} Senior High School ({stn})', f'{n} High School ({c}, {s["state"]})']
    if n.startswith('St. '): out += [x.replace('St. ', 'Saint ') for x in out]
    return out
allc = {s['id']: cands(s) for s in schools}
res = resolve(sorted({t for v in allc.values() for t in v}))
log('resolved titles', sum(1 for v in res.values() if v))
pages = {}
for s in schools:
    pages[s['id']] = [res[t] for t in allc[s['id']] if res.get(t)]
need = sorted({p for v in pages.values() for p in v})
log('candidate pages', len(need))
txt = contents(need)
info = {}
def okpage(s, p, t):
    head = t[:9000]
    stn = ST.get(s['state'], s['state'])
    if 'may refer to' in t[:600] or '{{disambig' in t.lower()[:3000] or '{{set index' in t.lower()[:3000]: return False
    if stn not in head and s['city'] not in head: return False
    if not re.search(r'\{\{\s*Infobox (school|high school|secondary school|private school|US school)', t[:6000], re.I): return False
    return True
for s in schools:
    for p in pages[s['id']]:
        t = txt.get(p)
        if t and okpage(s, p, t):
            head = t[:9000]
            f = None
            for k in FIELDS:
                f = grab(head, k)
                if f: break
            am = re.search(r'==\s*Notable (?:alumni|people|former students)\s*==([\s\S]*?)(\n==[^=]|$)', t, re.I)
            info[s['id']] = {'page': p, 'file': f, 'founded': fld(head, 'established', 'founded', 'opened'), 'enrollment': fld(head, 'enrollment', 'students'),
              'nickname': fld(head, 'nickname', 'team_name', 'mascot'), 'colors': fld(head, 'colors', 'colours', 'color'), 'conference': fld(head, 'athletics_conference', 'conference', 'athletics'),
              'stadium': fld(head, 'stadium', 'football_stadium'), 'district': fld(head, 'district', 'school_district'), 'alumni': am.group(1)[:15000] if am else None}
            break
log('school pages matched', len(info), 'of', len(schools))
ex = extracts(sorted({v['page'] for v in info.values()}))
for v in info.values(): v['extract'] = ex.get(v['page'])
urls = fileurls(sorted({v['file'] for v in info.values() if v['file']}))
for v in info.values(): v['url'] = urls.get(v['file']) if v['file'] else None
json.dump(info, open('/home/user/work/school-wiki.json', 'w'), indent=0)
log('school logos', sum(1 for v in info.values() if v.get('url')))
# ---- unmatched: search fallback
miss = [s for s in schools if s['id'] not in info]
json.dump([s['id'] for s in miss], open('/home/user/work/missing.json', 'w'))
log('done; missing', len(miss))
