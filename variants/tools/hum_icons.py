#!/usr/bin/env python3
"""The seven doors of `hum`, from the boards' symbols: the machines are kept line for line, and what their screens show
is drawn here (a blind with a plant behind it, a blue moon torn by the signal, a street with its wires, a lit window).

    python3 tools/hum_icons.py <Symbols/Hum> themes/hum/icons
"""
import math, random, re, sys
from pathlib import Path

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
R = random.Random(5)
f = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
rect = lambda x, y, w, h, c, o='': '<path fill="%s"%s d="M%s %sh%sv%sh-%sz"/>' % (c, o, f(x), f(y), f(w), f(h), f(w))


def leaf(x, y, a, l, w):
    c, s = math.cos(a), math.sin(a)
    p = lambda u, v: f(x + u * c - v * s) + ' ' + f(y + u * s + v * c)
    return 'M%sQ%s %sQ%s %sZ' % (p(0, 0), p(l * .5, w), p(l, 0), p(l * .5, -w), p(0, 0))


def blind():                                   # 20,18 48x34
    d = rect(20, 18, 48, 34, '#efe0bd') + '<path fill="#fff6dc" d="M31 18H58L49 52H23Z"/>'
    dark = ''.join(leaf(24 + R.random() * 13, 43 - R.random() * 21, R.random() * 6.28, 5 + R.random() * 5, 1.7) for _ in range(17))
    red = ''.join(leaf(57 + R.random() * 9, 48 - R.random() * 17, R.random() * 6.28, 4 + R.random() * 5, 1.5) for _ in range(12))
    d += '<path fill="#3a3429" d="%s"/><path fill="#c7190e" d="%s"/><path fill="none" stroke="#3a3429" stroke-width="1" d="M30 52Q31 40 27 28M62 52Q60 42 63 33"/>' % (dark, red)
    return d + ''.join(rect(20, 20.6 + i * 3.1, 48, 1, '#cdb78c') for i in range(10))


def moon():                                    # 5,7 27x21
    d = rect(5, 7, 27, 21, '#0c0e1c')
    for i in range(9):
        y0 = 9.4 + i * 1.86; ym = y0 + .93 - 17.8; w = math.sqrt(max(0, 8.4 ** 2 - ym ** 2)); dx = [0, 0, .4, 0, 2.6, -1.7, 0, .7, 0][i]
        d += rect(18.5 - w + dx, y0, 2 * w, 1.9, '#4a63ff' if i in (1, 4, 6) else '#2a3fd0')
        d += rect(18.5 - w + dx, y0, w * .5, 1.9, '#8fa2ff')
    return d + rect(5, 16.7, 27, .5, '#d9e2ff') + rect(5, 22.2, 27, .35, '#c7190e')


def street():
    d = rect(5, 7, 27, 21, '#1cb9c9') + '<path fill="#8ff2ee" d="M5 7H21L5 22Z"/>'
    d += '<path fill="#0b1316" d="M5 28V24l5-2 4 2 6-3 5 2.4 7-3V28ZM22.4 28L23 9h1.6l.6 19ZM18 11.6h11.6v1.2H18ZM19.4 15h8.8v1h-8.8Z"/>'
    return d + '<path fill="none" stroke="#0b1316" stroke-width=".7" d="M5 11Q14 17 19 11.8M5 15Q14 20 20 15.4M29 11.8Q31 14 33 13M28 15.4Q31 18 33 17"/>'


def window():
    d = rect(5, 7, 27, 21, '#0a0d14') + rect(12.4, 12.4, 6.4, 7.6, '#dff3ff') + rect(15.2, 12.4, .8, 7.6, '#0a0d14') + rect(12.4, 15.6, 6.4, .7, '#0a0d14')
    d += '<path fill="#5b83c4" opacity=".6" d="M12.4 20H18.8L22 28H9Z"/>'
    for i in range(3):
        d += ''.join(rect(22.6 + i * 2.3 + j * .12, 9.6 + j * 2.1, .9, 1.1, '#c8d6ea' if (i * 7 + j * 5) % 3 else '#5b83c4') for j in range(8))
    return d + rect(8, 14.6, 1.4, 1.4, '#ff3a22')


shows = {'1-book.svg': [blind], '4-wall.svg': [moon, street, window]}
names = ['book', 'descent', 'archive', 'wall', 'forum', 'music', 'me']
for i, n in enumerate(names):
    p = next(src.glob('%d-*.svg' % (i + 1))); s = p.read_text(encoding='utf8'); mine = iter(shows.get(p.name, []))
    s = re.sub(r'<image\b[^>]*/>', lambda m: next(mine)(), s)
    s = re.sub(r'<image\b[^>]*>.*?</image>', lambda m: next(mine)(), s, flags=re.S)
    assert '<image' not in s and 'base64' not in s, n
    s = re.sub(r'\sxmlns:xlink="[^"]*"|\sstroke="none" stroke-width="1"|\srx="0"', '', s)
    s = re.sub(r'(<path fill="#[0-9a-f]+" d="[^"]*") stroke-linejoin="round" stroke-linecap="round" ', r'\1', s)
    s = re.sub(r'\d+\.\d{3,}', lambda m: f(float(m.group())), s)
    s = re.sub(r'(id="|url\(#)(\w+)', r'\1hum-\2', s)
    s = re.sub(r'<svg [^>]*>', '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" style="overflow:visible">', s, 1)
    (out / (n + '.svg')).write_text(s, encoding='utf8'); print(n, len(s))
