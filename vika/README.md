# Chez Vika : site vitrine (KL STUDIO)

Épicerie fine slave et d'Europe de l'Est, 16 place Lemercier, 14800 Touques · 06 28 50 20 28.
Stack : React 18 + TypeScript + Tailwind CSS 3 + Vite 5. Accueil pré-généré au moment du build (référencement : Google lit le contenu sans JavaScript).

## Contenu : un seul fichier à modifier
`src/content.ts` : textes, catégories, galerie, **horaires**, adresse du service de formulaire, champs des mentions légales.

### Sources des informations
- **Vérifiées** (site chezvika.fr et page Facebook, via recherche) : nom, adresse, téléphone, catégories (conserves, boissons,
  charcuteries, fromages, épices, plats congelés), cornichons Malossol et sprats, terrasse couverte (thé, café, limonade, bière).
- **Horaires** : ceux affichés sur chezvika.fr (lundi 16h-20h, mardi-jeudi 10h-13h / 16h-20h, vendredi-samedi 10h-13h / 16h-20h30,
  dimanche fermé). Les sources varient légèrement : **à confirmer** avec la commerçante.
- **Texte « L'esprit »** : rédigé pour présenter le lieu, sans histoire personnelle. À valider.
- **Photos** : Pexels (licence libre, usage commercial autorisé). À remplacer par les photos de la boutique.
- **Aucun** prix, produit précis inventé, avis client ni certification.

## Ce que fait le site (version 2 : 3D et animations)
- **Le concept : les poupées gigognes.** Six matriochkas laquées en 3D (Three.js, peintes en code : visage, foulard, tablier fleuri,
  liserés dorés). Au défilement, la grande poupée « Chez Vika » s'ouvre, la suivante en sort, et ainsi de suite :
  chaque poupée révèle une spécialité, avec sa photo en arche. La caméra se rapproche à chaque fois, le fond change de teinte.
  Navigation par poupée en bas de l'écran. La poupée suit la souris, tourne au glisser (souris ou doigt), se balance au toucher.
- Titre qui apparaît mot à mot, bandeau défilant (mots biélorusses et français), broderie рушнік qui se « brode » à l'écran,
  matriochkas 2D qui se balancent, curseur maison (« Tourner », « Voir », « Glisser »), boutons aimantés, grain de papier.
- L'expérience : la photo de la terrasse passe d'une arche au plein écran au défilement, puis les 4 promesses apparaissent dessus.
- Galerie : défilement horizontal piloté par le défilement vertical (ordinateur), au doigt sur mobile ; visionneuse plein écran.
- Infos pratiques : statut « Ouvert / Fermé » en direct (aussi dans l'en-tête), jour courant, itinéraire, carte Google sur clic.
- Contact : bouton d'appel, formulaire validé (Netlify Forms), barre « Appeler / Itinéraire » fixe sur mobile.
- Accessibilité : avec « réduire les animations » ou sans WebGL, le site passe en mise en page classique, tout le contenu reste là.
- Pages légales (champs entre crochets à compléter) et signature « Site réalisé par KL STUDIO ».

## Commandes
```bash
npm install
npm run dev            # développement sur http://localhost:5173
npm run build          # site de production dans dist/ (vérif TypeScript + pré-rendu)
npm run build:single   # fichier unique dist-single/index.html (images allégées), à envoyer par e-mail
npm run test:hours     # test du calcul ouvert / fermé
python3 -m http.server 8768 -d dist & npm run check -- /tmp   # test complet navigateur (ordinateur, iPhone, fichier unique)
python3 scripts/images.py   # après avoir remplacé une photo dans photos-sources/ (même nom)
```

## Mise en ligne (Netlify)
1. Netlify → Add new site → Import from Git (dossier de base `vika`, commande `npm run build`, dossier publié `dist`),
   ou « Deploy manually » en glissant le dossier `dist/`.
2. Forms → activer la détection des formulaires, puis Form notifications → e-mail de la boutique.
3. Domaine : chezvika.fr existe déjà. Le pointer vers Netlify (la balise canonical, robots.txt et sitemap.xml l'utilisent).

## Fichiers envoyés (`envoi/`)
- `Chez-Vika-Signature.html` : version 3D en un fichier (1,3 Mo, marche sans internet). `Chez-Vika-Essentiel.html` : version simple (800 Ko).
- `Chez-Vika-site.zip` : le dossier `dist/` prêt à publier.
- `Email-Chez-Vika.txt` : mail de prospection.
