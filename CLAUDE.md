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

### Reste à faire (Alchimi)
- Photos du shop (8, portrait 3:4) à recevoir puis intégrer en base64 dans le fichier unique.
- Catégorie Enfant présente dans Collections alors qu'aucun article enfant au shop : à confirmer.
- Noms d'articles devinés d'après les photos : à valider avec Alchimi.
- Email d'Alchimi inconnu (pour le brouillon Gmail avec pièce jointe).

## Site LHULLIER CONSTRUCTION (`lhullier/`)

Maquette commerciale (1re version) d'un site vitrine pour une entreprise de construction / maçonnerie / rénovation,
Calvados, secteur Côte Fleurie - Deauville. Coordonnées et infos légales fournies par l'utilisateur ; il veut une version présentable :
pas de mention « maquette / illustration / à compléter / IA » sur le site (choix validé). On n'invente pas de chiffres ni de coordonnées :
ce qui est inconnu est simplement absent. Liste des infos à obtenir : `lhullier/README.md`.

- Tech : HTML/CSS/JS sans dépendance (même approche qu'Alchimi), prêt Netlify. `lhullier/site/` = dossier à publier.
- Formulaire devis 4 étapes → Netlify Forms (`data-netlify`), ou autre service via `data-endpoint`. Mode démo en local / fichier unique.
- Palette : ardoise #263746, blanc cassé #F7F7F4, béton #D9DEDF, cuivre #B77A50 (accent discret), anthracite #20262B. Polices Manrope + Inter.
- Photos : Unsplash + images « avant » du comparateur générées par IA (Treg, Gemini). À remplacer par de vrais chantiers avant mise en ligne.
- Après modif : `python3 tools/build-preview.py` (refait `envoi/Lhullier-Construction.html` + zip), puis `node tools/check.js` (serveur sur 8765).
- Photos : déposer dans `photos-sources/` puis `python3 tools/optimiser-images.py`.
- Ne pas publier en artefact (nom d'une vraie entreprise). Infos à obtenir du dirigeant : voir `lhullier/README.md`.
- Infos réelles intégrées : tél. 07 72 77 69 98 / 02 31 91 40 33, lhullier.construction@gmail.com, 51 av. de la République 14800 Deauville,
  siège Hotot-en-Auge, SAS SIREN 842 037 806, créée 2018, 10-19 salariés, métiers maçons/carreleurs/plaquistes, rénovation et taille de pierre.
- Logo réel : bouclier « L C » (redessiné en SVG cuivre). Prestations : Construction et maçonnerie, Rénovation et taille de pierre, Carrelage, Plâtrerie.

## Maquette ÉCUME (`ecume/`) : boutique meubles & déco, marque fictive

Demande : refaire chokdeauville.com en mieux avec 3D + animations souris/toucher. Chok Deauville présente des signes de
fausse boutique (59 meubles tous entre 81 et 115 €, annonces copiées de sites US, aucun SIREN). L'utilisateur a choisi
de faire la démo sous une marque fictive : ne rien reprendre de Chok. Footer : « Marque fictive, site de démonstration ».
- Fauteuil 3D procédural (Three.js 0.160.0 via jsDelivr, module inline dans index.html pour marcher en double-clic) + configurateur tissu/pieds.
- Palette : ivoire #f7f3ec, sable #ece3d4, encre #1c2630, terracotta #b85c38. Polices Fraunces (titres) + Inter.
- Après modif : `python3 tools/build.py` (fichier unique + zip du dossier site), `node tools/check.js` (serveur sur 8766, `npm install` avant).

## Maquette L'Optique des Planches (`optique/`) : opticienne réelle, Deauville

Laurène, opticienne indépendante, 174 av. de la République 14800 Deauville, 02 31 81 61 94, optiquedesplanches@gmail.com,
Insta @optiquedesplanchesdeauville. Demande : site « grand magasin de lunettes », choisir sa paire parmi les marques, 3D et animations légères.
- Textes, services, avis, photos de la boutique repris de son site. **Catalogue de 24 montures (marques, prix) inventé** : à valider.
- Hublot sur la mer + lunettes 3D procédurales (Three.js inline, CDN). Montures du catalogue dessinées en SVG (fonction `glassesSVG`).
- Palette : ivoire #faf7f2, sable #f1e7d6, encre #16202a, bleu canard #2f6a80, corail #e0693b. Polices Instrument Serif + Jost.
- Après modif : `python3 tools/build.py`, `node tools/check.js` (serveur sur 8767, `npm install` avant).

## Site Chez Vika (`vika/`) : épicerie fine slave, Touques — forte possibilité de vente

16 place Lemercier 14800 Touques, 06 28 50 20 28, Facebook /chezvika, site existant chezvika.fr (inaccessible depuis la session).
Brief détaillé de l'utilisateur, réalisé par **KL STUDIO** (signature obligatoire en pied de page). Style biélorusse discret.
- Stack demandée : React + TypeScript + Tailwind + Vite, accueil pré-rendu (SSR au build). Contenu dans `src/content.ts`.
- Touche slave : broderie рушнік en point de croix (`Ornament`), 3 matriochkas SVG qui se balancent au toucher, mot d'accueil biélorusse.
- **V2 validée par l'utilisateur (« pousse la 3D et les animations, classe, tendance 2026 »)** : section `Scrolly` épinglée,
  6 matriochkas 3D emboîtées (`src/three/dolls.ts`, Three.js 0.160.0 en dépendance npm, chargé à part) qui s'ouvrent au défilement,
  une spécialité par poupée ; chronologie partagée `src/lib/timeline.ts`. Terrasse arche → plein écran, galerie horizontale,
  curseur maison, grain, bandeau. Classes `motion` / `webgl` posées dans `<head>` ; sans elles, mise en page classique.
- Palette imposée : crème #F5F0E7, brun #40342B, olive #73765B, blanc cassé #FCFAF6 (+ rouge brique #9C3D2E en touches). Cormorant Garamond + Inter.
- Ne rien inventer : pas de prix, produits précis, avis, certifications, histoire perso. Horaires repris de chezvika.fr, à confirmer.
- Photos Pexels (images.pexels.com autorisé), à remplacer par les vraies. Carte Google chargée sur clic seulement.
- Après modif : `npm run build && npm run build:single`, `npm run check` (serveur 8768 sur dist), recopier `dist-single/index.html` vers `envoi/Chez-Vika-Signature.html` et refaire le zip. `envoi/Chez-Vika-Essentiel.html` = version simple (v1, commit a0e597d), proposée en 1er choix dans le mail.
