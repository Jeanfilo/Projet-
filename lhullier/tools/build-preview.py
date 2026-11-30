"""Construit une version « fichier unique » du site pour l'envoyer par e-mail ou l'ouvrir en double-cliquant.

Usage : python3 tools/build-preview.py
Sortie : envoi/Lhullier-Construction.html (CSS, JS et images intégrés) + envoi/Lhullier-Construction.zip
Le formulaire y est en mode démonstration (aucun envoi).
"""
import base64
import io
import pathlib
import re
import zipfile

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / 'site'
OUT = ROOT / 'envoi' / 'Lhullier-Construction.html'

html = (SITE / 'index.html').read_text(encoding='utf-8')
css = (SITE / 'assets/css/style.css').read_text(encoding='utf-8')
js = (SITE / 'assets/js/main.js').read_text(encoding='utf-8')
favicon = (SITE / 'favicon.svg').read_bytes()

# notes de développement inutiles dans le fichier envoyé au client
html = re.sub(r'\s*<!--.*?-->', '', html, flags=re.S)
# une seule taille d'image d'accueil suffit ici
html = re.sub(r'\s*<link rel="preload" as="image"[^>]*>', '', html)
html = re.sub(r' srcset="[^"]*"', '', html)
html = re.sub(r'\s*<meta property="og:image"[^>]*>', '', html)

html = html.replace('<link rel="stylesheet" href="assets/css/style.css">', f'<style>\n{css}\n</style>')
html = html.replace('<script src="assets/js/main.js" defer></script>', f'<script>\n{js}\n</script>')
html = html.replace('href="favicon.svg"', 'href="data:image/svg+xml;base64,' + base64.b64encode(favicon).decode() + '"')
html = html.replace('data-quote>', 'data-quote data-demo="true">')
html = html.replace('href="mentions-legales.html"', 'href="#"').replace('href="confidentialite.html"', 'href="#"')


def inline(m):
    # images réduites : un fichier unique trop lourd (4 Mo) ne s'ouvre pas dans certains aperçus et sur mobile
    name = m.group(1)
    im = Image.open(SITE / 'assets/img' / name)
    big = name.startswith(('hero', 'ba-'))
    im.thumbnail((1000, 1000) if big else (640, 640), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=50, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


html = re.sub(r'assets/img/([\w-]+\.webp)', inline, html)

assert 'assets/' not in html, 'un fichier externe reste référencé'
OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding='utf-8')
README_ZIP = '''LHULLIER CONSTRUCTION - site internet

1. Lhullier-Construction.html : le site complet en un seul fichier. Double-cliquer pour l'ouvrir.
   (Le formulaire de devis y affiche la confirmation mais n'envoie rien.)
2. site-a-mettre-en-ligne/ : le site à publier. Sur netlify.com : "Deploy manually",
   puis glisser-déposer ce dossier. Les demandes de devis arrivent alors par e-mail
   une fois la notification réglée dans Forms (voir README du projet).
'''
with zipfile.ZipFile(OUT.with_suffix('.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(OUT, OUT.name)
    z.writestr('LISEZMOI.txt', README_ZIP)
    for f in sorted(SITE.rglob('*')):
        if f.is_file():
            z.write(f, 'site-a-mettre-en-ligne/' + f.relative_to(SITE).as_posix())
print(f'{OUT.relative_to(ROOT)} : {OUT.stat().st_size // 1024} Ko')
