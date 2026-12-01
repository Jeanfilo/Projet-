"""Prépare les fichiers à envoyer :
- envoi/Optique-des-Planches.html : tout le site dans un seul fichier (images allégées), à ouvrir en double-clic
- envoi/Optique-des-Planches.zip  : le dossier site/ seul, prêt à ouvrir ou à déposer sur Netlify
Usage : python3 tools/build.py
"""
import base64
import io
import pathlib
import re
import zipfile

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / 'site'
OUT = ROOT / 'envoi'
OUT.mkdir(exist_ok=True)

html = (SITE / 'index.html').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="assets/css/style.css">',
                    '<style>\n' + (SITE / 'assets/css/style.css').read_text(encoding='utf-8') + '\n</style>')
html = html.replace('<script src="assets/js/main.js" defer></script>',
                    '<script>\n' + (SITE / 'assets/js/main.js').read_text(encoding='utf-8') + '\n</script>')
html = html.replace('href="favicon.svg"', 'href="data:image/svg+xml;base64,' + base64.b64encode((SITE / 'favicon.svg').read_bytes()).decode() + '"')


def inline(m):
    # images réduites : un fichier unique trop lourd ne s'ouvre pas partout (aperçus, téléphone)
    im = Image.open(SITE / 'assets/img' / m.group(1))
    im.thumbnail((1100, 1100) if m.group(1).startswith(('hublot', 'verres')) else (820, 820), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=60, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


html = re.sub(r'assets/img/([\w-]+\.webp)', inline, html)
assert 'assets/' not in html, 'un fichier externe reste référencé'
single = OUT / 'Optique-des-Planches.html'
single.write_text(html, encoding='utf-8')

with zipfile.ZipFile(OUT / 'Optique-des-Planches.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(SITE.rglob('*')):
        if f.is_file():
            z.write(f, 'Optique-des-Planches/' + f.relative_to(SITE).as_posix())

print(f'{single.name} : {single.stat().st_size // 1024} Ko · Optique-des-Planches.zip : {(OUT / "Optique-des-Planches.zip").stat().st_size // 1024} Ko')
