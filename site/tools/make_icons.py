"""Make the site's static icons: the tab's eye for the browser, the closed Φ for the link preview.

  python3 site/tools/make_icons.py

Writes into site/public/:
  apple-touch-icon.png  180 x 180, the closed eye in red on the dark ground (n-975), with a margin: what a browser
                        shows for the site where the page is not open (its tiles, favourites, the home screen)
  icon-512.png          512 x 512, the same, for the manifest
  favicon.ico           16, 32 and 48, the open eye in red on a transparent ground: the tab's icon in a browser
                        without SVG icons, where the shell cannot swap it
  og-card.png           1200 x 630, the closed Φ on the same ground, centred: the image of a link preview (og:image)
  site.webmanifest      the name and the two colours, from the tokens

The eye is the tab's own (src/favicon.js, with the design system's brush, run with node): open while the page is seen,
closed while it is not, so the icons a browser keeps for when the page is not open are the closed eye. The Φ comes from
the `mark` branch (engine/model.js and engine/core.js), in its closed state: the same geometry the shell paints in the
corner. Both paths are polygons (M, L, h, v, Z), filled with the nonzero rule at 8x and brought down, so the edges are
soft at every size. Red is rubedo in the dark theme, which reads on light and dark grounds.
"""
import json, os, re, subprocess, sys
from urllib.parse import unquote
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tokens as T

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WT = os.path.dirname(D)
OUT = os.path.join(D, 'public')

JS = r"""
const {execSync} = require('child_process');
const g = (p) => execSync('git -C ' + JSON.stringify(process.argv[1]) + ' show mark:' + p).toString();
const d = new Function(g('engine/model.js') + '\n' + g('engine/core.js') +
  "\nreturn caminho(geometria({te: TFIN, r: 'onda', p2: 1, sl: DELTA, hs: NS_ - 1, ponta: 'atravessa', ...posicao(1, 'isolada')}));")();
process.stdout.write(d);
"""


EYE = r"""
const {execSync} = require('child_process');
global.window = global;
new Function(execSync('git -C ' + JSON.stringify(process.argv[1]) + ' show design-system:system/components/bundle.js').toString())();
const f = new Function(require('fs').readFileSync(process.argv[2], 'utf8') + '\nreturn favicons;')()(window.Aphesis, {light: '#000', dark: '#000'});
process.stdout.write(JSON.stringify({open: f.open, closed: f.closed}));
"""


def polygons(d):
    """a path of polygons (M, L, h, v, Z) as lists of points"""
    polys, cur, x, y = [], None, 0.0, 0.0
    toks = re.findall(r'[MLhvZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?', d)
    i = 0
    while i < len(toks):
        t = toks[i]
        if t in ('M', 'L'):
            if t == 'M':
                cur = []; polys.append(cur)
            i += 1
            while i + 1 < len(toks) and toks[i] not in 'MLhvZz':   # more points after one L, as the engine writes them
                x, y = float(toks[i]), float(toks[i + 1]); i += 2
                cur.append((x, y))
            continue
        elif t in ('h', 'v'):
            if t == 'h':
                x += float(toks[i + 1])
            else:
                y += float(toks[i + 1])
            i += 2
        elif t in ('Z', 'z'):
            i += 1; continue
        else:
            raise ValueError('unexpected token %r in a path' % t)
        cur.append((x, y))
    return [p for p in polys if len(p) > 2]


def phi_polygons():
    return polygons(subprocess.run(['node', '-e', JS, WT], capture_output=True, check=True, text=True).stdout)


def eye_polygons():
    """the tab's two eyes, {open, closed}, as src/favicon.js draws them"""
    uris = json.loads(subprocess.run(['node', '-e', EYE, WT, os.path.join(D, 'src', 'favicon.js')],
                                     capture_output=True, check=True, text=True).stdout)
    return {k: polygons(re.search(r' d="([^"]+)"', unquote(v)).group(1)) for k, v in uris.items()}


def fill_nonzero(polys, S):
    """fill polygons with the nonzero rule (as the browser fills the seal's path), on an S x S grid"""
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
            yc = ys + 0.5
            xs = x0 + (yc - y0) * (x1 - x0) / (y1 - y0)
            for y, x in zip(ys, xs):
                rows[y].append((x, w))
    m = np.zeros((S, S), dtype=np.uint8)
    for y, r in enumerate(rows):
        if not r:
            continue
        r.sort(); wind = 0
        for (xa, wa), (xb, _) in zip(r, r[1:] + [(S, 0)]):
            wind += wa
            if wind:
                m[y, max(0, int(round(xa))):max(0, min(S, int(round(xb))))] = 255
    return Image.fromarray(m, 'L')


def mask(polys, size, margin, ss=8, box=None):
    """a mark as an alpha mask, size x size, fitted inside the margin (a share of the size); its own bounds, or a box
    (x0, x1, y0, y1) to frame it as an SVG's viewBox does"""
    xs = [x for p in polys for x, _ in p]; ys = [y for p in polys for _, y in p]
    x0, x1, y0, y1 = box or (min(xs), max(xs), min(ys), max(ys))
    S = size * ss; box = S * (1 - 2 * margin); k = box / max(x1 - x0, y1 - y0)
    ox, oy = (S - (x1 - x0) * k) / 2 - x0 * k, (S - (y1 - y0) * k) / 2 - y0 * k
    return fill_nonzero([[(ox + x * k, oy + y * k) for x, y in p] for p in polys], S).resize((size, size), Image.LANCZOS)


def hexrgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def main():
    tok = T.tokens()
    red, ground = hexrgb(T.color('rubedo', 'dark', tok)), hexrgb(T.color('n-975', 'dark', tok))
    phi, eye = phi_polygons(), eye_polygons()
    os.makedirs(OUT, exist_ok=True)

    def tile(polys, size, margin, bg, box=None):
        m = mask(polys, size, margin, box=box)
        im = Image.new('RGBA', (size, size), bg + (255,) if bg else (0, 0, 0, 0))
        im.paste(Image.new('RGBA', (size, size), red + (255,)), (0, 0), m)
        return im

    tile(eye['closed'], 180, 0.17, ground).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)
    tile(eye['closed'], 512, 0.17, ground).convert('RGB').save(os.path.join(OUT, 'icon-512.png'), optimize=True)
    # the link preview's card: the Φ at the card's height with the same margin, centred on the ground
    card = Image.new('RGB', (1200, 630), ground)
    card.paste(tile(phi, 630, 0.17, ground).convert('RGB'), ((1200 - 630) // 2, 0))
    card.save(os.path.join(OUT, 'og-card.png'), optimize=True)
    # framed as the tab's SVG is (viewBox 1 1 22 22), so that the fallback is the same icon
    ico = [tile(eye['open'], s, 0, None, box=(1, 23, 1, 23)) for s in (16, 32, 48)]
    ico[2].save(os.path.join(OUT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
    manifest = {
        'name': 'aphes.ist', 'short_name': 'aphes.ist', 'start_url': '/', 'display': 'standalone',
        'background_color': T.color('n-975', 'dark', tok), 'theme_color': T.color('n-975', 'dark', tok),
        'icons': [{'src': '/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                  {'src': '/apple-touch-icon.png', 'sizes': '180x180', 'type': 'image/png'}],
    }
    open(os.path.join(OUT, 'site.webmanifest'), 'w').write(json.dumps(manifest, indent=1) + '\n')
    print('icons written to', OUT)


if __name__ == '__main__':
    main()
