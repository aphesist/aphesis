"""The shaft's seven symbols. They are the city's seven objects, as the owner drew them, at another moment of the same work: the
planning still shows. The edges run on past their corners in pencil, what the city paints is only hatched, and the walls are
a wash with a few strokes in it.

  python3 variants/tools/shaft_icons.py      # reads themes/city/icons/, writes themes/shaft/icons/
"""
import math, os, random, re

T = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'themes')
SRC, OUT = os.path.join(T, 'city', 'icons'), os.path.join(T, 'shaft', 'icons')
INK, PALE, WASH, PENCIL = '#100f10', '#fffdf4', '#a7a6a1', 'var(--mark,#3a97dc)'


def corners(d):
    """the straight edges of a path, as pairs of points"""
    out, p, first = [], (0, 0), (0, 0)
    for c, a in re.findall(r'([MLHVCQZ])([^MLHVCQZ]*)', d):
        n = [float(v) for v in re.findall(r'-?\d*\.?\d+', a)]
        if c == 'M':
            p = first = (n[0], n[1]); n = n[2:]; c = 'L'
        if c == 'L':
            for q in zip(n[::2], n[1::2]):
                out.append((p, q)); p = q
        elif c == 'H':
            out.append((p, (n[0], p[1]))); p = (n[0], p[1])
        elif c == 'V':
            out.append((p, (p[0], n[0]))); p = (p[0], n[0])
        elif c in 'CQ':
            p = (n[-2], n[-1])
        elif c == 'Z':
            out.append((p, first)); p = first
    return out


def plan(s, r):
    """the long edges of the object, drawn on past where they end"""
    seen, out = [], []
    edges = [e for d in re.findall(r'<path\b[^>]*\bd="([^"]+)"', s) if len(d) < 400 and not re.search('[a-z]', d) for e in corners(d)]
    edges.sort(key=lambda e: -math.dist(*e))
    for (ax, ay), (bx, by) in edges:
        l = math.hypot(bx - ax, by - ay)
        if l < 14 or len(out) >= 10:
            break
        a = math.atan2(by - ay, bx - ax) % math.pi; off = ax * math.sin(a) - ay * math.cos(a)
        if any(min(abs(a - b), math.pi - abs(a - b)) < .09 and abs(off - o) < 5 for b, o in seen):
            continue
        seen.append((a, off)); ux, uy = (bx - ax) / l, (by - ay) / l; p, q = r.uniform(4, 13), r.uniform(4, 13); j = lambda: r.uniform(-.5, .5)
        out.append(f'M{ax - ux * p + j():.1f} {ay - uy * p + j():.1f}L{bx + ux * q + j():.1f} {by + uy * q + j():.1f}')
    return ''.join(out)


def wash(m, r):
    """a wall: grey, with some strokes down it where the city has its pipes and panels"""
    x, y, w, h = (float(re.search(k + r'="([\d.-]+)"', m.group(2)).group(1)) for k in ('x', 'y', 'width', 'height'))
    ink = ''.join(f'M{x + r.random() * w:.1f} {y + r.random() * h * .5:.1f}v{h * r.uniform(.15, .8):.1f}' for _ in range(int(w / 5)))
    pale = ''.join(f'M{x + r.random() * w:.1f} {y + r.random() * h * .7:.1f}v{h * r.uniform(.08, .35):.1f}' for _ in range(int(w / 6)))
    return (m.group(1) + f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{WASH}"/><path fill="none" stroke="{INK}" stroke-width="1.3" d="{ink}"/>'
            f'<path fill="none" stroke="{PALE}" stroke-width="2" d="{pale}"/></g>')


for f in sorted(os.listdir(SRC)):
    s = open(os.path.join(SRC, f), encoding='utf-8').read(); r = random.Random(f); n = [0]
    lines = plan(s, r)
    s = re.sub(r'(<g clip-path="[^"]*">)<rect ([^>]*)/>.*?</g>', lambda m: wash(m, r), s, flags=re.S)

    def hatched(m):
        n[0] += 1; i = f'{f[:-4]}{n[0]}'; t = m.group(0); g = 3.1; at = lambda k: float(re.search(r'\b' + k + r'="([\d.-]+)"', t).group(1))
        if m.group(1) == 'path':
            d = re.search(r'\bd="([^"]+)"', t).group(1)
        elif m.group(1) == 'rect':
            d = f'M{at("x")} {at("y")}h{at("width")}v{at("height")}h{-at("width")}z'
        else:
            a, b = (at('r'),) * 2 if m.group(1) == 'circle' else (at('rx'), at('ry')); d = f'M{at("cx") - a} {at("cy")}a{a} {b} 0 1 0 {2 * a} 0a{a} {b} 0 1 0 {-2 * a} 0z'
        k = ''.join(f'M{v:.1f} -4L{v - 60:.1f} 104' for v in [q * g + r.uniform(-.4, .4) for q in range(0, 56)])
        return (f'<defs><clipPath id="{i}"><path d="{d}"/></clipPath></defs><path fill="{PALE}" d="{d}"/><path clip-path="url(#{i})" fill="none" '
                f'stroke="{PENCIL}" stroke-width="1.25" d="{k}"/><path fill="none" stroke="{PENCIL}" stroke-width="1" d="{d}"/>')
    s = re.sub(r'<(path|rect|circle|ellipse)\b[^>]*fill="var\(--mark[^>]*/>', hatched, s)
    s = re.sub(r'(<svg\b[^>]*>)', lambda m: m.group(1) + f'<path fill="none" stroke="{PENCIL}" stroke-width=".9" stroke-linecap="round" d="{lines}"/>', s, count=1)
    s = s.replace('</svg>', f'<path fill="none" stroke="{PENCIL}" stroke-width=".55" opacity=".55" d="{lines}"/></svg>')
    open(os.path.join(OUT, f), 'w', encoding='utf-8').write(s); print(f, len(s), n[0], lines.count('M'))
