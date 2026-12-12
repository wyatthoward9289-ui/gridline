"""Trim, de-background and square the downloaded logos, copy them into the app, write local-logos.json."""
import json, os, re
from collections import deque
from PIL import Image
import numpy as np

W = '/home/user/work'
SRC = f'{W}/logos'
DST = '/home/user/gridline/pressbox/assets/logos'
MAP = '/home/user/gridline/pressbox/src/data/logo-map.ts'


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def clear_bg(im):
    a = np.array(im.convert('RGBA'))
    if (a[..., 3] < 250).mean() > 0.02:
        return Image.fromarray(a)  # already has transparency
    h, w = a.shape[:2]
    rgb = a[..., :3].astype(int)
    corners = [rgb[0, 0], rgb[0, w - 1], rgb[h - 1, 0], rgb[h - 1, w - 1]]
    bg = np.median(np.array(corners), 0)
    if bg.min() < 215:  # background is not white-ish: keep the image as a tile
        return Image.fromarray(a)
    near = (np.abs(rgb - bg).sum(-1) < 60)
    seen = np.zeros((h, w), bool)
    q = deque()
    for y in range(h):
        for x in (0, w - 1):
            if near[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if near[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and near[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    a[seen, 3] = 0
    return Image.fromarray(a)


def square(im, size=512):
    bb = im.getbbox()
    if bb: im = im.crop(bb)
    w, h = im.size
    side = int(max(w, h) * 1.02)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - w) // 2, (side - h) // 2), im)
    return canvas.resize((size, size), Image.LANCZOS)


def main_color(im):
    a = np.array(im.convert('RGBA')).reshape(-1, 4)
    a = a[a[:, 3] > 200][:, :3].astype(int)
    if not len(a): return None
    mx, mn = a.max(1), a.min(1)
    sat = (mx - mn) > 60
    a = a[sat & (mx > 40)]
    if len(a) < 50: return None
    q = (a // 24) * 24 + 12
    keys, counts = np.unique(q, axis=0, return_counts=True)
    c = keys[counts.argmax()]
    return '#%02x%02x%02x' % tuple(int(v) for v in c)


src = open(MAP).read()
college_names = re.findall(r'^\s+"([^"]+)": (?:\{ uri|require)', src.split('const COLLEGE')[1], re.M) if 'const COLLEGE' in src else []
by_slug = {slug(n): n for n in college_names}
old = json.load(open(f'{W}/local-logos.json')) if os.path.exists(f'{W}/local-logos.json') else {'hs': {}, 'college': {}, 'colors': {}}
out = {'hs': dict(old.get('hs', {})), 'college': dict(old.get('college', {})), 'colors': dict(old.get('colors', {}))}
for kind in ('hs', 'college'):
    os.makedirs(f'{DST}/{kind}', exist_ok=True)
    for f in sorted(os.listdir(f'{SRC}/{kind}')):
        if not f.startswith('raw-'): continue
        key = f[4:-4]
        if key in ('carrollton-ga',): continue
        try:
            im = square(clear_bg(Image.open(f'{SRC}/{kind}/{f}')))
        except Exception as e:
            print('bad', f, e); continue
        name = f'{key}.png'
        im.save(f'{DST}/{kind}/{name}', optimize=True)
        if kind == 'hs':
            out['hs'][key] = name
        else:
            cname = by_slug.get(key)
            if not cname: print('no college for', key); continue
            out['college'][cname] = name
            c = main_color(im)
            if c: out['colors'][cname] = c
json.dump(out, open(f'{W}/local-logos.json', 'w'), indent=0)
print('hs', len(out['hs']), 'college', len(out['college']), 'colors', len(out['colors']))
