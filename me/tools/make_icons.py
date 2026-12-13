"""Make the garden's home-screen icon from the favicon: the dandelion seed, white on the deep green.

  python3 me/tools/make_icons.py

Writes me/public/apple-touch-icon.png: 180 x 180, the seed of garden/seed.svg in the garden's white on its deep green
(--white and --deep in garden/garden.html), with the margin of aphes.ist's own icon. A phone's browser fills its tiles
and the home screen with this icon; without it, it falls back to the favicon and draws it as if it were light (the deep
green), so the seed went dark on a dark tile. The ground is opaque so that the seed reads on a light tile as well.

The seed's path is polygons (M, L, h, v, Z), filled with the nonzero rule at 8x and brought down, as the browser fills it.
"""
import os, re
import numpy as np
from PIL import Image

ME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GARDEN = os.path.join(ME, 'garden')
OUT = os.path.join(ME, 'public')


def token(name):
    """a colour from the garden's :root"""
    src = open(os.path.join(GARDEN, 'garden.html'), encoding='utf-8').read()
    return re.search(r'--%s:\s*(#[0-9a-fA-F]{6})' % name, src).group(1)


def seed_polygons():
    svg = open(os.path.join(GARDEN, 'seed.svg'), encoding='utf-8').read()
    polys = []
    for d in re.findall(r' d="([^"]+)"', svg):
        cur, x, y = None, 0.0, 0.0
        toks = re.findall(r'[MLhvZ]|-?\d+(?:\.\d+)?', d)
        i = 0
        while i < len(toks):
            t = toks[i]
            if t in ('M', 'L'):
                x, y = float(toks[i + 1]), float(toks[i + 2]); i += 3
                if t == 'M':
                    cur = []; polys.append(cur)
            elif t == 'h':
                x += float(toks[i + 1]); i += 2
            elif t == 'v':
                y += float(toks[i + 1]); i += 2
            elif t == 'Z':
                i += 1; continue
            else:
                raise ValueError('unexpected token %r in the seed' % t)
            cur.append((x, y))
    return [p for p in polys if len(p) > 2]


def fill_nonzero(polys, S):
    """fill polygons with the nonzero rule (as the browser fills the seed's path), on an S x S grid"""
    rows = [[] for _ in range(S)]
    for p in polys:
        P = np.array(p + [p[0]], dtype=np.float64)
        for (x0, y0), (x1, y1) in zip(P[:-1], P[1:]):
            if y0 == y1:
                continue
            w = 1 if y1 > y0 else -1
            lo, hi = (y0, y1) if y0 < y1 else (y1, y0)
            ys = np.arange(max(0, int(np.ceil(lo - 0.5))), min(S, int(np.ceil(hi - 0.5))))
            if not len(ys):
                continue
            xs = x0 + (ys + 0.5 - y0) * (x1 - x0) / (y1 - y0)
            for yy, xx in zip(ys, xs):
                rows[yy].append((xx, w))
    m = np.zeros((S, S), dtype=np.uint8)
    for yy, r in enumerate(rows):
        if not r:
            continue
        r.sort(); wind = 0
        for (xa, wa), (xb, _) in zip(r, r[1:] + [(S, 0)]):
            wind += wa
            if wind:
                m[yy, max(0, int(round(xa))):max(0, min(S, int(round(xb))))] = 255
    return Image.fromarray(m, 'L')


def mask(polys, size, margin, ss=8):
    """the seed as an alpha mask, size x size, fitted inside the margin (a share of the size)"""
    xs = [x for p in polys for x, _ in p]; ys = [y for p in polys for _, y in p]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    S = size * ss; box = S * (1 - 2 * margin); k = box / max(x1 - x0, y1 - y0)
    ox, oy = (S - (x1 - x0) * k) / 2 - x0 * k, (S - (y1 - y0) * k) / 2 - y0 * k
    return fill_nonzero([[(ox + x * k, oy + y * k) for x, y in p] for p in polys], S).resize((size, size), Image.LANCZOS)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def main():
    white, deep = rgb(token('white')), rgb(token('deep'))
    m = mask(seed_polygons(), 180, 0.17)
    im = Image.new('RGB', (180, 180), deep)
    im.paste(Image.new('RGB', (180, 180), white), (0, 0), m)
    os.makedirs(OUT, exist_ok=True)
    im.save(os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)
    print('apple-touch-icon.png written to', OUT)


if __name__ == '__main__':
    main()
