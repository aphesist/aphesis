#!/usr/bin/env python3
"""Develop a photo for the garden's about room: cut to a 4:5 print and printed in the garden's colours.

A photo in its own colours does not belong in the meadow, so each one is developed the way the meadow is painted:
the light spread a little, as through mist on a lens; the tones laid onto the garden's own (the deep of the grass in
the shadows, the meadow's sage in the middle, the mist on top) with a little of the photo's hues kept, so skin is not
the green of the grass; the bright parts glowing; a breath of mist over all of it, the corners falling into the deep,
and grain. The print is written without any of the photo's metadata. The originals are not kept here.

The page does the same in the browser (develop() in src/garden.html) for any photo listed that is not developed yet;
this is for a print developed beforehand, so that only the print is ever served. Mark it `"developed": true` in
imagines.json. The two must stay the same grade: a change to one is a change to the other.

    python3 prototypes/garden/imagines/develop.py SOURCE OUT.jpg [--crop LEFT,TOP,WIDTH] [--seed N]

LEFT, TOP and WIDTH are fractions of the source's width and height; the height follows from 4:5. Needs Pillow and numpy.
"""
import argparse

import numpy as np
from PIL import Image, ImageOps

SIZE = (400, 500)
DEEP, MIST = np.array([38, 60, 40], np.float32) / 255, np.array([231, 235, 226], np.float32) / 255
# luminance → colour: the grass's deep, the meadow's sage, the mist
STOPS = np.array([[0.0, 38, 60, 40], [0.35, 82, 112, 74], [0.66, 150, 174, 130], [0.88, 214, 223, 200], [1.0, 236, 239, 230]], np.float32)
LUMA = np.array([0.299, 0.587, 0.114], np.float32)


def blur(a, r):
    """A box blur, three times over, which is close to a gaussian."""
    for _ in range(3):
        for ax in (0, 1):
            c = np.cumsum(np.pad(a, [(r + 1, r) if k == ax else (0, 0) for k in range(a.ndim)], mode='edge'), axis=ax)
            a = (np.take(c, range(2 * r + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), axis=ax)) / (2 * r + 1)
    return a


def develop(im, soft=0.66, keep=0.2, seed=1):
    a = np.asarray(im, dtype=np.float32) / 255
    h, w, _ = a.shape
    a = a * (1 - soft) + blur(a, max(1, w // 80)) * soft                 # the light spread, as through mist
    L = a @ LUMA
    lo, hi = np.percentile(L, 2), np.percentile(L, 98.5)                 # a gentle curve over the photo's own range
    L = np.clip((L - lo) / max(hi - lo, 0.2), 0, 1)
    L = L * L * (3 - 2 * L) * 0.3 + L * 0.7
    T = np.stack([np.interp(L, STOPS[:, 0], STOPS[:, k]) for k in (1, 2, 3)], -1) / 255
    T = T + (a - (a @ LUMA)[..., None]) * keep                           # a little of its hues
    glow = blur(np.clip((L - 0.7) / 0.3, 0, 1), max(2, w // 40))[..., None] * np.array([0.93, 0.96, 0.86], np.float32)
    T = 1 - (1 - T) * (1 - glow * 0.35)                                  # what is bright glows
    T = T * 0.88 + MIST * 0.12                                           # a breath of mist
    yy, xx = np.mgrid[0:h, 0:w]
    vg = np.clip(((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2 * 0.8) * 1.3, 0, 1)[..., None] * 0.28
    T = T * (1 - vg) + DEEP * vg                                         # the corners fall into the deep
    T = T + np.random.default_rng(seed).standard_normal((h, w, 1)).astype(np.float32) * 0.018
    return Image.fromarray((np.clip(T, 0, 1) * 255 + 0.5).astype(np.uint8))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('source')
    ap.add_argument('out')
    ap.add_argument('--crop', default='0,0,1', help='left,top,width as fractions of the source')
    ap.add_argument('--seed', type=int, default=1)
    a = ap.parse_args()
    im = ImageOps.exif_transpose(Image.open(a.source)).convert('RGB')
    W, H = im.size
    l, t, cw = (float(v) for v in a.crop.split(','))
    x0, y0, cw = l * W, t * H, cw * W
    ch = cw * SIZE[1] / SIZE[0]
    if y0 + ch > H + 1:
        raise SystemExit(f'the crop runs {y0 + ch - H:.0f}px past the foot of {a.source}')
    print_ = im.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch))).resize(SIZE, Image.LANCZOS)
    develop(print_, seed=a.seed).save(a.out, quality=80, optimize=True, progressive=True)


if __name__ == '__main__':
    main()
