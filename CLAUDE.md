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
1. Accueil : pastille en verre « ALCHIMI Deauville » (ALCHIMI en orange, couleur du logo : seule exception au « pas d'orange »),
   titre « Le style, version Deauville. » (« version Deauville. » en taupe ; « Pas comme ailleurs. » refusé : « nul »),
   objet 3D au centre qui change toutes les 3,2 s (hoodie, sac, peluche, sneaker) avec légende « 01 — Homme »…,
   4 vraies photos inclinées, bouton Découvrir en verre bleuté. La 3D vit UNIQUEMENT dans l'accueil (canvas dans `.hero`),
   s'arrête quand l'accueil sort de l'écran ; sur téléphone seul l'objet central s'affiche.
2. Collections (`#collections`) : 4 cases avec photo (Homme = t-shirts Les Deux, Femme = manteaux, Sneakers = Samba,
   Enfant = rendu 3D de la peluche sur fond rose). Photos reprises des cadres de l'accueil (`TILE_PIC`), un clic filtre le shop.
   (L'ancienne longue animation au scroll a été supprimée à la demande de l'utilisateur : trop longue.)
3. Shop (`#shop`) : 8 cartes, filtres Tout/Homme/Femme/Enfant/Sneakers/Maison (message « arrivent en boutique » si vide).
   Photos vides pour l'instant : elles se chargent depuis `photos/shop-1.jpg` … `shop-8.jpg`. Liste `PRODUCTS`.
   Badges en verre blanc : « Nouveau » texte noir, « Coup de cœur » texte rose ; onglet actif des filtres en noir.
4. Marques (`#marques`, fond clair) : Adidas, Obey, Patagonia, The North Face, Pyrenex, The Cold Wave, Les Deux, Puraai. Liste `BRANDS`.
   Logo en filigrane dans le coin de chaque case : vrais logos pour Adidas et The North Face (`LOGOS`, Simple Icons CC0),
   monogramme pour les autres en attendant leurs logos.
5. Vu sur Insta (`#insta`) : 6 vraies photos recadrées depuis leur Instagram (liste `INSTA`, base64).
6. 3 étapes (`#commander`) : cartes en verre + icônes 3D (loupe, bulle, sac).
7. Boutique (`#boutique`) : cadre en verre adresse / horaires / Instagram + bloc noir itinéraire (bouton blanc).
8. Pied de page : © + adresse + horaires.

### Choix validés par l'utilisateur (ne pas revenir dessus sans demande)
- Police Sora ExtraBold partout. Fond blanc cassé `#f6f4ef`.
- PAS D'ORANGE dans le site (refusé : « ça fait Bouygues / Orange télécom »). Seuls le logo et le mot ALCHIMI de la pastille restent orange.
- PAS DE VERT sur les textes non plus (refusé : « pas joli »). Mots en couleur des titres (« ailleurs. », « shop »…) en taupe `#a3998c`.
  Badge « Nouveau » en noir, « Coup de cœur » en rose `#d9487a`. Touches très légères de rose (fond Insta, case Enfant).
- Après l'accueil : site épuré, noir + blanc cassé + ces touches. Plus de section violette ni de fonds très colorés.
- 3 étapes : comme avant (cartes en verre sur lueur de couleur), violet / vert / rose, icônes 3D aux mêmes couleurs.
- Effet verre « Apple » sur : bouton Instagram, barre de navigation mobile du bas, Découvrir (teinte bleue), cadre adresse, badges du shop.
- Bloc « Les nouveautés partent vite » en noir, « Très vite. » en taupe clair, bouton Itinéraire blanc.
- Objets 3D de l'accueil : hoodie violet, sac BLEU, peluche rose, sneaker blanche, étoiles jaune et rose.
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
- Aucun article Enfant au shop pour l'instant (le filtre affiche un message d'attente).
- Logos de Obey, Patagonia, Pyrenex, The Cold Wave, Les Deux, Puraai à recevoir de l'utilisateur (captures) : introuvables
  dans les banques libres (simple-icons toutes versions, iconify). Ne pas les redessiner de mémoire. Monogrammes en attendant.
- Noms d'articles devinés d'après les photos : à valider avec Alchimi.
- Email d'Alchimi inconnu (pour le brouillon Gmail avec pièce jointe).
