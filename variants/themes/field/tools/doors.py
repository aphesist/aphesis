"""assets/doors.webp: the seven doors, a row each, and the moments of what they do when they are reached for.
   python3 doors.py out.webp [look.png sky.png]"""
import sys, numpy as np, cv2
from hand import Sheet, brush, save
from plants import DOORS, Hand

CELL, FRAMES, WORK = 168, 8, 336
ROWS = ['book', 'descent', 'archive', 'wall', 'forum', 'music', 'me']; LOOPS = {'descent', 'music'}


def frame(key, t):
    S = Sheet(WORK, WORK, 2); f = WORK / 300.; DOORS[key](Hand(S, WORK / 2, WORK - 26 * f, f, 7), t); pm = np.pad(S.image(), ((8, 8), (8, 8), (0, 0))); return brush(pm.astype(np.float32), 3.1, 22, 8)[8:-8, 8:-8]


if __name__ == '__main__':
    only = sys.argv[4].split(',') if len(sys.argv) > 4 else ROWS; n = 1 if len(sys.argv) > 5 else FRAMES; rows = []
    for k in only: rows.append(np.hstack([cv2.resize(frame(k, i / FRAMES if k in LOOPS else i / (FRAMES - 1)), (CELL, CELL), interpolation=cv2.INTER_AREA) for i in range(n)])); print(k, flush=True)
    sheet = np.vstack(rows); save(sheet, sys.argv[1], 84)
    if len(sys.argv) > 2:                                                   # on the sky and on the grass, large and as small as they are seen
        bg = cv2.imread(sys.argv[3])[..., ::-1].astype(np.float32) / 255.; sky, gr = cv2.resize(bg[60:240, 100:500], (900, 400)), cv2.resize(bg[640:820, 100:500], (900, 400)); out = []
        for y in range(len(only)):
            a = sheet[y * CELL:(y + 1) * CELL]; W = a.shape[1]; big = np.zeros((CELL * 2 + 0, max(W, 900) + 260, 3), np.float32)
            for j, g in enumerate((sky, gr)):
                p = np.tile(cv2.resize(g, (900, CELL)), (1, 3, 1))[:, :big.shape[1]].copy(); p[:, :W] = p[:, :W] * (1 - a[..., 3:]) + a[..., :3]
                for q in range(2): s = cv2.resize(a[:, (0 if q == 0 else max(0, a.shape[1] // CELL - 1)) * CELL:][:, :CELL], (84, 84), interpolation=cv2.INTER_AREA); X = W + 24 + q * 110; p[40:124, X:X + 84] = p[40:124, X:X + 84] * (1 - s[..., 3:]) + s[..., :3]
                big[j * CELL:(j + 1) * CELL] = p
            out.append(big)
        save(np.vstack(out), sys.argv[2], 92)
