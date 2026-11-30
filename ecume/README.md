# ÉCUME : maquette de boutique meubles & déco (marque fictive)

Démo pour démarcher des boutiques de mobilier et de décoration. Inspiré du concept de chokdeauville.com
(boutique en ligne qui présente des signes de fausse boutique : rien n'en est repris, ni textes, ni photos, ni produits).
Marque, produits et prix inventés. Photos Unsplash (licence libre, usage commercial autorisé).

## Fichiers
- `site/` : le site (index.html, assets/css, assets/js/main.js, assets/img, favicon). La 3D est dans un `<script type="module">` en bas d'index.html.
- `envoi/Ecume-Deauville.html` : tout en un fichier, à ouvrir en double-clic. `envoi/Ecume-Deauville.zip` : le dossier site seul.
- `photos-sources/` + `tools/images.py` : photos d'origine → WebP.
- `tools/build.py` : refait le fichier unique et le zip. `tools/check.js` : test navigateur (ordinateur, iPhone, double-clic).

## Ce que fait la page
- **Fauteuil 3D** (Three.js 0.160.0 depuis jsDelivr) modélisé en code : velours avec reflet, guéridon en travertin, vase.
  Glisser à la souris ou au doigt pour le faire tourner (avec élan), rotation lente au repos, légère parallaxe à la souris.
  5 tissus et 3 finitions de pieds changent la 3D en direct. Si la 3D ne charge pas, une photo prend le relais.
- **Souris** : curseur personnalisé (point + anneau, libellés « Tourner », « Voir », « Glisser »), boutons aimantés,
  cartes qui s'inclinent avec reflet, parallaxe du grand mot « écume » et de la photo « L'esprit ».
- **Toucher** : onde sous le doigt sur les boutons, cartes qui réagissent au toucher, galerie qui défile au doigt,
  rotation du fauteuil au glisser horizontal sans bloquer le défilement de la page.
- Titre qui apparaît mot par mot, bandeau défilant qui accélère avec le défilement, apparitions douces.
- Cœurs « Ma sélection » mémorisés sur l'appareil, rappelés dans le formulaire de rendez-vous.
- Formulaire de rendez-vous en démonstration (aucun envoi).
- Respecte « réduire les animations » du téléphone ou de l'ordinateur.

## Tester
```bash
cd ecume && npm install                      # une fois : copie locale de Three.js pour les tests
python3 -m http.server 8766 -d site &        # puis http://localhost:8766
node tools/check.js /tmp                     # tests + captures
```
