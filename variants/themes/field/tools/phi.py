"""assets/phi.webp: the paint the φ is made of, on the φ's own box (viewBox -45 -90 1090 1090). Old growth on something that
has stood in the grass for years: long strokes along the form, moss where the damp stays, lichen where the light is, and
the grass's own green climbing from the foot.   python3 phi.py phi.json out.webp     (phi.json: {"open": path data})"""
import sys, json, numpy as np, cv2
from scipy import ndimage as nd
from hand import Sheet, path_points, noise, brush, save, rng

N = 1024; K = N / 1090.0
d = json.load(open(sys.argv[1]))['open']; polys = [(p + (45, 90)) * K for p in path_points(d)]
m = np.zeros((N, N), np.uint8)
for p in polys: cv2.fillPoly(m, [np.round(p * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
inside = m > 127
# the paint runs out past the outline, so that an edge that wavers never shows nothing
near, idx = nd.distance_transform_edt(~inside, return_indices=True); din = nd.distance_transform_edt(inside)
f = nd.gaussian_filter(np.where(inside, din, -near).astype(np.float32), 7); gy, gx = np.gradient(f); gl = np.hypot(gx, gy) + 1e-6; nx, ny = -gx / gl, -gy / gl   # out of the form
# which way the form runs: along its edges, smoothed so that the middle agrees with both
tx, ty = -ny, nx; jxx, jyy, jxy = (nd.gaussian_filter(v * np.minimum(gl, 1), 13) for v in (tx * tx, ty * ty, tx * ty)); ang = .5 * np.arctan2(2 * jxy, jxx - jyy)
half = nd.maximum_filter(np.where(inside, din, 0), 61) + 1
edge = np.clip(1 - np.where(inside, din, 0) / half, 0, 1)                 # 0 on the middle of the stroke, 1 at its edge
L = np.array([-.86, -.5]); lamb = (nx * L[0] + ny * L[1]) * edge          # the sun is low on the left
big, mid, fine = noise(N, N, 170, 3), noise(N, N, 52, 5), noise(N, N, 17, 8)
yy, xx = np.mgrid[0:N, 0:N]; foot = np.clip((yy / N - .60) / .26, 0, 1)
light = .36 + .40 * lamb + .42 * (big - .5) + .34 * (mid - .5) - .26 * foot
# moss sits where rain is held: on what faces up, thick at the edge, thinning into the form
up = np.clip(-ny * edge * 1.15 + .12, 0, 1); moss = np.clip((up * .95 + (noise(N, N, 74, 21) - .5) * 1.25 - .24) * 3.0, 0, 1) * (1 - .8 * foot)
lichen = np.clip((noise(N, N, 44, 33) - .60) * 7, 0, 1) * np.clip(.35 + lamb * 1.4, 0, 1) * (1 - foot)
RAMP = np.array([[7, 21, 14], [14, 38, 21], [24, 57, 28], [41, 81, 36], [68, 110, 46], [112, 146, 66]]) / 255.
def ramp(v): v = np.clip(v, 0, .999) * (len(RAMP) - 1); i = int(v); return RAMP[i] + (RAMP[i + 1] - RAMP[i]) * (v - i)

S = Sheet(N, N, 1); S.a[:] = 1; S.rgb[:] = RAMP[1]
R = rng(4); zone = np.argwhere(near < 26)
def lay(n, long, wide, jit, where=None, col=None, a=.92, tilt=.22):
    for y, x in zone[R.integers(0, len(zone), n)]:
        if where is not None and R.random() > where[y, x]: continue
        th = ang[y, x] + R.normal(0, tilt)
        if R.random() < .5: th += np.pi
        l = long * R.uniform(.55, 1.35); w = wide * R.uniform(.6, 1.5); b = R.normal(0, .16) * l
        c, s = np.cos(th), np.sin(th); p = [(x - c * l / 2, y - s * l / 2), (x - s * b, y + c * b), (x + c * l / 2, y + s * l / 2)]
        v = light[y, x] + R.normal(0, jit); k = ramp(v) if col is None else col(v, x, y); S.stroke(p, w * .5, w * .12, np.clip(k * (1 + R.normal(0, .05, 3)), 0, 1), a, w * .5, 7)
lay(5200, 62, 14, .06); lay(9000, 38, 8, .09); lay(7000, 24, 4.2, .12)
mc = np.array([[34, 66, 26], [62, 98, 34], [98, 132, 48], [146, 170, 78]]) / 255.
def mossy(v, x, y): i = np.clip(v * 3.1 + R.normal(0, .45), 0, 2.99); j = int(i); return mc[j] + (mc[j + 1] - mc[j]) * (i - j)
lay(15000, 9, 5.0, .1, moss, mossy, .8, 1.3)
for y, x in zone[R.integers(0, len(zone), 1500)]:                          # lichen: pale rosettes, in families
    if R.random() > lichen[y, x]: continue
    r = R.uniform(2.5, 7); c = np.array([[158, 178, 142], [186, 196, 164], [164, 168, 108]])[R.integers(0, 3)] / 255. * R.uniform(.72, 1.0)
    for k in range(int(5 + r)): t = R.uniform(0, 6.28); q = r * R.uniform(.3, 1); S.stroke([(x + np.cos(t) * q * .3, y + np.sin(t) * q * .3), (x + np.cos(t) * q, y + np.sin(t) * q)], r * .4, r * .25, c * R.uniform(.88, 1.08), .7, 0, 5)
for i in range(420):                                                       # the grass climbs the foot
    y = R.uniform(.74, .90) * N; x = R.uniform(.44, .56) * N; l = R.uniform(50, 170); b = R.normal(0, .2); v = R.uniform(0, 1) ** 1.6
    S.stroke([(x, y), (x + np.sin(b) * l * .3, y - l * .6), (x + np.sin(b) * l, y - np.cos(b) * l)], R.uniform(3, 6.5), .8, np.array([12, 32, 18]) / 255. * (1 - v) + np.array([92, 134, 54]) / 255. * v, .8, 0, 8)
out = brush(S.rgb, 6.5, 26, 8)
# past the outline, the colour of the nearest paint
far = near > 22; out[far] = out[tuple(i[far] for i in idx)]
out = cv2.resize(out.astype(np.float32), (768, 768), interpolation=cv2.INTER_AREA); save(out, sys.argv[2], 80)
if len(sys.argv) > 3:
    mk = cv2.resize(m, (768, 768), interpolation=cv2.INTER_AREA)[..., None] / 255.; save(out * mk + np.array([.93, .94, .91]) * (1 - mk), sys.argv[3], 90)
