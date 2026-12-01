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

## Ce que fait le site
- Accueil : composition de 3 photos, titre, boutons « Découvrir la boutique » et « Nous trouver ». Mot d'accueil en biélorusse.
- Touche slave discrète : bande de broderie biélorusse (рушнік) en point de croix entre les sections, 3 matriochkas dessinées
  aux couleurs du site qui se balancent quand on les touche. Rien d'autre : pas de surcharge.
- Spécialités (5 catégories en mosaïque), L'esprit, L'expérience (découverte, conseils, dégustation, terrasse).
- Galerie avec visionneuse plein écran (flèches, clavier, glisser au doigt).
- Infos pratiques : statut « Ouvert / Fermé » calculé à l'heure de Paris, jour courant mis en avant, itinéraire,
  carte Google chargée seulement sur clic (pas de cookie tiers sans accord).
- Contact : bouton d'appel, formulaire validé (Netlify Forms), barre « Appeler / Itinéraire » fixe sur mobile.
- Pages : mentions légales, confidentialité, cookies (champs entre crochets à compléter, rien d'inventé).
- Signature « Site réalisé par KL STUDIO » dans le pied de page.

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
- `Chez-Vika.html` : tout le site en un fichier (800 Ko), formulaire en démonstration.
- `Chez-Vika-site.zip` : le dossier `dist/` prêt à publier.
- `Email-Chez-Vika.txt` : mail de prospection.
