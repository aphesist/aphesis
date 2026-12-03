#!/usr/bin/env python3
"""Build the garden prototype for me.aphes.ist into one self-contained page.

Reads the page's words from `me` (me/content/me.json) and the two faces from `design-system`, with `git show`, and
the photos listed in imagines/imagines.json, and writes prototypes/garden/garden.html. Nothing from those branches is
copied into the repository.

A photo can be put in imagines/ as it is, in any size, and listed there: the page develops it in the garden's colours
when it loads. Here it is only turned upright, brought down to at most 1600 px and written again without any of its
metadata (where it was taken, the camera), when Pillow is installed; without Pillow it goes in as it is. A print that
was developed before (imagines/develop.py) says `"developed": true` and goes in as it is.

    python3 prototypes/garden/build.py [--out FILE] [--me REF] [--ds REF]
"""
import argparse
import base64
import json
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))


def show(ref, path):
    for r in (f'origin/{ref}', ref):
        try:
            return subprocess.run(['git', 'show', f'{r}:{path}'], check=True, capture_output=True, cwd=HERE).stdout
        except subprocess.CalledProcessError:
            continue
    raise SystemExit(f'cannot read {path} from {ref}')


def photo(path, developed):
    """A photo as a data URI: upright, at most 1600 px and without metadata, unless it is a developed print."""
    with open(path, 'rb') as f:
        raw = f.read()
    kind = {'.png': 'png', '.webp': 'webp', '.gif': 'gif'}.get(os.path.splitext(path)[1].lower(), 'jpeg')
    if not developed:
        try:
            import io
            from PIL import Image, ImageOps
            im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
            im.thumbnail((1600, 1600), Image.LANCZOS)
            out = io.BytesIO()
            im.save(out, 'JPEG', quality=88, optimize=True)
            raw, kind = out.getvalue(), 'jpeg'
        except ImportError:
            print(f'{path}: Pillow is not installed, so it goes in as it is (with its metadata)')
    return f'data:image/{kind};base64,' + base64.b64encode(raw).decode()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(HERE, 'garden.html'))
    ap.add_argument('--me', default='me')
    ap.add_argument('--ds', default='design-system')
    ap.add_argument('--artifact', action='store_true', help='leave out doctype, html, head and body (the host adds them)')
    a = ap.parse_args()

    content = json.loads(show(a.me, 'me/content/me.json'))
    script = base64.b64encode(show(a.ds, 'system/fonts/AphesisScript-VF.woff2')).decode()
    elite = base64.b64encode(show(a.ds, 'system/lab-kit/v1/fonts/SpecialElite-latin.woff2')).decode()

    with open(os.path.join(HERE, 'imagines', 'imagines.json'), encoding='utf-8') as f:
        imagines = json.load(f)
    for p in imagines:
        p['src'] = photo(os.path.join(HERE, 'imagines', p.pop('file')), p.get('developed'))

    with open(os.path.join(HERE, 'src', 'garden.html'), encoding='utf-8') as f:
        page = f.read()
    for key, value in (('/*__SCRIPT__*/', script), ('/*__ELITE__*/', elite),
                       ('/*__DATA__*/', json.dumps(content, ensure_ascii=False).replace('</', '<\\/')),
                       ('/*__IMAGINES__*/', json.dumps(imagines, ensure_ascii=False).replace('</', '<\\/'))):
        if page.count(key) != 1:
            raise SystemExit(f'{key} must appear exactly once in src/garden.html')
        page = page.replace(key, value)

    if a.artifact:
        import re
        page = re.sub(r'<!doctype html>\s*<html[^>]*>\s*<head>\s*', '', page, count=1, flags=re.I)
        page = re.sub(r'<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*', '', page, count=1)
        page = page.replace('</head>\n<body>\n', '', 1)
        page = re.sub(r'</body>\s*</html>\s*$', '', page)

    with open(a.out, 'w', encoding='utf-8') as f:
        f.write(page)
    print(f'{a.out}: {len(page) // 1024} KB')


if __name__ == '__main__':
    main()
