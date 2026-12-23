"""The plants of this meadow, written down as curves and painted by hand.py. Each is a function of the sheet, a place, a
size (px for one unit; a plant is about 240 units tall) and a moment t, 0..1, of the little life it has: the fern unrolls,
the paired seeds turn, the poppy gets its flower back, the daisy turns to look, the ladybird opens, the bells swing, the
dandelion lets go of its seeds."""
import numpy as np
from hand import curve, rng

pi = np.pi; A = lambda *v: np.array(v, np.float64)
def ramp(cols): c = np.array(cols, np.float64) / 255.; n = len(c) - 1; return lambda v: (lambda x, i: c[i] + (c[i + 1] - c[i]) * (x - i))(np.clip(v, 0, .9999) * n, int(np.clip(v, 0, .9999) * n))
GREEN = ramp([[14, 34, 20], [32, 64, 30], [62, 102, 42], [106, 146, 62], [164, 190, 100], [222, 232, 164]])
WHITE = ramp([[96, 108, 84], [150, 160, 132], [204, 211, 188], [240, 242, 228], [255, 255, 250]])
GOLD = ramp([[108, 66, 18], [176, 116, 28], [232, 172, 48], [252, 206, 92], [255, 236, 160]])
RED = ramp([[60, 8, 12], [118, 16, 18], [176, 30, 22], [214, 58, 34], [238, 112, 78], [250, 178, 150]])
STRAW = ramp([[74, 50, 28], [128, 92, 48], [178, 142, 80], [216, 188, 126], [244, 230, 188]])
BLUEGREEN = ramp([[34, 50, 42], [66, 90, 72], [108, 132, 104], [158, 178, 146], [214, 224, 196]])
BROWN = ramp([[24, 14, 12], [58, 34, 22], [104, 66, 40], [156, 112, 70]])
INK = A(20, 30, 20) / 255.


class Hand:
    """places a plant's own units on the sheet"""
    def __init__(s, S, x, y, k, seed=1): s.S, s.o, s.k, s.R = S, A(x, y), k, rng(seed)
    def at(s, p): return s.o + (np.asarray(p, np.float64) - (120, 240)) * s.k
    def line(s, p, w0, w1, col, a=1., belly=0., n=12): s.S.stroke(s.at(p), w0 * s.k, w1 * s.k, col, a, belly * s.k, n)
    def shape(s, p, col, a=1.): s.S.poly(s.at(p), col, a)

    def petal(s, mid, prof, col, light, n, jit=.08, under=None, over=1.3, wide=(1.6, 4.2), long=(.25, .7), a=.92, lift=0.):
        """anything that is a blade: a petal, a leaf, a wing. mid: its middle line; prof(t): half its width; light(u, t):
        how light it is there (u across, -1..1; t along, 0..1). Painted dark first, then stroke upon stroke along it"""
        c = curve(mid, 16); t = np.linspace(0, 1, len(c)); d = np.gradient(c, axis=0); l = np.hypot(*d.T) + 1e-9; nr = np.stack([-d[:, 1] / l, d[:, 0] / l], 1); w = np.maximum(np.array([prof(v) for v in t]), 0)
        if under is not None: s.shape(np.concatenate([c + nr * (w + over)[:, None], (c - nr * (w + over)[:, None])[::-1]]), under)
        L = l.sum()
        for i in range(n):
            u = s.R.uniform(-1, 1); q = s.R.uniform(*long); t0 = s.R.uniform(-.06, 1 - q * .7); t1 = min(1, t0 + q); t0 = max(t0, 0); j = np.unique(np.linspace(t0 * (len(c) - 1), t1 * (len(c) - 1), 6).astype(int))
            if len(j) < 3: continue
            uu = u * (1 - .06 * s.R.random()); p = c[j] + nr[j] * (w[j] * uu)[:, None]; v = light(u, (t0 + t1) / 2) + s.R.normal(0, jit); s.line(p, s.R.uniform(*wide) * .6, s.R.uniform(*wide) * .3, np.clip(col(v), 0, 1), a, s.R.uniform(*wide) * .5, 6)

    def ball(s, c, rx, ry, turn, col, light, n, jit=.07, under=None, over=1.6, along=1., wide=(2, 5), long=(.2, .6)):
        """anything round: strokes run along its meridians. light(x, y) with x, y in -1..1"""
        cs, sn = np.cos(turn), np.sin(turn); rot = lambda q: np.stack([c[0] + q[:, 0] * cs - q[:, 1] * sn, c[1] + q[:, 0] * sn + q[:, 1] * cs], 1); th = np.linspace(0, 2 * pi, 48)
        if under is not None: s.shape(rot(np.stack([np.cos(th) * (rx + over), np.sin(th) * (ry + over)], 1)), under)
        for i in range(n):
            u = np.sin(s.R.uniform(-1, 1) * pi / 2); q = s.R.uniform(*long); y0 = s.R.uniform(-1, 1 - q); y = np.linspace(y0, y0 + q, 6); e = np.sqrt(np.maximum(1 - y ** 2, 0)); x = u * e * .97
            v = light(x.mean(), y.mean()) + s.R.normal(0, jit); s.line(rot(np.stack([x * rx, y * ry * .97], 1)), s.R.uniform(*wide) * .6, s.R.uniform(*wide) * .3, np.clip(col(v), 0, 1), .92, s.R.uniform(*wide) * .5, 5)


def stem(h, p, w0, w1, light=.5, hairs=0):
    c = curve(p, 14); h.line(p, w0 + 2.2, w1 + 2., GREEN(.02)); h.line(p, w0, w1, GREEN(light - .18))
    d = np.gradient(c, axis=0); l = np.hypot(*d.T) + 1e-9; nr = np.stack([d[:, 1] / l, -d[:, 0] / l], 1); w = np.linspace(w0, w1, len(c))
    h.line((c + nr * (w * .24)[:, None])[::3], w0 * .42, w1 * .4, GREEN(light + .22)); h.line((c + nr * (w * .32)[:, None])[2::4], w0 * .16, w1 * .16, GREEN(light + .42), .9)
    for i in range(hairs):
        j = h.R.integers(1, len(c) - 1); s = h.R.choice([-1, 1]); a = c[j] + nr[j] * w[j] * .5 * s; h.line([a, a + nr[j] * s * h.R.uniform(3, 6.5) + (0, -1)], .9, .3, GREEN(.3), .8, 0, 3)


# ---------- the fern: a frond that has begun to unroll ----------
def pinna(h, c, ax, big, lit, wide=.17, seed=0):
    """one side leaf of a frond: its rib, and the small lobes on both sides of it, each a stroke of the brush"""
    r = rng(seed + 90); tip = c + ax * big; q = A(-ax[1], ax[0]); sag = A(0, 1.) * big * .10; pr = curve([c, c + ax * big * .5 + sag * .4, tip + sag], 10); m = max(5, int(big / 4.4)); g = np.gradient(pr, axis=0); g = g / (np.hypot(*g.T) + 1e-9)[:, None]
    for under in (1, 0):
        for k in range(m):
            f = (k + .7) / (m + .5); i = int(f * (len(pr) - 1)); b = pr[i]; d = g[i]; ln = big * wide * (1 - f ** 1.6) ** .8 * (.55 + .45 * min(1, f * 6)) + 1.
            for e in (-1, 1):
                n = A(-d[1], d[0]) * e; tp = b + n * ln * .94 + d * ln * .46; u = n[1] < 0; v = lit + (.12 if u else -.12) + .08 * r.normal()
                if under: h.line([b, b + (tp - b) * .5 + d * .5, tp], 2.6, 1.3, GREEN(.03), 1, 1.5)
                else: h.line([b, b + (tp - b) * .5 + d * .5, tp], 1.5, .6, GREEN(np.clip(v, .1, .95)), 1, 1.3)
    h.line(pr[::3], 1.9, .8, GREEN(.10)); h.line(pr[::3], .9, .4, GREEN(.80))


def fern(h, t=0., bare=False):
    turns = 1.72 - 1.25 * t; R0 = 25 - 3 * t; foot = [(96, 242), (110, 200), (118, 150), (117, 96), (108, 62 - 10 * t)]; body = curve(foot, 14); nb = len(body) - 1
    n = 90; th = np.linspace(0, turns * 2 * pi, n); r = R0 * (1 - (th / (th[-1] + 1e-6)) * .92) ** 1.0; o = body[-1] + (R0, -5.0); ph = pi + th
    roll = np.stack([o[0] + np.cos(ph) * r, o[1] + np.sin(ph) * r * 1.02], 1); roll = roll + (body[-1] - roll[0]) * np.linspace(1, 0, n)[:, None] ** 2
    line = np.vstack([body[:-1], roll]); d = np.gradient(line, axis=0); l = np.hypot(*d.T) + 1e-9; d = d / l[:, None]; s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(line, axis=0).T))]); f = s / s[-1]
    # the side leaves: long below, shorter and more folded toward the roll, air between them
    N = 11; fold = [(.10 + .60 * i / (N - 1)) for i in range(N)]
    for i in range(N):
        q = i / (N - 1); j = int((.17 + .80 * q) * nb); big = (74 * np.sin(pi * min(1, .30 + q * .66)) ** .9) * (1 + .10 * t)
        for sd in (-1, 1):
            nr = A(-d[j][1], d[j][0]) * sd; lean = .34 + .50 * q - .18 * t; ax = nr * np.cos(lean) + d[j] * np.sin(lean); pinna(h, line[j], ax, big, .50 + .10 * (sd < 0) + .08 * q, .165, i * 2 + (sd > 0))
    M = 26                                                                   # folded still, along the back of the roll
    for i in range(M):
        q = (i + .5) / M; j = min(len(line) - 3, nb + int(q * (n - 6))); c = line[j]; nr = A(d[j][1], -d[j][0]); ln = (12 * (1 - q) + 2.5) * (1 + 1.0 * t); tp = c + nr * ln + d[j] * ln * .7
        h.line([c, c + nr * ln * .7, tp], 3.6 * (1 - q * .55), 1.5, GREEN(.03), 1, 1.4); h.line([c, c + nr * ln * .7, tp], 2.0 * (1 - q * .55), .8, GREEN(np.clip(.50 + .22 * -nr[0] + .1 * h.R.normal(), .2, .9)), 1, 1.)
    w = 6.4 * (1 - f) ** .75 + 1.7; nr = np.stack([d[:, 1], -d[:, 0]], 1)
    for a, off, c in ((1.34, 0., GREEN(.03)), (.86, 0., GREEN(.40)), (.34, -.20, GREEN(.82))):
        p = line + nr * (w * off)[:, None]; ww = w * a / 2; h.shape(np.concatenate([p + nr * ww[:, None], (p - nr * ww[:, None])[::-1]]), c)
    for i in range(46):                                                     # brown scales, thick on the roll
        j = h.R.integers(nb - 8, len(line) - 10) if h.R.random() < .7 else h.R.integers(2, 16); e = nr[j] * h.R.choice([-1, 1]); a = line[j] + e * w[j] * .3; h.line([a, a + e * h.R.uniform(2, 4.6) + d[j] * 2], 1.3, .4, BROWN(h.R.uniform(.45, .95)), .9, 0, 3)


# ---------- the paired seeds of a maple, hanging from their stalk, one ripe and one still red ----------
RUST = ramp([[52, 14, 12], [112, 26, 20], [168, 50, 30], [208, 96, 54], [240, 176, 120]])
def samara(h, t=0., turn=None, stalk=True):
    a = 2 * pi * t if turn is None else turn; cx, cy = 120, 84; fx = np.cos(a); dip = np.sin(a)
    if stalk: h.line([(cx + 6, cy - 62), (cx - 3, cy - 32), (cx, cy + 2)], 4.8, 5.4, STRAW(.02)); h.line([(cx + 6, cy - 62), (cx - 3, cy - 32), (cx, cy + 2)], 2.4, 3.0, GREEN(.62))
    for sd in sorted((-1, 1), key=lambda q: -q * dip * 1.):
        fs = fx * sd; near = dip * sd; col = RUST if sd < 0 else GOLD; P = lambda x, y: (cx + x * fs, cy + y * (1 + .10 * near))
        mid = [P(12, 16), P(40, 40), P(70, 78), P(84, 128)]; face = .54 + .16 * (fs < 0) - .16 * abs(near) ; out = 1 if fs > 0 else -1; thin = .30 + .70 * abs(fx)
        c = curve(mid, 16); g = np.gradient(c, axis=0); g = g / (np.hypot(*g.T) + 1e-9)[:, None]; nr = np.stack([g[:, 1], -g[:, 0]], 1) * out      # outward and up: the stout edge
        q = np.linspace(0, 1, len(c)); wo = (6 + 9 * np.sin(pi * np.clip(q * .9 + .02, 0, 1)) ** .8) * thin; wi = (7 + 33 * np.sin(pi * np.clip(q, 0, 1) ** 1.5) ** .85) * thin; tip = np.sqrt(np.clip(1 - np.clip((q - .74) / .262, 0, 1) ** 2.4, 0, 1)); wo, wi = wo * tip + .4, wi * tip + .4
        edge, hem = c + nr * wo[:, None], c - nr * wi[:, None]; o = 1.8; h.shape(np.concatenate([edge + nr * o, (hem - nr * o)[::-1]]), col(.0))
        def on(v, k): j = np.clip(k, 0, 1) * (len(c) - 1); i = np.minimum(j.astype(int), len(c) - 2); f = (j - i)[:, None]; e = edge[i] * (1 - f) + edge[i + 1] * f; m = hem[i] * (1 - f) + hem[i + 1] * f; return e * (1 - v[:, None]) + m * v[:, None]
        for i in range(260):                                                # strokes run from the stout edge back across the wing, as its veins do
            k0 = h.R.uniform(-.1, .86); v0 = h.R.uniform(0, .7); v1 = min(1, v0 + h.R.uniform(.2, .5)); v = np.linspace(v0, v1, 5); k = k0 + .30 * v ** 1.3; lit = face + .20 * (k0 + .1) - .22 * (v0 + v1) / 2 + .11 * np.sin(k0 * 60) + h.R.normal(0, .06); h.line(on(v, k), h.R.uniform(1.4, 3.2), .9, np.clip(col(lit), 0, 1), .92, h.R.uniform(.8, 2.4), 5)
        for i in range(15):
            k0 = -.06 + i * .062; v = np.linspace(.02, .97, 7); h.line(on(v, k0 + .30 * v ** 1.3), 1.15, .5, col(.10), .6, 0, 6)
        h.line((edge - nr * 2.4)[::6], 6.4, 2.0, col(.08)); h.line((edge - nr * 2.0)[::6], 3.6, 1.0, np.clip(col(.80), 0, 1))
        n = A(*P(15, 14)); tn = .86 * out; h.ball(n, 17.5 * (.5 + .5 * abs(fx)), 12, tn, GREEN if sd > 0 else BROWN, lambda x, y: .50 - .28 * y - .18 * x, 70, .06, GREEN(0.), 2., 1, (1.6, 3.6))
        for e in (-.45, .1, .55): h.line([n + A(np.cos(tn), np.sin(tn)) * -10 * abs(fx) + A(-np.sin(tn), np.cos(tn)) * e * 9, n + A(np.cos(tn), np.sin(tn)) * 10 * abs(fx) + A(-np.sin(tn), np.cos(tn)) * e * 8], 1.1, .8, GREEN(.08), .7, 0, 4)


# ---------- the poppy: the capsule that is left, and the flower it was ----------
def poppy_petal(h, base, ang, ln, wd, lit, blotch=True, seed=0, col=None):
    RED = col or globals()['RED']
    d = A(np.sin(ang), -np.cos(ang)); q = A(d[1], -d[0]); tip = base + d * ln; r = rng(seed + 40)
    ph = r.uniform(0, 6.28, 3); edge = lambda u: 1 + .05 * np.sin(u * 7 + ph[0]) + .035 * np.sin(u * 15 + ph[1])
    th = np.linspace(-1, 1, 41); rim = np.array([base + d * ln * edge(u) * np.sqrt(max(0, 1 - (abs(u) ** 2.6) * .86)) + q * wd * u * (1 - .10 * abs(u) ** 6) for u in th]); foot = np.array([base + q * wd * .10, base - q * wd * .10]); out = np.vstack([rim, foot])
    c = out.mean(0); h.shape(c + (out - c) * 1.03, RED(.02))
    for i in range(int(210)):
        u = h.R.uniform(-1, 1); e = d * ln * edge(u) * np.sqrt(max(0, 1 - (abs(u) ** 2.6) * .86)) + q * wd * u * .97; b = q * wd * .09 * u; k0 = h.R.uniform(.02, .7); k1 = min(1, k0 + h.R.uniform(.2, .5)); bow = q * wd * .05 * np.sin(u * 5 + ph[2]); P = lambda k: base + b * (1 - k) + e * k + bow * np.sin(pi * k)
        v = lit + .30 * ((k0 + k1) / 2 - .5) + .17 * np.sin(u * 8 + ph[2]) + .1 * np.sin(u * 19 + ph[0]) + h.R.normal(0, .07); h.line([P(k0), P((k0 + k1) / 2), P(k1)], h.R.uniform(1.4, 3.6), h.R.uniform(.8, 1.8), np.clip(RED(v), 0, 1), .92, h.R.uniform(1, 3), 5)
    if blotch:
        for i in range(34): u = h.R.uniform(-.8, .8); k = h.R.uniform(.10, .30); e = d * ln * .9 + q * wd * u; h.line([base + e * k * .5, base + e * k], 3.6, 1.2, A(30, 12, 18) / 255. * h.R.uniform(.7, 1.6), .9, 1., 3)


def capsule(h, c=(120, 92), k=1., lit=0.):
    cx, cy = c; n = 26; y = np.linspace(-1, 1, n); prof = lambda v: 36 * k * (np.sqrt(np.maximum(1 - ((v - .02) * .98) ** 2, 0)) ** .82) * (1 - .10 * v) if v < .80 else 36 * k * (np.sqrt(max(1 - (.78 * .98) ** 2, 0)) ** .82) * (.92 - 2.3 * (v - .80))
    w = np.array([prof(v) for v in y]); pts = np.stack([w, cy + y * 38 * k], 1); h.shape(np.vstack([A(cx, 0) + (pts + 0) * (1, 1) + (1.8, 0), (A(cx, 0) + pts * (-1, 1) - (1.8, 0))[::-1]]), BLUEGREEN(0.))
    for i in range(230):
        u = np.sin(h.R.uniform(-1, 1) * pi / 2); a = h.R.uniform(-1, .7); b = min(1, a + h.R.uniform(.2, .55)); v = np.linspace(a, b, 6); p = np.stack([cx + u * .96 * np.array([prof(q) for q in v]), cy + v * 38 * k], 1)
        l = .52 + lit - .34 * u - .16 * v.mean() + .13 * np.cos(np.arcsin(np.clip(u, -1, 1)) * 9) + h.R.normal(0, .05); h.line(p, h.R.uniform(1.2, 3), 1, np.clip(BLUEGREEN(l), 0, 1), .92, h.R.uniform(1, 2.4), 5)
    for q in range(4): h.line([(cx - 13 * k, cy + 33 * k + q * 2.2), (cx, cy + 35 * k + q * 2.4), (cx + 13 * k, cy + 33 * k + q * 2.2)], 2, 2, BLUEGREEN(.2 + .16 * q), 1, 1)
    ty = cy - 39 * k; rx, ry = 36 * k, 10.5 * k; th = np.linspace(0, 2 * pi, 80); sc = 1 + .07 * np.cos(th * 11)
    h.shape(np.stack([cx + np.cos(th) * (rx + 2.5) * sc, ty + 3.4 + np.sin(th) * (ry + 2.4) * sc], 1), BLUEGREEN(0.)); h.shape(np.stack([cx + np.cos(th) * rx * sc, ty + np.sin(th) * ry * sc], 1), BLUEGREEN(.56 + lit))
    for i in range(11):
        a = i / 11 * 2 * pi + .1; e = A(cx + np.cos(a) * rx * .92, ty + np.sin(a) * ry * .92); h.line([(cx, ty - 1), e], 1.4, 3.6, BLUEGREEN(.12), 1, 0, 4); h.line([(cx, ty - 1.4), e + (0, -.8)], .8, 1.8, BLUEGREEN(.92), 1, 0, 4)


def poppy(h, t=0., bud=False):
    stem(h, [(126, 242), (118, 200), (121, 160), (120, 126)], 6.4, 5.4, .46, 26); c = A(120, 122)
    e = t * t * (3 - 2 * t)
    # behind: the petals that come back
    if e > .02: poppy_petal(h, c, -.52 - .10 * (1 - e), 100 * e, 62 * (.4 + .6 * e), .40, False, 3); poppy_petal(h, c, .50 + .10 * (1 - e), 102 * e, 62 * (.4 + .6 * e), .46, False, 5)
    capsule(h)
    if e > .05:
        for i in range(int(64 * e)):                                        # stamens, dark, round the capsule
            a = h.R.uniform(-1.45, 1.45); l = h.R.uniform(44, 70); b = c + A(np.sin(a) * 22, -8); q = b + A(np.sin(a) * l, -np.cos(a) * l * .86); h.line([b, q], 1., .7, A(38, 24, 34) / 255., .85 * e, 0, 4); h.line([q, q + (h.R.uniform(-2, 2), -3.4)], 3.2, 2.2, A(26, 18, 26) / 255., e, 0, 3)
    # the last petal, still hanging from the foot of the capsule; it is the first to rise
    poppy_petal(h, c + (3, 0), 2.02 - 1.02 * e, 84 + 6 * e, 46 + 12 * e, .52, True, 9)
    if e > .02: poppy_petal(h, c - (3, 0), -2.0 + .98 * e, 88 * (.3 + .7 * e) * min(1, e * 2.2), 58 * (.3 + .7 * e), .44, True, 11)


# ---------- the daisy ----------
def daisy(h, t=0., c=(118, 92), stemmed=True, back=False):
    tilt = .60 + .36 * t; cx, cy = c; L = 74
    if stemmed: stem(h, [(134, 242), (128, 190), (124, 140), (cx + 1, cy + 14)], 6, 5, .5, 8)
    n = 23; ph = [(i / n * 2 * pi + h.R.normal(0, .05), L * h.R.uniform(.9, 1.06), h.R.uniform(-.1, .1)) for i in range(n)]
    def one(a, l, b, lay):
        d = A(np.cos(a), np.sin(a) * tilt); far = -np.sin(a); up = (1 - t) * .5; base = A(cx, cy) + d * 13; tip = A(cx, cy) + d * l + A(0, -up * 9 * (1 - abs(np.sin(a)))); mid = (base + tip) / 2 + A(-d[1], d[0]) * b * 14 + A(0, -4 * up)
        w = 8.6 * (.58 + .42 * abs(np.sin(a)) if tilt < .9 else 1.); w = 8.4 * np.hypot(np.sin(a) * 1., np.cos(a) * tilt) + .6
        prof = lambda q: w * np.sin(pi * np.clip(q * .80 + .13, 0, 1)) ** .62 * (1 if q < .965 else .72); lit = .74 + .10 * far - .10 * np.cos(a) * -1 * 0 + (.06 if lay else -.17) - .16 * max(0, np.cos(a))
        h.petal([base, mid, tip], prof, WHITE, lambda u, q: lit + .16 * q - .12 * abs(u) - .24 * max(0, .32 - q) * 2.4 - .10 * (np.abs(np.abs(u) - .42) < .14), 26, .05, WHITE(.02) if not lay else WHITE(.10), 1.25, (1.2, 3.), (.35, .8), .95)
    for lay in (0, 1):
        for i, (a, l, b) in enumerate(ph):
            if i % 2 == lay: one(a + (.06 if lay else 0), l * (1. if lay else 1.03), b, lay)
    rx, ry = 22, 22 * (tilt * .92 + .06); h.ball((cx, cy - 3 * (1 - t)), rx, ry, 0, GOLD, lambda x, y: .50 - .30 * x * .8 - .34 * y, 60, .06, GOLD(0.), 2.)
    for i in range(190):                                                    # florets
        r = np.sqrt((i + .5) / 190); a = i * 2.39996; p = A(cx + np.cos(a) * r * rx * .95, cy - 3 * (1 - t) + np.sin(a) * r * ry * .95 - (1 - r * r) * 4 * (1 - t)); v = .55 - .30 * np.cos(a) * r - .30 * np.sin(a) * r + .18 * (r > .62) - .12 * (.35 < r < .55); h.line([p, p + (0, -2.4)], 2.4, 1.4, np.clip(GOLD(v + h.R.normal(0, .08)), 0, 1), 1, 0, 3)


# ---------- the ladybird, on a blade ----------
def ladybird(h, t=0., spots=7, blade=True, c=(122, 118), turn=-.72, k=1.):
    if blade:
        m = [(38, 236), (86, 172), (140, 100), (212, 22)]; h.petal(m, lambda q: 15 * np.sin(pi * np.clip(q * .86 + .12, 0, 1)) ** .7 * (1 - q * .35), GREEN, lambda u, q: .50 - .20 * u + .14 * q, 230, .07, GREEN(.02), 1.8, (1.6, 4), (.15, .5)); h.line(m, 2.6, 1., GREEN(.80), .85)
    cx, cy = c; cs, sn = np.cos(turn), np.sin(turn); P = lambda x, y: A(cx + (x * cs - y * sn) * k, cy + (x * sn + y * cs) * k)    # x forward
    e = t * t * (3 - 2 * t); op = e * .95
    for sd in (-1, 1):                                                      # legs
        for x0, x1, y1 in ((22, 36, 34), (2, 4, 41), (-18, -34, 36)): h.line([P(x0, sd * 18), P((x0 + x1) / 2 + 2, sd * (y1 - 4)), P(x1, sd * y1)], 4.2 * k, 2 * k, INK); h.line([P(x0, sd * 18), P((x0 + x1) / 2 + 2, sd * (y1 - 4))], 1.6 * k, 1 * k, BROWN(.7), .8)
        h.line([P(46, sd * 7), P(60, sd * 13), P(68, sd * 22)], 2.4 * k, 1.8 * k, INK); h.line([P(66, sd * 20), P(70, sd * 24)], 4 * k, 3.4 * k, INK)
    if op > .02:                                                            # wings, folded out from under
        for sd in (-1, 1):
            b = P(14, sd * 8); ang = turn + pi + sd * -1 * (.35 + 1.0 * op); d = A(np.cos(ang), np.sin(ang)); L = (56 + 44 * op) * k; tip = b + d * L; md = b + d * L * .55 + A(-d[1], d[0]) * sd * -10 * k; h.petal([b, md, tip], lambda q: 17 * k * op * np.sin(pi * np.clip(q * .9 + .06, 0, 1)) ** .8 + .1, WHITE, lambda u, q: .50 + .24 * q - .12 * u, 60, .06, WHITE(.05), 1.2, (1.4, 3), (.3, .7), .72)
            for i in range(5): h.line([b, b + d * L * .5 + A(-d[1], d[0]) * (i - 2) * 5 * k * op, b + d * L * .96 + A(-d[1], d[0]) * (i - 2) * 6.4 * k * op], 1.1 * k, .5 * k, BROWN(.35), .8)
        h.ball(P(-6, 0), 33 * k, 21 * k, turn, BROWN, lambda x, y: .28 - .2 * y, 50, .08, INK, 1.4)
    h.ball(P(45, 0), 12 * k, 13 * k, turn, BROWN, lambda x, y: .18 - .15 * y, 26, .06, INK, 1.6)
    h.ball(P(33, 0), 15 * k, 25 * k, turn, BROWN, lambda x, y: .20 - .22 * y - .1 * x, 40, .06, INK, 1.6)
    for sd in (-1, 1): h.ball(P(37, sd * 15), 6.5 * k, 5.6 * k, turn + sd * .5, WHITE, lambda x, y: .80 - .1 * y, 14, .05); h.ball(P(49, sd * 5), 2.6 * k, 2.2 * k, turn, WHITE, lambda x, y: .8, 5, .04)
    L = A(-.62, -.72); lx, ly = L[0] * cs + L[1] * sn, -L[0] * sn + L[1] * cs   # the light, in the beetle's own turn
    marks = [(26, 0), (6, 17), (6, -17), (-14, 12), (-14, -12), (-30, 14), (-30, -14), (14, 28), (14, -28), (-4, 30), (-4, -30), (-40, 3), (20, 13), (20, -13), (-22, 27), (-22, -27), (-2, 6), (-2, -6), (30, 14), (30, -14), (-34, 24), (-34, -24)][:max(0, spots)]
    for sd in (-1, 1):                                                      # the two wing cases
        turn2 = op * sd * 1.12; hx, hy = 24, sd * 5; c2, s2 = np.cos(turn2), np.sin(turn2)
        Q = lambda x, y: P(hx + (x - hx) * c2 - (y - hy) * s2, hy + (x - hx) * s2 + (y - hy) * c2); wx = 47
        a = np.linspace(0, pi, 30); rim = [Q(-7 + np.cos(v) * wx * (1 if np.cos(v) < 0 else .82), sd * np.sin(v) * 37) for v in a]; ctr = np.mean(rim, 0); h.shape(ctr + (np.array(rim) - ctr) * 1.05, INK)
        for i in range(150):
            v = np.arccos(np.clip(h.R.uniform(-1, 1), -1, 1)); r0 = h.R.uniform(.02, .8); r1 = min(.98, r0 + h.R.uniform(.12, .3)); v2 = v + h.R.normal(0, .12); g = lambda r, q: (-7 + np.cos(q) * wx * r * (1 if np.cos(q) < 0 else .82), sd * np.sin(q) * 36 * r)
            x, y = g((r0 + r1) / 2, v); nx, ny = x / 47, y / 37; l = .47 + .30 * (nx * lx + ny * ly) * 1.15 - .22 * (nx * nx + ny * ny) ** 1.5 + h.R.normal(0, .05); h.line([Q(*g(r0, v)), Q(*g((r0 + r1) / 2, (v + v2) / 2)), Q(*g(r1, v2))], h.R.uniform(3, 6.4) * k, h.R.uniform(2, 4) * k, np.clip(RED(l), 0, 1), .92, 2 * k, 5)
        for mx, my in marks:
            if my * sd < 0 or (my == 0 and sd < 0 and op > .02): continue
            r = 6.6 if my else 6.2; h.ball(Q(mx - 1, my), r * k * (1 - .18 * abs(my) / 37), r * k * (1 - .3 * abs(my) / 37), turn + turn2, BROWN, lambda x, y: .10 - .05 * y, 14, .03, INK, .3)
        h.line([Q(33, sd * 1.4), Q(-6, sd * 1.4), Q(-51, sd * 1.4)], 1.5 * k, 1.1 * k, INK, .85); g = Q(lx * 22 - 6, max(4, abs(ly * 20)) * sd if ly * sd > 0 else sd * 5)
        if ly * sd > 0: h.ball(g, 10 * k, 5.4 * k, turn + turn2 + .6, WHITE, lambda x, y: .86, 9, .05)


# ---------- lily of the valley ----------
def bell(h, p, k, sw, lit=0., open_=1.):
    """a bell hanging from p, k its size (1: 30 units tall), swung by sw"""
    d = A(np.sin(sw), np.cos(sw)); q = A(d[1], -d[0]); P = lambda x, y: A(*p) + q * x * k + d * y * k
    prof = lambda v: (13.6 * np.sin(pi / 2 * min(1, v * 2.1)) ** .72) * (1 - .10 * np.sin(pi * np.clip((v - .35) / .65, 0, 1))) * (1 + .16 * max(0, v - .82) / .18)
    y = np.linspace(0, 1, 16); w = np.array([prof(v) for v in y]); o = 1.5 / k ** .5
    lips = [(x, 27 + dy) for x, dy in ((14.6, 1.2), (17.2, 5.2), (11, 3.8), (6.8, 1.8), (5.6, 6.6), (0, 7.6), (-5.6, 6.6), (-6.8, 1.8), (-11, 3.8), (-17.2, 5.2), (-14.6, 1.2))]
    out = [(w[i] + o, y[i] * 27 - o * (i == 0)) for i in range(16)] + [(a + np.sign(a) * o * .6, b + o * .9) for a, b in lips] + [(-w[i] - o, y[i] * 27) for i in range(15, -1, -1)]; h.shape([P(*v) for v in out], WHITE(.03))
    h.shape([P(w[i] * .97, y[i] * 27) for i in range(16)] + [P(*v) for v in lips] + [P(-w[i] * .97, y[i] * 27) for i in range(15, -1, -1)], WHITE(.58 + lit))
    for i in range(78):
        u = np.sin(h.R.uniform(-1, 1) * pi / 2); a = h.R.uniform(0, .75); b = min(1.04, a + h.R.uniform(.2, .5)); v = np.linspace(a, b, 5); l = .74 + lit - .20 * u - .26 * (u > .5) + .16 * (u < -.2) - .10 * v.mean() - .16 * (v.mean() < .16) + h.R.normal(0, .05); h.line([P(u * .93 * prof(min(1, q)), q * 27) for q in v], h.R.uniform(1.2, 2.8) * k, 1 * k, np.clip(WHITE(l), 0, 1), .92, k * h.R.uniform(.6, 1.6), 4)
    for a, b in ((-10, 4.6), (0, 7.2), (10, 4.6)): h.line([P(a * .55, 22), P(a, 27 + b * .6), P(a * 1.36, 27 + b)], 3.6 * k, 1.2 * k, WHITE(.95), .95, 1.2 * k, 4)
    h.line([P(-5.6, 27), P(0, 29.4), P(5.6, 27)], 2.2 * k, 2.2 * k, WHITE(.05), .75, 0, 4); h.line([P(0, 26), P(0, 31.4)], 1.8 * k, 1.2 * k, GOLD(.5), .9, 0, 3)


def bells(h, t=0., leaf=True, swing=None):
    if leaf:
        m = [(96, 240), (66, 190), (50, 128), (58, 58)]; h.petal(m, lambda q: 27 * np.sin(pi * np.clip(q * .9 + .08, 0, 1)) ** .75 * np.clip((1 - q) * 9, 0, 1) ** .6, GREEN, lambda u, q: .40 - .20 * u + .12 * q + .07 * np.sin(u * 22), 330, .05, GREEN(.0), 1.9, (1.4, 3.6), (.3, .8))
        for u in np.linspace(-.8, .8, 9): c = curve(m, 16); g = np.gradient(c, axis=0); gl = np.hypot(*g.T); nr = np.stack([-g[:, 1] / gl, g[:, 0] / gl], 1); w = np.array([27 * np.sin(pi * np.clip(q * .9 + .08, 0, 1)) ** .75 for q in np.linspace(0, 1, len(c))]); h.line((c + nr * (w * u)[:, None])[3:-3:6], .9, .5, GREEN(.10 if abs(u) > .05 else .8), .5)
    st = [(106, 240), (112, 170), (112, 96), (130, 38), (172, 22), (214, 58)]; stem(h, st, 5.6, 2.6, .58); c = curve(st, 16); spots = [(.40, 1.20, 1), (.52, 1.30, -1), (.655, 1.34, 1), (.80, 1.22, 1), (.925, .92, 1)]
    for i, (q, k, sd) in enumerate(spots):
        p = c[int(q * (len(c) - 1))]; sw = (swing(i) if swing else .16 * np.sin(2 * pi * t + i * 1.9) * (1 if t else 0)) + sd * .10; e = p + A(sd * 15 * k if q < .7 else 4 + 5 * k, 13 * k); h.line([p, p + A(sd * 9 * k if q < .7 else 5, -1), e], 2.8, 2.4, GREEN(.02)); h.line([p, p + A(sd * 9 * k if q < .7 else 5, -1), e], 1.5, 1.3, GREEN(.74)); bell(h, e, k * 1.02, sw)


# ---------- the dandelion ----------
def dandelion(h, t=0., c=(116, 86), R=60, stemmed=True, seed=5):
    cx, cy = c; r = rng(seed); n = 150; pts = []
    if stemmed: stem(h, [(132, 242), (126, 190), (118, 140), (cx, cy + 6)], 6.2, 4.6, .60)
    for i in range(n): yy = 1 - 2 * (i + .5) / n; q = np.sqrt(1 - yy * yy); a = i * 2.39996 + r.random() * .3; pts.append((np.cos(a) * q, yy, np.sin(a) * q, r.random(), r.random()))
    gone = lambda p: p[0] * .9 - p[1] * .35 + (p[3] - .5) * .9 > 1.25 - 1.75 * t if t > 0 else False
    left = [p for p in pts if not gone(p)]; away = [p for p in pts if gone(p)]; k = len(left) / n
    th = np.linspace(0, 2 * pi, 60); 
    if k > .5: h.shape(np.stack([cx + np.cos(th) * R * .93, cy + np.sin(th) * R * .93], 1), WHITE(.50), .26 * k)
    for x, y, z, w, q in sorted(left, key=lambda p: -p[2]):
        l = R * (.80 + .05 * w); e = A(cx + x * l, cy + y * l); f = (1 - z) / 2; h.line([(cx + x * 8, cy + y * 8), e], 1.1, .8, WHITE(.18 + .3 * f), .75, 0, 3); m = np.hypot(x, y) + 1e-6; a = np.arctan2(y, x); s = R * .27 * (1 - .35 * m)
        for i in range(11): b = i / 11 * 2 * pi + q * 6; o = A(np.cos(b) * s * (1 - .55 * m * abs(np.cos(b - a))), np.sin(b) * s * (1 - .55 * m * abs(np.sin(b - a) * 0 + np.cos(b - a)))); o = o + A(x, y) * R * .10; h.line([e, e + o], 1.15, .5, WHITE((.30 if z > .2 else .62) + .36 * w), .62 + .2 * f, 0, 3)
        if z < .4: h.line([e, e + A(x, y) * 1.4], 2.0, 1.6, WHITE(.95), .9, 0, 3)
    for i in range(26): a = i * 2.4; q = 8.5 * np.sqrt(i / 26); p = A(cx + np.cos(a) * q, cy + np.sin(a) * q); h.line([p, p + A(np.cos(a), np.sin(a)) * 3], 2.6, 1.6, BROWN(.5 + .3 * r.random()), .9, 0, 3)
    for i, (x, y, z, w, q) in enumerate(away):                             # what has let go
        g = np.clip((t - .12 * w) * 1.5, 0, 1); p = A(cx + x * R * .8 + g * (30 + 86 * q), cy + y * R * .8 - g * (16 + 66 * w)); 
        if i % 3 and g > .25: continue
        seed_mark(h, p, 13 + 4 * w, .5 + .6 * q)


def seed_mark(h, p, s, a, c=.6):
    d = A(np.sin(a), -np.cos(a)); f = p - d * s * 1.15; h.line([p, f], .9, .8, WHITE(.12), .95, 0, 3); h.line([f + d * s * .1, f - d * s * .28], 2.6, 1.6, BROWN(.45), 1, .8, 4)
    for i in range(13): b = a + (i - 6) * .215; l = s * (1 - .03 * abs(i - 6)); h.line([p, p + A(np.sin(b), -np.cos(b)) * l * .72], .95, .5, WHITE(c + .3 * (i % 2)), .85, 0, 3)


# ---------- what only the places of the meadow need, larger ----------
WHITEP = ramp([[128, 132, 112], [196, 198, 178], [232, 232, 214], [250, 249, 240], [255, 255, 252]])
YELLOWP = ramp([[104, 54, 10], [184, 110, 14], [236, 168, 30], [252, 208, 72], [255, 240, 164]])
def frond(h, seed=1, bend=1., turn=0.):
    """a whole frond, opened, 240 units long: the ferns of the book"""
    h.R = rng(seed); foot = [(120, 242), (120 - 5 * bend, 190), (120 - 3 * bend, 120), (120 + 4 * bend, 60), (120 + 16 * bend, 4)]; line = curve(foot, 26); d = np.gradient(line, axis=0); d = d / (np.hypot(*d.T) + 1e-9)[:, None]; n = len(line) - 1
    N = 27; items = []
    for i in range(N):
        q = i / (N - 1); j = int((.12 + .86 * q) * n); big = 50 * np.sin(pi * min(1, .20 + q * .80)) ** .85 * (1 + .06 * h.R.normal()) + 3
        for sd in (-1, 1):
            nr = A(-d[j][1], d[j][0]) * sd; lean = .20 + .55 * q ** 1.4 + .05 * h.R.normal(); items.append((line[j], nr * np.cos(lean) + d[j] * np.sin(lean), big, .46 + .14 * (sd < 0) + .10 * q + .05 * h.R.normal(), i * 2 + (sd > 0) + seed * 100))
    for it in items: pinna(h, it[0], it[1], it[2], it[3], .19, it[4])
    w = np.linspace(3.2, .8, n + 1); nr = np.stack([d[:, 1], -d[:, 0]], 1)
    for a, off, c in ((1.5, 0., GREEN(.04)), (.95, 0., GREEN(.34)), (.36, -.22, GREEN(.84))): p = line + nr * (w * off)[:, None]; ww = w * a / 2; h.shape(np.concatenate([p + nr * ww[:, None], (p - nr * ww[:, None])[::-1]]), c)


def poppy_head(h, kind='red', view='side', seed=3):
    """a flower without its stem: side (a cup), front (looking at one), bud"""
    h.R = rng(seed); col = {'red': RED, 'white': WHITEP, 'yellow': YELLOWP}[kind]; dark = A(26, 14, 20) / 255. if kind == 'red' else (A(86, 70, 60) / 255. if kind == 'white' else A(126, 66, 14) / 255.); c = A(120, 200); s = seed
    def stamens(ctr, ry, n, l0, l1, up=0.):
        for i in range(n): a = h.R.uniform(0, 2 * pi); l = h.R.uniform(l0, l1); b = ctr + A(np.cos(a) * l * .5, np.sin(a) * l * .5 * ry - up * .5); q = ctr + A(np.cos(a) * l, np.sin(a) * l * ry - up); h.line([b, q], 1., .7, dark, .8, 0, 3); h.line([q, q + (h.R.uniform(-2, 2), -3)], 3.4, 2.4, np.clip(dark * h.R.uniform(.8, 1.5), 0, 1) if kind == 'red' else GOLD(h.R.uniform(.3, .8)), 1, 0, 3)
    if view == 'side':
        poppy_petal(h, c, -.66, 118, 70, .34, False, s, col); poppy_petal(h, c, .62, 122, 72, .40, False, s + 1, col); poppy_petal(h, c, .02, 128, 66, .30, False, s + 2, col); stamens(c - (0, 64), .5, 46, 14, 40, 6); capsule(h, (120, 144), .56)
        poppy_petal(h, c, -1.02, 104, 62, .56, kind == 'red', s + 3, col); poppy_petal(h, c, 1.00, 102, 60, .48, kind == 'red', s + 4, col)
        h.ball(c + (0, 1), 9, 7, 0, GREEN, lambda x, y: .52 - .3 * x - .2 * y, 26, .05, GREEN(.03), 1.4)
    elif view == 'front':
        c = A(120, 130)
        for i, (a, l, w, v) in enumerate(((.10, 100, 84, .36), (3.2, 92, 84, .42), (-1.50, 104, 74, .52), (1.62, 102, 74, .46))): poppy_petal(h, c, a, l, w, v, True, s + i, col)
        stamens(c, .92, 90, 16, 38); th = np.linspace(0, 2 * pi, 40); h.shape(np.stack([c[0] + np.cos(th) * 15, c[1] + np.sin(th) * 14], 1), BLUEGREEN(.05)); h.shape(np.stack([c[0] + np.cos(th) * 13, c[1] + np.sin(th) * 12], 1), BLUEGREEN(.62))
        for i in range(9): a = i / 9 * 2 * pi; h.line([c, c + A(np.cos(a) * 12, np.sin(a) * 11)], 2., 2.6, BLUEGREEN(.2)); h.line([c, c + A(np.cos(a) * 11, np.sin(a) * 10)], .9, 1.3, BLUEGREEN(.95))


def poppy_bud(h, seed=4, slit=.5):
    h.R = rng(seed); c = A(128, 150); h.line([(120, 242), (112, 176), (96, 110), (112, 84), (130, 96)], 5.4, 4., GREEN(.03)); h.line([(120, 242), (112, 176), (96, 110), (112, 84), (130, 96)], 3.4, 2.6, GREEN(.46))
    h.ball(c, 27, 46, -.16, GREEN, lambda x, y: .34 - .22 * x - .12 * y, 190, .06, GREEN(0.), 2., 1, (2, 5), (.2, .6))
    if slit: h.petal([(134, 192), (142, 158), (138, 122)], lambda q: 7 * slit * np.sin(pi * q) ** .7, RED, lambda u, q: .5 - .2 * u, 40, .08, RED(.02), 1.2, (1.2, 2.6), (.3, .8))
    for i in range(90): a = h.R.uniform(0, 2 * pi); r = A(np.cos(a) * 27, np.sin(a) * 46); b = c + r * h.R.uniform(.75, 1.); h.line([b, b + r / np.hypot(*r) * h.R.uniform(4, 9)], .9, .3, GREEN(h.R.uniform(.1, .7)), .8, 0, 3)


def daisy_under(h, seed=1, tilt=.94, turn=0.):
    """from below, the light coming through the petals"""
    h.R = rng(seed); c = A(120, 120); n = 25; ph = [(i / n * 2 * pi + h.R.normal(0, .06), 106 * h.R.uniform(.86, 1.06), h.R.uniform(-.12, .12)) for i in range(n)]
    lamp = ramp([[96, 112, 74], [150, 164, 112], [204, 212, 160], [240, 243, 208], [255, 255, 240]])
    for lay in (0, 1):
        for i, (a, l, b) in enumerate(ph):
            if i % 2 != lay: continue
            d = A(np.cos(a), np.sin(a) * tilt); base, tip = c + d * 14, c + d * l; mid = (base + tip) / 2 + A(-d[1], d[0]) * b * 20; w = 12.5 * np.hypot(np.sin(a), np.cos(a) * tilt)
            prof = lambda q: w * np.sin(pi * np.clip(q * .82 + .11, 0, 1)) ** .6 * (1 if q < .97 else .7); lit = .60 + .16 * lay
            h.petal([base, mid, tip], prof, lamp, lambda u, q: lit + .24 * q - .20 * abs(u) ** 3 - .34 * max(0, .4 - q) * 2 - .12 * (abs(abs(u) - .4) < .12), 60, .05, lamp(.16), 1.3, (1.4, 3.6), (.3, .8), .9)
            for u in (-.42, .42): cc = curve([base, mid, tip], 12); g = np.gradient(cc, axis=0); g = g / (np.hypot(*g.T) + 1e-9)[:, None]; h.line((cc + np.stack([-g[:, 1], g[:, 0]], 1) * w * u)[2:-3:4], .9, .5, lamp(.3), .5)
    for ring, r in enumerate((25, 17)):                                     # the green cup that holds them
        m = 17 - ring * 4
        for i in range(m): a = (i + ring * .5) / m * 2 * pi; d = A(np.cos(a), np.sin(a) * tilt); h.petal([c + d * r * .2, c + d * r * .7, c + d * (r + 5)], lambda q: 5.4 * np.sin(pi * np.clip(q * .8 + .12, 0, 1)) ** .7, GREEN, lambda u, q: .46 + .14 * ring - .22 * abs(u) - .16 * np.cos(a - 2.4), 18, .05, GREEN(.02), 1., (1.2, 2.6), (.3, .8))
    h.ball(c, 8.5, 8, 0, GREEN, lambda x, y: .62 - .3 * x - .2 * y, 24, .05, GREEN(.04), 1.2)


def bell_big(h, seed=2, sw=0.):
    """one bell of the lily of the valley, near: 240 units tall with its little stalk"""
    h.R = rng(seed); k = 6.2; p = A(120, 38); h.line([(120, -4), (118, 16), (120, 42)], 7, 7.5, GREEN(.04)); h.line([(120, -4), (118, 16), (120, 42)], 4.6, 5., GREEN(.66)); P = lambda x, y: p + A(x * k, y * k)
    prof = lambda v: (13.2 * np.sin(pi / 2 * min(1, v * 2.05)) ** .74) * (1 - .12 * np.sin(pi * np.clip((v - .34) / .66, 0, 1))) * (1 + .20 * max(0, v - .80) / .20); y = np.linspace(0, 1, 28); w = np.array([prof(v) for v in y]); o = .32
    lip = [(15.4, .2), (18.4, 3.6), (17.6, 5.6), (13.0, 4.4), (9.2, 1.9), (7.4, 1.5), (6.6, 4.6), (3.6, 7.2), (0, 7.8), (-3.6, 7.2), (-6.6, 4.6), (-7.4, 1.5), (-9.2, 1.9), (-13.0, 4.4), (-17.6, 5.6), (-18.4, 3.6), (-15.4, .2)]
    out = [P(w[i] + o, y[i] * 27) for i in range(28)] + [P(a + np.sign(a) * o, 27 + b + o) for a, b in lip] + [P(-w[i] - o, y[i] * 27) for i in range(27, -1, -1)]; h.shape(out, WHITE(.0))
    h.shape([P(w[i], y[i] * 27) for i in range(28)] + [P(a, 27 + b) for a, b in lip] + [P(-w[i], y[i] * 27) for i in range(27, -1, -1)], WHITE(.60))
    for i in range(420):
        u = np.sin(h.R.uniform(-1, 1) * pi / 2); a = h.R.uniform(-.02, .78); b = min(1.03, a + h.R.uniform(.12, .4)); v = np.linspace(max(0, a), b, 6); m = v.mean(); l = .76 - .16 * u - .30 * max(0, u - .35) * 1.4 + .14 * (u < -.15) * (u > -.8) - .14 * max(0, -u - .8) * 5 - .12 * m - .34 * max(0, .20 - m) * 3 + .10 * np.sin(u * 13) + h.R.normal(0, .045); h.line([P(u * .95 * prof(min(1, q)), q * 27) for q in v], h.R.uniform(3, 8), 2, np.clip(WHITE(l), 0, 1), .9, h.R.uniform(2, 5), 6)
    for x0, x1, y1 in ((-11.5, -16.6, 4.6), (0, 0, 7.0), (11.5, 16.6, 4.6)):  # the lips, turned up
        for i in range(46): e = h.R.uniform(-1, 1); h.line([P(x0 + e * 4.6, 24.5 + abs(e)), P((x0 + x1) / 2 + e * 4.8, 27.4), P(x1 + e * 2.2, 27 + y1 * (1 - .4 * abs(e)))], 4, 2, np.clip(WHITE(.92 - .3 * abs(e) - .14 * (x0 > 0) + h.R.normal(0, .05)), 0, 1), .85, 3, 5)
        h.line([P(x0 - 4.6, 27.2), P(x0, 28.6), P(x0 + 4.6, 27.2)], 2, 2, WHITE(.24), .5, 1, 5)
    for i, x in enumerate((-5.2, -2.6, 0, 2.6, 5.2)): h.line([P(x * .8, 25.4), P(x, 30.2 - abs(x) * .22)], 3.4, 2.6, GOLD(.42), .95, 0, 3); h.line([P(x, 28.8 - abs(x) * .2), P(x, 30.6 - abs(x) * .22)], 7, 5, GOLD(.74), 1, 0, 3)


DOORS = {'book': fern, 'descent': samara, 'archive': poppy, 'wall': daisy, 'forum': ladybird, 'music': bells, 'me': dandelion}
