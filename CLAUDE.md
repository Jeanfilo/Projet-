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

## Tutos vidéo clients (`tutos-clients/`)

2 vidéos verticales 9:16 (motion design + voix off + bruitages) pour les futurs clients sites internet :
1. `out/Tuto-1-Compte-Netlify.mp4` : créer son compte Netlify et envoyer ses accès.
2. `out/Tuto-2-Nom-de-domaine-OVH.mp4` : acheter son domaine chez OVHcloud et me nommer contact technique.

### Points validés par la recherche (décembre 2026)
- Netlify Free = 1 seul Team Owner, pas d'invitation possible. La vidéo fait donc : mot de passe unique →
  accès envoyés en privé → le client change son mot de passe (« Forgot password ») une fois le site en ligne.
- OVH : le client reste propriétaire et me nomme **contact technique** (Gestion des contacts → ••• →
  Modifier les contacts), puis accepte l'e-mail de confirmation. Pas besoin de son mot de passe.

### Fabrication (tout dans `build/`, lancer depuis `build/`, `export NODE_PATH=/opt/node-tools/node_modules`)
- Textes voix : `scripts/1-netlify.txt`, `scripts/2-ovh.txt` (repères `{cue}` utilisés par les animations).
- Voix : Gemini TTS via Treg, voix « Achird » (`audio/voix-*-netlify|ovh.wav` = brut payant, ne pas perdre).
- `python3 align.py ../scripts/1-netlify.txt ../audio/voix-1-netlify.wav ../audio/voix-1-edit.wav timing-1.json` : calage mots + pauses.
- Scènes : `engine.js/css/html` (moteur GSAP image par image) + `v1.js` / `v2.js`.
- `node render.js N stills 10,20` (contrôle) · `node render.js N sfx` · `node render.js N video [t0] [t1]`.
- `python3 audio.py ../audio/voix-N-edit.wav timing-N-sfx.json DUREE ../audio/mix-N.wav` : musique lo-fi + bruitages synthétisés (aucun son sous licence).
- Mux final : ffmpeg `volume=+4.8dB` (V1) / `+3.6dB` (V2) puis `alimiter=limit=0.76` → ≈ −14 LUFS.

### Reste à faire / à vérifier
- Écouter la prononciation de la voix (pas vérifiable de mon côté). Plus de crédit Treg pour refaire la voix sans recharge.
- Écrans recréés de mémoire (sites réels inaccessibles) : libellés à comparer avec les vrais Netlify / OVH.
- Placeholders : « Ton webdesigner », toi@exemple.fr, ta-boutique.fr, Camille M., identifiant ab12345-ovh.
