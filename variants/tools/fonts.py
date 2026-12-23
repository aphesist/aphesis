"""The lettering of the worlds: open fonts (SIL Open Font License, from github.com/google/fonts), cut down to the
characters the site sets and, where they are variable, to the weights it uses. Written to fonts/ as woff2; a theme names
them in its stylesheet as url(asset:../../fonts/NAME.woff2). The licences are in licenses/.

  python3 variants/tools/fonts.py DIR   # DIR holds the .ttf files as downloaded; needs fontTools and brotli
"""
import io, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'fonts')
LATIN = list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) + [0x2BB, 0x2BC, 0x2C6, 0x2DA, 0x2DC, 0x2010, 0x2011, 0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E, 0x2020, 0x2022, 0x2026, 0x2030, 0x2032, 0x2033, 0x2039, 0x203A, 0x20AC, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2215, 0x2248, 0x2260, 0x25A0, 0x25CF, 0x25CB]
GREEK = list(range(0x370, 0x400)) + list(range(0x1F00, 0x2000))
FONTS = {   # name: (file, axes, also greek)
    'city-title': ('bigshoulders.ttf', dict(opsz=72, wght=900), False),
    'city-text': ('b612.ttf', None, False),
    'shaft-title': ('antonio.ttf', dict(wght=700), False),
    'shaft-text': ('b612mono.ttf', None, False),
    'hum': ('dotgothic.ttf', None, True),
    'orbit': ('imfell.ttf', None, True), 'orbit-italic': ('imfelli.ttf', None, True),
    'vesper-title': ('grenze.ttf', dict(wght=(400, 700)), False), 'vesper-text': ('ebgaramond.ttf', dict(wght=(400, 600)), True), 'vesper-italic': ('ebgaramondi.ttf', dict(wght=(400, 500)), True),
    'buffer-title': ('jersey.ttf', None, False), 'buffer-text': ('dep/package/files/departure-mono-latin-400-normal.woff2', None, False),
    'after-title': ('leaguegothic.ttf', dict(wdth=(75, 100)), False), 'after-text': ('courierprime.ttf', None, False), 'after-italic': ('courierprimei.ttf', None, False),
}

if __name__ == '__main__':
    src = sys.argv[1]; os.makedirs(OUT, exist_ok=True); only = sys.argv[2:]
    for name, (f, axes, greek) in FONTS.items():
        if only and name not in only:
            continue
        font = TTFont(os.path.join(src, f))
        if axes:
            instancer.instantiateVariableFont(font, axes, inplace=True)
            b = io.BytesIO(); font.save(b); font = TTFont(io.BytesIO(b.getvalue()), lazy=False)
            if 'gvar' in font:
                for g in font.getGlyphOrder():
                    font['gvar'].variations.setdefault(g, [])
        o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.name_IDs = ['*']; o.notdef_outline = True; o.hinting = name in ('hum', 'buffer-text', 'buffer-title')
        s = subset.Subsetter(o); s.populate(unicodes=LATIN + (GREEK if greek else [])); s.subset(font)
        p = os.path.join(OUT, name + '.woff2'); font.flavor = 'woff2'; font.save(p); print(name, os.path.getsize(p) // 1024, 'KB')
