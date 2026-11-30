"""Convertit les photos sources (JPG/PNG) en WebP optimisé pour le site.

Usage : python3 tools/optimiser-images.py <dossier_sources>
Les fichiers sont écrits dans site/assets/img/ et les attributs width/height
de site/index.html sont mis à jour.

Pour remplacer une photo par une vraie photo du client : déposer la photo dans
le dossier source avec le même nom (ex. real-1.jpg) puis relancer ce script.
"""
import pathlib
import re
import sys

from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'site' / 'assets' / 'img'
HTML = ROOT / 'site' / 'index.html'

# nom -> largeur maximale (px)
WIDTHS = {
    'hero': [1920, 960],
    'equipe': [1400],
    'presta-construction': [900], 'presta-maconnerie': [900], 'presta-renovation': [900], 'presta-extension': [900],
    'real-1': [1400], 'real-2': [1200], 'real-3': [1200], 'real-4': [1200], 'real-5': [1200], 'real-6': [1400], 'real-7': [1200],
}
BA = ['facade', 'extension', 'interieur']  # paires avant/après, recadrées ensemble en 3:2


def save(im, name):
    path = OUT / f'{name}.webp'
    im.save(path, 'WEBP', quality=74, method=6)
    return path, im.size


def main(src):
    src = pathlib.Path(src)
    OUT.mkdir(parents=True, exist_ok=True)
    sizes = {}
    for name, widths in WIDTHS.items():
        f = next(src.glob(name + '.*'), None)
        if not f:
            continue
        im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
        for w in widths:
            r = im.copy()
            r.thumbnail((w, w * 2), Image.LANCZOS)
            key = f'{name}-{w}' if len(widths) > 1 else name
            path, sizes[key] = save(r, key)
            print(f'{path.name:32} {sizes[key]}  {path.stat().st_size // 1024} Ko')

    for n in BA:
        a, b = src / f'ba-{n}-avant.jpg', src / f'ba-{n}-apres.jpg'
        if not (a.exists() and b.exists()):
            continue
        after = Image.open(b).convert('RGB')
        before = Image.open(a).convert('RGB').resize(after.size, Image.LANCZOS)  # même cadrage
        w, h = after.size
        ch = min(h, round(w / 1.5))
        box = (0, (h - ch) // 2, w, (h - ch) // 2 + ch)
        for im, key in ((before.crop(box), f'ba-{n}-avant'), (after.crop(box), f'ba-{n}-apres')):
            im.thumbnail((1800, 1200), Image.LANCZOS)
            path, sizes[key] = save(im, key)
            print(f'{path.name:32} {sizes[key]}  {path.stat().st_size // 1024} Ko')

    # met à jour width/height des <img src="assets/img/xxx.webp">
    html = HTML.read_text(encoding='utf-8')

    def fix(m):
        tag = m.group(0)
        key = re.search(r'src="assets/img/([\w-]+)\.webp"', tag).group(1)
        if key not in sizes:
            return tag
        w, h = sizes[key]
        tag = re.sub(r'width="\d+"', f'width="{w}"', tag)
        return re.sub(r'height="\d+"', f'height="{h}"', tag)

    html = re.sub(r'<img [^>]*src="assets/img/[\w-]+\.webp"[^>]*>', fix, html)
    HTML.write_text(html, encoding='utf-8')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'photos-sources')
