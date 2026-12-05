# Mémoire du projet

Répondre en français, tutoiement, court et direct.

## Site Alchimi Deauville (`alchimi/`)

Site vitrine one-page créé pour démarcher Alchimi, concept store mode au 35 rue Olliffe, 14800 Deauville
(ouvert 7j/7, 10h-19h, Instagram @alchimi_deauville). Budget évoqué : 400-500 €, donc site vitrine, pas d'e-shop.

### Fichiers
- `alchimi/index.html` : le site, un seul fichier (CSS + JS inline, photos hero/Insta en base64, logo SVG inline).
- `alchimi/envoi/` : `Alchimi-Deauville.html` (copie à joindre par email), `.zip`, `Email-Alchimi.txt` (mail de prospection).
- `alchimi/photos/` : copies des photos intégrées + `LISEZMOI.txt` (noms attendus pour les photos du shop).
- `alchimi/logo.svg` / `logo.png` : logo A orange redessiné en vectoriel.
- Après chaque modif de `index.html`, recopier vers `alchimi/envoi/Alchimi-Deauville.html` et refaire le zip.

### Structure de la page (dans l'ordre)
1. Accueil : pastille en verre « ALCHIMI Deauville », gros objet 3D au centre qui change toutes les 3,2 s
   (hoodie, sac, peluche, sneaker) avec légende « 01 — Homme »…, 4 vraies photos inclinées, bouton Découvrir en verre bleuté.
2. Collections (`#vitrine`) : vitrine 3D au scroll, Homme / Femme / Enfant / Sneakers.
3. Shop (`#shop`) : 8 cartes, filtres Tout/Homme/Femme/Sneakers/Maison. Photos vides pour l'instant :
   elles se chargent depuis `photos/shop-1.jpg` … `shop-8.jpg`. Liste `PRODUCTS` dans le script.
4. Marques (`#marques`, fond violet) : Adidas, Obey, Patagonia, The North Face, Pyrenex, The Cold Wave, Les Deux, Puraai. Liste `BRANDS`.
5. Vu sur Insta (`#insta`) : 6 vraies photos recadrées depuis leur Instagram (liste `INSTA`, base64).
6. 3 étapes (`#commander`) : cartes en verre + icônes 3D (loupe, bulle, sac).
7. Boutique (`#boutique`) : cadre en verre adresse / horaires / Instagram + bloc bleu itinéraire.
8. Pied de page : © + adresse + horaires.

### Choix validés par l'utilisateur (ne pas revenir dessus sans demande)
- Police Sora ExtraBold partout. Fond blanc cassé `#f6f4ef`.
- Couleurs unies légèrement dégradées : orange `#ff6a1a`, jaune `#ffc400`, vert `#00b863`, bleu `#1f5bff`, violet `#7c3aed`, rose `#ff2e8a`. Pas d'arc-en-ciel.
- Effet verre « Apple » sur : bouton Instagram, barre de navigation mobile du bas, Découvrir (teinte bleue), cadre adresse, 3 étapes.
- Logo seul en haut à gauche (petit, sans texte). Pas de gros titre ALCHIMI au centre. Pas de bouton « Réserver en DM ».
- Pas de grand « alchimi » ni de mention « maquette » en pied de page.

### Technique
- Three.js 0.160.0 via importmap jsDelivr. Le contenu (shop, marques, Insta, filtres, apparitions) est dans un `<script>` classique
  pour rester lisible si la 3D ne charge pas ; la 3D est dans le `<script type="module">`.
- Testé : ordinateur, iPhone 13, iPhone SE, Pixel 5, iPad Mini, ouverture en fichier local.
- Ne pas publier le site en artefact (il porte le nom et le logo d'un vrai commerce). Fiche projet en artefact :
  https://claude.ai/artifact/QMXSTAMTfMvuycLobkTyrc

### Reste à faire
- Photos du shop (8, portrait 3:4) à recevoir puis intégrer en base64 dans le fichier unique.
- Catégorie Enfant présente dans Collections alors qu'aucun article enfant au shop : à confirmer.
- Noms d'articles devinés d'après les photos : à valider avec Alchimi.
- Email d'Alchimi inconnu (pour le brouillon Gmail avec pièce jointe).

## Site Enzo L'Horloger (`enzo/`)

Maquette one-page pour Enzo L'Horloger, horloger diplômé (SAS Horlogerie Ticino, SIREN 106 232 176),
92 rue du Général de Gaulle, 14360 Trouville-sur-Mer. Instagram @enzo.lhorloger. 5,0 ★ (12 avis Google).
Statut : V6 = retour au motion design de la V1 (vraie 3D Three.js, la caméra entre dans la montre) poussé au réaliste,
  et tout le site passé en sombre (« noir sur blanc, ça fait mal aux yeux »).
  Historique : V1 3D « trop de bugs » ; V2 zoom photo « ça zoome trop » ; V3-V5 canvas 2D à calques photo (démontage) ;
  l'utilisateur a fini par redemander le motion de la V1, en mieux.

- `enzo/index.html` : fichier unique (~450 Ko). Three.js 0.160.0 via importmap jsDelivr (seulement `three`, pas d'addons),
  Google Fonts, photo du mouvement (WebP) et affiche de secours (JPEG) en base64.
- Sources de travail hors dépôt (scratchpad v6/watch.js + build.py) : le module 3D est inline dans `index.html`.
- 3D : environnement studio maison (panneaux émissifs + PMREM), ACES, ombres PCFSoft. Or PBR, cadran soleillé
  (anisotropie radiale + clearcoat léger), verre en mélange additif (seuls ses reflets se voient), lunette/boîtier en lathe lissé,
  cornes et couronne cannelée extrudées, aiguilles dauphine facettées (10 h 10, trotteuse vivante), index biseautés,
  bracelet alligator procédural, mouvement = vraie photo + relief, balancier 3D qui bat à 2,5 Hz avec spiral bleui et coq.
- Défilement : une clé `K` par carte (rx, ry, éclatement e, bracelet st, verre/lunette f1, cadran/aiguilles f2, distance d, focus balancier).
  Accueil → 01 vue éclatée → 02 gros plan cadran → 03 mouvement → 04 balancier. 40vh par carte (accéléré à la demande).
- Causes des bugs de la V1 corrigées : couches transparentes seulement pendant leur fondu (sinon on voit à travers),
  pièces qui s'en vont sur le côté (jamais vers la caméra), rubis/vis du coq sous le cadran.
  Pixels blancs au défilement = z-fighting (couvercle de cylindre au même niveau qu'un disque) et dérivées du bumpMap :
  tranches en `tube()` sans couvercle, pas de bumpMap sur le mouvement, tangentes calculées sur le cadran (anisotropie).
- Textes dans un `<script>` classique (indépendant de WebGL). Sans WebGL ou si rien après 7 s : affiche photo (`.fallback`).
  Animations réduites : vue éclatée fixe.
- Thème sombre : fond `#0a1230`, sections alternées `#0e1a3d`, texte `#e8e0d0`.
- `enzo/photos/` : photos (hero/dial/back générées par IA, sans marque), `movement.webp`, `poster.jpg`, `pieces/` (calques V4).
  `enzo/apercu/` : captures ordinateur + iPhone.
- Style validé : chic, chaleureux, élégance masculine subtile. Bleu nuit `#0b1430`, ivoire `#f7f2e9`, or `#c19a52`.
  Polices : EB Garamond (titres), Cinzel (logo, petites capitales), Inter 300 (texte).
- Pas de marque sur la montre (Omega écarté : marque déposée, Enzo n'est pas concessionnaire).
- Ne pas publier en artefact (nom et logo d'un vrai commerce).
- Testé (Chromium swiftshader) : ordinateur 1440, 1024, iPhone 13, iPhone SE, animations réduites. Pas testé sur vrai iPhone.
- Reste à faire : téléphone, horaires, meilleures photos de l'atelier, vérifier « agréé Chronoskinlab » et le BMA avant de les citer.
