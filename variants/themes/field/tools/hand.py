"""The hand that paints this world's still pictures (the φ, the plants, the leaves). Everything is made of strokes: a
shape says how light it is and which way it runs at each point, the hand lays a few thousand strokes along it from dark to
light, and a brush pass (the same smooth Kuwahara the meadow is printed with) draws them together into patches of paint.
Nothing is traced: the plants are written down as curves in plants.py.  Needs numpy, scipy and opencv."""
import cv2, numpy as np
from scipy import ndimage as nd


def rng(seed): return np.random.default_rng(seed)


def noise(h, w, cell, seed, octaves=4):
    """soft value noise, 0..1"""
    r, out, amp, tot = rng(seed), np.zeros((h, w), np.float32), 1.0, 0.0
    for o in range(octaves):
        c = max(2.0, cell / 2 ** o); g = r.random((int(h / c) + 3, int(w / c) + 3)).astype(np.float32)
        out += amp * cv2.resize(g, (int((w / c + 3) * c), int((h / c + 3) * c)), interpolation=cv2.INTER_CUBIC)[:h, :w]; tot += amp; amp *= .5
    return np.clip(out / tot, 0, 1)


def path_points(d):
    """an outline of straight pieces ('M x y L x y ... Z') as a list of polygons"""
    import re
    polys, cur = [], []
    for c, a in re.findall(r'([MLZHV])([^MLZHV]*)', d):
        v = [float(x) for x in re.findall(r'-?\d+\.?\d*(?:e-?\d+)?', a)]
        if c == 'M':
            if cur: polys.append(np.array(cur))
            cur = [(v[i], v[i + 1]) for i in range(0, len(v) - 1, 2)]
        elif c == 'L': cur += [(v[i], v[i + 1]) for i in range(0, len(v) - 1, 2)]
        elif c == 'H': cur += [(x, cur[-1][1]) for x in v]
        elif c == 'V': cur += [(cur[-1][0], y) for y in v]
        elif c == 'Z' and cur: polys.append(np.array(cur)); cur = []
    if cur: polys.append(np.array(cur))
    return polys


class Sheet:
    """a picture being painted: colour (0..1, not premultiplied) and how covered it is"""
    def __init__(s, w, h, ss=2):
        s.w, s.h, s.ss = w, h, ss; s.W, s.H = w * ss, h * ss
        s.rgb = np.zeros((s.H, s.W, 3), np.float32); s.a = np.zeros((s.H, s.W), np.float32)

    def poly(s, pts, col, a=1.0):
        """a flat shape"""
        p = np.asarray(pts, np.float64) * s.ss; x0, y0 = np.floor(p.min(0) - 2).astype(int); x1, y1 = np.ceil(p.max(0) + 3).astype(int)
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, s.W), min(y1, s.H)
        if x1 <= x0 or y1 <= y0: return
        m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.round((p - (x0, y0)) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        s._lay(m.astype(np.float32) / 255 * a, col, x0, y0)

    def _lay(s, m, col, x0, y0):
        h, w = m.shape; A = s.a[y0:y0 + h, x0:x0 + w]; C = s.rgb[y0:y0 + h, x0:x0 + w]
        n = m + A * (1 - m); k = np.where(n > 1e-5, m / np.maximum(n, 1e-5), 0)[..., None]
        C += (np.asarray(col, np.float32) - C) * k; A[:] = n

    def stroke(s, pts, w0, w1, col, a=1.0, belly=0.0, n=14):
        """a stroke through points, w0 wide at its beginning and w1 at its end, swelling by `belly` between them"""
        p = curve(pts, n); d = np.gradient(p, axis=0); l = np.hypot(d[:, 0], d[:, 1]) + 1e-6; nr = np.stack([-d[:, 1] / l, d[:, 0] / l], 1)
        t = np.linspace(0, 1, len(p)); w = (w0 + (w1 - w0) * t + belly * np.sin(np.pi * t)) / 2
        s.poly(np.concatenate([p + nr * w[:, None], (p - nr * w[:, None])[::-1]]), col, a)

    def image(s): return cv2.resize(np.dstack([s.rgb * s.a[..., None], s.a]), (s.w, s.h), interpolation=cv2.INTER_AREA)


def curve(pts, n=14):
    """a smooth line through the points (Catmull-Rom), n steps for each piece"""
    p = np.asarray(pts, np.float64)
    if len(p) == 2: return p[0] + (p[1] - p[0]) * np.linspace(0, 1, max(3, n // 2))[:, None]
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []; t = np.linspace(0, 1, n, endpoint=False)[:, None]
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1], q[i], q[i + 1], q[i + 2]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(o + [p[-1:]])


def brush(pm, r=6.0, sharp=60.0, hard=8.0):
    """a brush pass on a premultiplied picture: eight soft sectors round each point, each weighed by how even it is there
    (a generalised Kuwahara), so that paint gathers in rounded patches and edges stay edges. r: the reach, in pixels"""
    n = int(np.ceil(r)) ; y, x = np.mgrid[-n:n + 1, -n:n + 1].astype(np.float32); d = np.hypot(x, y); g = np.exp(-d ** 2 / (2 * (r * .5) ** 2)) * (d <= n + .5); a = np.arctan2(y, x)
    lum = pm[..., :3] @ np.array([.4, .45, .15], np.float32); tot = np.zeros_like(pm); ws = np.zeros(pm.shape[:2], np.float32)
    for k in range(8):
        t = np.abs((a - k * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi); s = np.clip(1.25 - t / (np.pi / 8) * .75, 0, 1); s[n, n] = 1; w = (g * s).astype(np.float32); w /= w.sum()
        m = cv2.filter2D(pm, -1, w, borderType=cv2.BORDER_REPLICATE); ml = cv2.filter2D(lum, -1, w, borderType=cv2.BORDER_REPLICATE); v = np.maximum(cv2.filter2D(lum * lum, -1, w, borderType=cv2.BORDER_REPLICATE) - ml * ml, 0)
        q = 1 / (1 + (np.sqrt(v) * sharp) ** hard); tot += m * q[..., None]; ws += q
    return tot / np.maximum(ws, 1e-20)[..., None]


def save(pm, path, q=84, aq=92):
    from PIL import Image
    if pm.shape[2] == 4:
        a = np.clip(pm[..., 3:4], 0, 1); c = np.where(a > 1e-3, pm[..., :3] / np.maximum(a, 1e-3), 0); im = Image.fromarray((np.clip(np.dstack([c, a]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
        im.save(path, quality=q, alpha_quality=aq, method=6)
    else: Image.fromarray((np.clip(pm, 0, 1) * 255 + .5).astype(np.uint8), 'RGB').save(path, quality=q, method=6)
