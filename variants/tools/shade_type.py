"""The lettering of shade. Its titles are set in a face as one remembers it: Bodoni Moda, from which everything thinner than a
certain width is gone, so that only the stems are left and one reads the rest into them. Its text is Old Standard TT. Both are
open fonts (SIL Open Font License, licenses/), taken from their packages on npm, where each comes in parts: Latin and Latin
Extended-A are put together here.

  python3 variants/tools/shade_type.py DIR   # DIR holds bodoni-moda/ and old-standard-tt/, each with package/files/ (npm pack @fontsource-variable/bodoni-moda
                                             # and @fontsource/old-standard-tt, unpacked); needs fontTools, brotli, numpy and shapely
"""
import glob, io, os, sys
import numpy as np
from fontTools import merge, subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import MultiPolygon, Polygon

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'fonts')
EXTENDED = list(range(0x100, 0x180)) + [0x218, 0x219, 0x21A, 0x21B]
LOST = 14            # how much is taken off each side of a stroke and given back to what is left of it, in thousandths of the type size


def again(font):
    """as if it had been read from a file"""
    b = io.BytesIO(); font.flavor = None; font.save(b); return TTFont(io.BytesIO(b.getvalue()), lazy=False)


def whole(latin, extended, axes=None):
    """two parts of one face, put together"""
    parts = []
    for path, only in ((latin, None), (extended, EXTENDED)):
        f = TTFont(path)
        if axes:
            f = again(instancer.instantiateVariableFont(f, axes))
        if only:
            o = subset.Options(); o.layout_features = ['kern', 'mark', 'mkmk', 'ccmp', 'locl']; o.notdef_outline = True; o.hinting = False
            s = subset.Subsetter(o); s.populate(unicodes=only); s.subset(f)
        for t in ('fpgm', 'prep', 'cvt ', 'gasp', 'DSIG', 'HVAR', 'MVAR', 'gvar', 'avar', 'STAT'):
            if t in f:
                del f[t]
        for g in f['glyf'].glyphs.values():
            g.removeHinting()
        b = io.BytesIO(); f.flavor = None; f.save(b); b.seek(0); parts.append(b)
    return again(merge.Merger().merge(parts))


def flat(glyphs, name):
    """the outlines of a glyph as polygons"""
    pen = DecomposingRecordingPen(glyphs); glyphs[name].draw(pen); out, c = [], []
    for op, a in pen.value:
        if op == 'moveTo':
            c = [a[0]]
        elif op == 'lineTo':
            c.append(a[0])
        elif op == 'qCurveTo' and a[-1] is not None:
            p0 = c[-1]
            for i in range(len(a) - 1):
                q, e = a[i], a[i + 1] if i == len(a) - 2 else ((a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2)
                c += [tuple((1 - t) ** 2 * p0[k] + 2 * t * (1 - t) * q[k] + t * t * e[k] for k in (0, 1)) for t in np.linspace(0, 1, 9)[1:]]
                p0 = e
        elif op == 'curveTo':
            p0, (q, r, e) = c[-1], a
            c += [tuple((1 - t) ** 3 * p0[k] + 3 * t * (1 - t) ** 2 * q[k] + 3 * t * t * (1 - t) * r[k] + t ** 3 * e[k] for k in (0, 1)) for t in np.linspace(0, 1, 13)[1:]]
        elif op in ('closePath', 'endPath'):
            if len(c) > 2:
                out.append(c)
            c = []
    return out


def filled(contours):
    """what they fill: the outer ones run one way round, what is cut out the other"""
    area = lambda c: sum(c[i - 1][0] * c[i][1] - c[i][0] * c[i - 1][1] for i in range(len(c))) / 2
    parts = sorted(((area(c), Polygon(c).buffer(0)) for c in contours), key=lambda q: -abs(q[0])); s = Polygon()
    for a, p in parts:
        s = s.union(p) if np.sign(a) == np.sign(parts[0][0]) else s.difference(p)
    return s


def lost(f, radius):
    glyphs, k, glyf = f.getGlyphSet(), f['head'].unitsPerEm / 1000, f['glyf']; r = radius * k; made = {}
    for name in f.getGlyphOrder():
        contours = flat(glyphs, name)
        if not contours:
            continue
        s = filled(contours); o = s.buffer(-r, join_style=1, quad_segs=6).buffer(r, join_style=1, quad_segs=6).intersection(s.buffer(.5)).simplify(.9 * k); pen = TTGlyphPen(None)
        for p in (o.geoms if isinstance(o, MultiPolygon) else [o] if o.geom_type == 'Polygon' and not o.is_empty else [q for q in getattr(o, 'geoms', []) if q.geom_type == 'Polygon']):
            if p.area < 120 * k * k:
                continue
            for ring, outer in ((p.exterior, True), *((i, False) for i in p.interiors)):
                pts = list(ring.coords)[:-1]
                if ring.is_ccw == outer:
                    pts = pts[::-1]
                pen.moveTo(tuple(map(round, pts[0]))); [pen.lineTo(tuple(map(round, q))) for q in pts[1:]]; pen.closePath()
        made[name] = pen.glyph()
    for name, g in made.items():
        glyf[name] = g; g.recalcBounds(glyf); f['hmtx'][name] = (f['hmtx'][name][0], getattr(g, 'xMin', 0) or 0)


def write(f, name, called=None):
    if called:       # a face that has been changed says so
        for r in f['name'].names:
            if r.nameID in (1, 4, 16):
                r.string = called
            elif r.nameID == 6:
                r.string = called.replace(' ', '')
    p = os.path.join(OUT, name + '.woff2'); f.flavor = 'woff2'; f.save(p); print(name, len(f.getBestCmap()), 'characters', os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__':
    part = lambda face, what: glob.glob(os.path.join(sys.argv[1], face, 'package', 'files', what))[0]
    t = whole(part('bodoni-moda', '*-latin-standard-normal.woff2'), part('bodoni-moda', '*-latin-ext-standard-normal.woff2'), dict(opsz=96, wght=500)); lost(t, LOST); write(t, 'shade-title', 'Aphesis Shade')
    for name, style in (('shade-text', 'normal'), ('shade-italic', 'italic')):
        write(whole(part('old-standard-tt', f'*-latin-400-{style}.woff2'), part('old-standard-tt', f'*-latin-ext-400-{style}.woff2')), name)
