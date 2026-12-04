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

## Site L’Orchidée Conciergerie (`orchidee/`)

Conciergerie de locations saisonnières, Deauville & alentours (ex-maquette « Clé Fleurie », renommée).
Contact : 06 27 31 09 23 · theoleolivier@gmail.com. Slogan carte : « Ménage · Entretien · Maison & sécurité ».
**Uniquement conciergerie** : pas de section ni de mention « gardiennage » / « deux métiers ».
- `source.html` : le site avec `{{nom-photo}}` à la place des images. Modifier celui-ci.
- `index.html` : version finale, fichier unique (photos en base64). Régénérer après chaque modif de `source.html`
  (script de build : remplace `{{x}}` par `photos/x.jpg` en pleine résolution, JPEG 84), puis recopier vers
  `envoi/LOrchidee-Conciergerie.html` et refaire le zip.
- `logo.svg` : orchidée au trait (redessinée d'après leur carte), inline dans la nav à gauche du nom.
- `photos/` : chambre verte, rose, bleue, cuisine (montage IMG_1154) + jardin (2ᵉ montage). Retirées à la demande : chambre mansardée (doublon), piscine. Galerie : 3 chambres, puis cuisine (large) + jardin. Pas d'agrandissement au clic (retiré à la demande). Titre : « Des intérieurs et extérieurs prêts à vous accueillir. » Pas de loading="lazy" (inutile en base64).
- Polices Fraunces + Inter intégrées en base64 dans `source.html` (plus de Google Fonts). Favicon = logo orchidée (SVG data URI). Seule ressource externe : Three.js (jsDelivr).
- QA finale OK (ordi, iPad Mini, iPhone 13, iPhone SE, Pixel 5) : 0 erreur, 0 lien cassé, 0 débordement.
- Hero : passage jour→nuit raccourci (#hero 170vh). Sur mobile la maison se cale automatiquement entre la barre du haut et le texte (fonction resize, rM).
- Sections : hero 3D jour/nuit, Services (accueil / ménage & entretien / gestion Airbnb), Logements (galerie), Suivi (compte rendu), Méthode, Secteur, Avis (`#avis`, 4 avis propriétaires fournis par l'utilisateur), Contact.
- Ne jamais inventer d'avis : uniquement ceux fournis par l'utilisateur.
- Mise en ligne : Netlify (hébergement) + domaine chez OVHcloud. Tout reconstruire avec `orchidee/outils/construire.sh` après chaque modif de `source.html`.
  `en-ligne/` = dossier à glisser sur Netlify (index.html + three.module.min.js local : zéro service tiers). `envoi/Site-en-ligne-Netlify.zip` = ce dossier zippé.
  `index.html` / `envoi/LOrchidee-Conciergerie.html` = aperçu fichier unique (3D via jsDelivr, OK pour montrer par email).
- Formulaire de devis (champs prénom, nom, email, tél., type de bien, commune, message) : Netlify Forms (form name="devis", data-netlify, honeypot bot-field, POST AJAX sur "/"). Si échec : mailto pré-rempli.
  À faire dans Netlify : activer la détection des formulaires + notification email vers theoleolivier@gmail.com. Ne marche qu'une fois en ligne.
- Pages légales : `<dialog id="mentions">` et `<dialog id="confidentialite">`, liens en pied de page + sous le formulaire.
  SIRET 992 357 046 00034 (vérifié). Pas de médiateur pour l'instant (obligatoire si clients particuliers).
  Hébergeur rempli (Netlify, Inc., 101 2nd Street, Suite 575, San Francisco, CA 94105 — adresse du contrat Netlify, netlify.com non joignable d'ici) + registrar OVH SAS.
  Éditeur : Theole Thierry, EI micro-entreprise, 15 rue Jules Verne 14160 Dives-sur-Mer, TVA non applicable 293 B, sans salarié, pas d’encaissement de loyers. Médiateur : phrase neutre « coordonnées ici dès la fin de l’adhésion en cours » (plus de `.todo`), à remplacer par le vrai médiateur dès réception.
  Avis : mention d'information loyale (L111-7-2 / D111-17 Code conso) sous la section.
- `devis/` : 2 versions sans nom. `Devis-site-internet-remise.pdf` = celle à signer (490 € − remise 100 € = 390 €, domaine ~10 €/an à la charge du client, remise valable jusqu'au 2/01/2027). Devis générique (490 € total, 7 lignes, TVA non applicable 293 B, paiement 100 % à la commande). Source `devis-site.html` → `Devis-site-internet.pdf` (Playwright, 1 page A4).
- Ne pas publier en artefact (vrai commerce). Reste à faire : insérer le médiateur (CM2C/Médicys) quand Théo l’a, autres photos éventuelles. Garder « nous » (validé).
