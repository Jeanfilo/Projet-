"""Convertit photos-sources/*.jpg en WebP optimisé dans site/assets/img/.
Usage : python3 tools/images.py   (remplacer une photo = même nom de fichier, puis relancer)
"""
import pathlib

from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'site' / 'assets' / 'img'
WIDTH = {'univers': 800, 'boutique': 900, 'hublot': 1200, 'verres': 1200}  # largeur max selon le préfixe

OUT.mkdir(parents=True, exist_ok=True)
for f in sorted((ROOT / 'photos-sources').glob('*.jpg')):
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    w = WIDTH.get(f.stem.split('-')[0], 1000)
    im.thumbnail((w, w * 2), Image.LANCZOS)
    dest = OUT / f'{f.stem}.webp'
    im.save(dest, 'WEBP', quality=76, method=6)
    print(f'{dest.name:24} {im.size[0]}x{im.size[1]}  {dest.stat().st_size // 1024} Ko')
