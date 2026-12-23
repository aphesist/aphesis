"""The city's seven symbols. Their outlines are the owner's boards'; the panel textures inside them were samples there,
and are drawn here instead: runs of pipe, panels, louvres and scratches, made from a seed.

  python3 variants/tools/city_icons.py DIR   # DIR holds 1-book.svg ... 7-me.svg; writes themes/city/icons/
"""
import os, random, re, sys

D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'themes', 'city', 'icons')
INK, PALE = '#100f10', '#fffdf4'


def greeble(x, y, w, h, seed, dark):
    """a patch of the city, w x h: columns of panel and pipe, each a little different from the last"""
    r = random.Random(seed); fg, bg = (PALE, INK) if dark else (INK, PALE)
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{bg}"/>']; lines, fills = [], []
    X = x
    while X < x + w:
        cw = r.uniform(1.6, 6.2); kind = r.random(); Y = y - r.uniform(0, 6)
        if kind < .34:       # pipes, side by side
            k = X
            while k < X + cw:
                lines.append((k, y, k + r.uniform(-.2, .2), y + h, r.choice((.4, .55, .8)))); k += r.uniform(.9, 1.7)
        else:                # panels, one over another
            while Y < y + h:
                ph = r.uniform(2.2, 11); t = r.random()
                if t < .3:
                    fills.append(f'M{X:.1f} {Y:.1f}h{cw - .5:.1f}v{ph - .6:.1f}h{-(cw - .5):.1f}z')
                elif t < .55:
                    k = Y + .9
                    while k < Y + ph - .6:
                        lines.append((X + .3, k, X + cw - .7, k + r.uniform(-.15, .15), .5)); k += 1.15
                else:
                    lines.append((X, Y, X + cw - .4, Y, .45)); lines.append((X, Y, X, Y + ph, .45))
                    if r.random() < .5:
                        lines.append((X + cw * .5, Y + 1, X + cw * .5, Y + ph * r.uniform(.4, .9), .6))
                Y += ph
        X += cw
    for _ in range(int(w * h / 190)):   # what runs across it
        yy = r.uniform(y, y + h); lines.append((x, yy, x + w, yy + r.uniform(-w * .16, w * .16), r.uniform(.5, 1.1)))
    out.append(f'<path fill="{fg}" d="{"".join(fills)}"/>')
    for sw in sorted({round(l[4], 1) for l in lines}):
        out.append(f'<path fill="none" stroke="{fg}" stroke-width="{sw}" d="' + ''.join(f'M{a:.1f} {b:.1f}L{c:.1f} {d:.1f}' for a, b, c, d, s in lines if round(s, 1) == sw) + '"/>')
    return ''.join(out)


if __name__ == '__main__':
    src = sys.argv[1]; os.makedirs(D, exist_ok=True)
    for f in sorted(os.listdir(src)):
        m = re.match(r'^(\d)-(\w+)\.svg$', f)
        if not m:
            continue
        s = open(os.path.join(src, f), encoding='utf-8').read(); n = [0]
        def patch(g):
            n[0] += 1; a = {k: float(v) for k, v in re.findall(r'\b(x|y|width|height)="([\d.-]+)"', g.group(0))}
            return greeble(a['x'], a['y'], a['width'], a['height'], int(m.group(1)) * 100 + n[0], n[0] % 2 == 1)
        s = re.sub(r'<image\b[^>]*/>', patch, s)
        s = s.replace('fill="#ff3b10"', 'fill="var(--mark,#00b35f)"')   # the colour is the theme's
        assert 'data:image' not in s
        open(os.path.join(D, m.group(2) + '.svg'), 'w', encoding='utf-8').write(s)
        print(m.group(2), len(s), n[0])
