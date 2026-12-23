"""assets/small.webp: what the page itself shows small. First row: the four stages of an archive entry as the four stages of
a poppy (bud, white, yellow, red); second row: ladybirds with no spots to nine. python3 small.py [look.png]"""
import sys, os, numpy as np, cv2
from hand import Sheet, brush, save
from plants import *

C, N = 96, 10
def cell(fn, px, py, k, br=2.6):
    w = C * 2; S = Sheet(w, w, 2); fn(Hand(S, w * px, w * py, k * w / 240, 5)); pm = np.pad(S.image(), ((8, 8), (8, 8), (0, 0))); return cv2.resize(brush(pm.astype(np.float32), br, 22, 8)[8:-8, 8:-8], (C, C), interpolation=cv2.INTER_AREA)
if __name__ == '__main__':
    top = [cell(lambda h: poppy_bud(h, 4), .46, 1.0, .98), cell(lambda h: poppy_head(h, 'white', 'side', 13), .5, 1.0, .92), cell(lambda h: poppy_head(h, 'yellow', 'side', 17), .5, 1.0, .92), cell(lambda h: poppy_head(h, 'red', 'side', 3), .5, 1.0, .92)]
    top += [cell(lambda h: poppy_head(h, 'red', 'front', 7), .5, .96, .92), cell(lambda h: seed_mark(h, A(120, 100), 78, 3.14 + .35, .7), .5, 1.0, .9)] + [np.zeros((C, C, 4), np.float32)] * (N - 6)
    low = [cell(lambda h, i=i: ladybird(h, 0, i, False, (120, 150), -pi / 2, 1.18), .5, 1.0, 1.0) for i in range(N)]
    sheet = np.vstack([np.hstack(top), np.hstack(low)]).astype(np.float32); out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'small.webp'); save(sheet, out, 84); print(os.path.getsize(out))
    if len(sys.argv) > 1: g = np.array([.86, .88, .80]); look = sheet[..., :3] + (1 - sheet[..., 3:]) * g; save(np.dstack([look, np.ones(look.shape[:2])]).astype(np.float32), sys.argv[1], 92)
