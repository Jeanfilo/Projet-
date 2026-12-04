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
Statut : V4 envoyée (V3 validée « je préfère comme ça », puis demandé : plus rapide, bracelet, plus détaillé). V1 (3D Three.js) rejetée : « trop de bugs », pas réaliste. V2 (zoom dans des photos) rejetée : « ça zoome trop ».

- `enzo/index.html` : fichier unique, aucune dépendance sauf Google Fonts (calques WebP + 3 photos atelier en base64, ~530 Ko).
- `enzo/photos/` : copies des photos. `enzo/photos/pieces/` : les calques de la montre. `enzo/apercu/` : captures ordinateur + iPhone.
- Photos de la montre : `hero`, `dial`, `back` générées par IA (GPT Image 2.5 via treg/reAPI, sans marque, or jaune +
  cadran bleu nuit soleillé + bracelet alligator bleu nuit). `macro` = photo Unsplash (plus utilisée dans la page).
- Calques découpés à l'OpenCV dans hero (vue redressée en cercle) et back : boîtier, couronne, cadran (aiguilles effacées),
  aiguille des heures, des minutes, mouvement, balancier, fond (anneau du boîtier + verre fumé), 2 brins de bracelet (GrabCut).
  Verre, joint d'étanchéité et tige de remontoir dessinés en canvas.
- Seule animation : la montre se démonte au défilement (vue éclatée), sans zoom. Canvas 2D, pas de 3D/WebGL :
  chaque pièce dessinée en perspective (inclinaison `TILT`, rotation `SPIN`, hauteur `z` par pièce dans le tableau `P`),
  tranche = silhouettes unies empilées, ombres portées floues. Les textes s'effacent entre deux cartes.
  Accueil (montée, avec bracelet) → 01 boîtier (bracelet détaché puis sorti du cadre, couronne tirée, verre levé)
  → 02 cadran (aiguilles + cadran) → 03 mouvement (descend, balancier qui se soulève) → 04 remontage (tout éclaté).
  Textes fixes dans la scène (fondu + léger glissement), 55vh de défilement par carte (`#dive` height).
  La montre se cale dans la zone libre (mesure des textes sur mobile, colonne de droite sur ordinateur). Réduction des animations : vue éclatée fixe.
- Style validé à demander : chic, chaleureux, élégance masculine subtile. Bleu nuit `#0b1430`, ivoire `#f7f2e9`, crème `#efe6d6`,
  or `#c19a52`. Polices : EB Garamond (titres), Cinzel (logo, petites capitales), Inter 300 (texte).
- Pas de marque sur la montre (Omega écarté : marque déposée, Enzo n'est pas concessionnaire).
- Ne pas publier en artefact (nom et logo d'un vrai commerce).
- Reste à faire : téléphone, horaires, meilleures photos de l'atelier, vérifier « agréé Chronoskinlab » et le BMA avant de les citer.
