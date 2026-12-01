"""Convertit photos-sources/*.jpg en WebP optimisé dans src/assets/img/.
Usage : python3 scripts/images.py
Pour remplacer une photo par une vraie photo de la boutique : même nom de fichier dans photos-sources/, puis relancer.
"""
import pathlib

from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'src' / 'assets' / 'img'
WIDTH = {'hero': 1000, 'spec': 820, 'histoire': 1000, 'terrasse': 1100, 'galerie': 1100}  # largeur max selon le préfixe

SMALL = ROOT / 'src' / 'assets' / 'img-small'
OUT.mkdir(parents=True, exist_ok=True)
SMALL.mkdir(exist_ok=True)
for f in sorted((ROOT / 'photos-sources').glob('*.jpg')):
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    w = WIDTH.get(f.stem.split('-')[0], 1000)
    im.thumbnail((w, w * 2), Image.LANCZOS)
    dest = OUT / f'{f.stem}.webp'
    im.save(dest, 'WEBP', quality=72, method=6)
    print(f'{dest.name:28} {im.size[0]}x{im.size[1]}  {dest.stat().st_size // 1024} Ko')
    # version allégée pour le fichier unique envoyé par e-mail (npm run build:single)
    small = im.copy()
    small.thumbnail((int(w * 0.62), w * 2), Image.LANCZOS)
    small.save(SMALL / dest.name, 'WEBP', quality=58, method=6)
