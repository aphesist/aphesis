"""assets/flora.webp: the plants that stand in the places of the meadow, on one plate, and ../a-flora.js, which says where
   on it each one is and how wide it is on its way up. python3 flora.py [look.png]"""
import sys, os, json, numpy as np
from hand import Sheet, brush, save
from plants import *

HERE = os.path.dirname(os.path.abspath(__file__)); W = 2048
unit = lambda w, h, x, y, k: (w * x, h * y, k)
ITEMS = [   # name, width, height, what to paint: (hand) -> None, the hand's own place (where 120, 240 falls) and its scale, brush
    ('frondA', 460, 900, lambda h: frond(h, 1, 1.0), (.48, 1.0, 900 / 246), 3.0), ('frondB', 460, 900, lambda h: frond(h, 2, -.8), (.51, 1.0, 900 / 246), 3.0), ('frondC', 380, 760, lambda h: frond(h, 5, .3), (.5, 1.0, 760 / 246), 3.0),
    ('redA', 300, 260, lambda h: poppy_head(h, 'red', 'side', 3), (.5, 1.02, 300 / 292), 3.0), ('redB', 300, 260, lambda h: poppy_head(h, 'red', 'side', 21), (.5, 1.02, 300 / 292), 3.0), ('redC', 290, 280, lambda h: poppy_head(h, 'red', 'front', 7), (.5, .92, 280 / 232), 3.0),
    ('whiteA', 300, 260, lambda h: poppy_head(h, 'white', 'side', 13), (.5, 1.02, 300 / 292), 3.0), ('yellowA', 300, 260, lambda h: poppy_head(h, 'yellow', 'side', 17), (.5, 1.02, 300 / 292), 3.0), ('bud', 190, 280, lambda h: poppy_bud(h, 4), (.46, 1.0, 1.36), 2.8), ('capsule', 170, 200, lambda h: capsule(h, (120, 192), 1.28), (.5, 1.0, 1.24), 2.8),
    ('under1', 330, 330, lambda h: daisy_under(h, 1, .96), (.5, 1.0, 330 / 240), 3.0), ('under2', 330, 300, lambda h: daisy_under(h, 2, .80), (.5, 1.06, 330 / 240), 3.0), ('under3', 330, 230, lambda h: daisy_under(h, 3, .56), (.5, 1.24, 330 / 240), 3.0),
    ('bellA', 260, 260, lambda h: bell_big(h, 2), (.5, .955, .955), 3.2), ('bellB', 260, 260, lambda h: bell_big(h, 8), (.5, .955, .955), 3.2),
    ('beetle', 190, 190, lambda h: ladybird(h, 0, 0, False, (120, 150), -pi / 2, 1.0), (.5, .98, 190 / 176), 2.4),
] + [('spin%d' % i, 150, 150, (lambda i: lambda h: samara(h, 0, i / 8 * 2 * pi, False))(i), (.5, 1.10, 150 / 204), 2.2) for i in range(4)]


def paint(it):
    name, w, h, fn, (px, py, k), br = it; S = Sheet(w, h, 2); fn(Hand(S, w * px, h * py, k, 5)); pm = np.pad(S.image(), ((8, 8), (8, 8), (0, 0))); return brush(pm.astype(np.float32), br, 22, 8)[8:-8, 8:-8]



def wide(a):
    """from where to where there is any paint, in hundredths of the width, at twelve heights from the foot to the top: a strip through these
    holds all of the plant, and a little more, since on a small picture of it what is painted runs out by a pixel or two"""
    h, w = a.shape; m = int(.035 * h) + 1; band = []
    for j in range(11):
        c = np.where((a[max(0, int((10 - j) / 11 * h) - m):int(np.ceil((11 - j) / 11 * h)) + m] > .004).any(0))[0]; band.append((int(c[0] / w * 100), int(np.ceil((c[-1] + 1) / w * 100))) if len(c) else (50, 50))
    return [v for i in range(12) for v in (min(b[0] for b in band[max(0, i - 1):i + 1]), max(b[1] for b in band[max(0, i - 1):i + 1]))]


if __name__ == '__main__':
    x = y = row = 0; at = {}; pics = {}; free = []                         # shelves; the low things go beside the tall ones
    tall = [it for it in ITEMS if it[2] > 600]; low = sorted([it for it in ITEMS if it[2] <= 600], key=lambda t: -t[2]); X = 0
    for it in tall: at[it[0]] = (X, 0, it[1], it[2]); X += it[1] + 6
    H = 900; x, y, row = X, 0, 0
    for it in low:
        if x + it[1] > W: x = X if y + row + 6 + it[2] <= H else 0; y += row + 6; row = 0
        if y >= H and x == X: x = 0
        at[it[0]] = (x, y, it[1], it[2]); x += it[1] + 6; row = max(row, it[2])
    H = max(v[1] + v[3] for v in at.values()) + 4; H = (H + 3) // 4 * 4; plate = np.zeros((H, W, 4), np.float32)
    for it in ITEMS: a = paint(it); X0, Y0, w, h = at[it[0]]; plate[Y0:Y0 + h, X0:X0 + w] = a; print(it[0], flush=True)
    save(plate, os.path.join(HERE, '..', 'assets', 'flora.webp'), 80, 86); print(W, H)
    open(os.path.join(HERE, '..', 'a-flora.js'), 'w').write('/* written by tools/flora.py: where on assets/flora.webp each plant is, in parts of the plate; r: how wide it is to its height; wide: from where to where there is any of it, at\n   twelve heights from its foot to its top, in hundredths of its width */\nconst FLORA = ' + json.dumps({k: {'uv': [round(v[0] / W, 5), round(v[1] / H, 5), round((v[0] + v[2]) / W, 5), round((v[1] + v[3]) / H, 5)], 'r': round(v[2] / v[3], 4), 'wide': wide(plate[v[1]:v[1] + v[3], v[0]:v[0] + v[2], 3])} for k, v in at.items()}).replace('"', '') + ';\n')
    if len(sys.argv) > 1: g = np.array([.62, .70, .52]) ; look = plate[..., :3] + (1 - plate[..., 3:]) * g; save(np.dstack([look, np.ones(look.shape[:2])]).astype(np.float32), sys.argv[1], 92)
