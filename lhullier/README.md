# Site LHULLIER CONSTRUCTION : maquette commerciale

Site vitrine one-page (HTML, CSS et JavaScript sans dépendance), prêt pour Netlify.
Version présentable : aucune mention « maquette », « illustration » ou « à compléter » n'apparaît sur le site.
Les photos restent des photos Unsplash et des montages avant/après : **à remplacer par les vrais chantiers avant la mise en ligne**.

## Fichiers

| Chemin | Rôle |
|---|---|
| `site/` | **Le site à publier** (c'est ce dossier qu'on dépose sur Netlify) |
| `site/index.html` | La page : accueil, entreprise, prestations, réalisations, avant/après, méthode, devis, contact |
| `site/assets/css/style.css` | Styles (couleurs et polices en haut du fichier, dans `:root`) |
| `site/assets/js/main.js` | Menu mobile, filtres, agrandissement, comparateur, formulaire en 4 étapes |
| `site/assets/img/` | Images WebP optimisées |
| `site/mentions-legales.html`, `site/confidentialite.html` | Pages légales (modèles à compléter) |
| `site/merci.html` | Page de confirmation si JavaScript est désactivé |
| `site/robots.txt`, `site/sitemap.xml`, `site/favicon.svg` | SEO et icône |
| `envoi/Lhullier-Construction.html` + `.zip` | Version « fichier unique » à envoyer au dirigeant (formulaire en mode démo) |
| `photos-sources/` | Photos d'origine (avant conversion) |
| `tools/optimiser-images.py` | Convertit `photos-sources/` en WebP et met à jour les tailles dans `index.html` |
| `tools/build-preview.py` | Refait le fichier unique `envoi/` |
| `tools/check.js` | Test automatique dans un navigateur (ordinateur, iPhone 13, iPhone SE) |

## Tester

```bash
cd lhullier
python3 -m http.server 8765 -d site      # puis ouvrir http://localhost:8765
node tools/check.js /tmp                 # (dans un 2e terminal) tests automatiques + captures
```

Sans serveur : double-cliquer sur `envoi/Lhullier-Construction.html`.
En local, le formulaire passe en **mode démonstration** : il affiche la confirmation mais n'envoie rien.

## Publier sur Netlify

1. Créer un compte sur netlify.com.
2. **Add new site → Deploy manually**, puis glisser-déposer le dossier `site/`.
   (Ou relier le dépôt GitHub : *Base directory* `lhullier/site`, pas de commande de build.)
3. **Site configuration → Forms** : activer la détection des formulaires (*Enable form detection*), puis redéployer.
   Le formulaire « devis » apparaît après le premier envoi.
4. **Forms → Form notifications → Add notification → Email notification** : saisir l'e-mail de l'entreprise.
   Chaque demande de devis arrive alors par e-mail, photos jointes (lien de téléchargement).
5. **Domain management** : brancher le nom de domaine (ex. lhullier-construction.fr), puis remplacer
   `lhullier-construction.netlify.app` dans `index.html` (balise canonical), `robots.txt` et `sitemap.xml`.
6. Faire un envoi test depuis le site en ligne et vérifier la réception de l'e-mail.

Limites de Netlify Forms (offre gratuite) : 100 demandes par mois, 10 Mo de fichiers par mois, 8 Mo par envoi.
Les photos sont réduites dans le navigateur (1600 px, JPEG) avant l'envoi pour rester sous ces limites.

**Autre service que Netlify** (Formspree, Getform…) : mettre l'adresse fournie par le service dans l'attribut
`data-endpoint=""` du formulaire (`index.html`). Vérifier que l'offre choisie accepte les fichiers joints.

## Remplacer les contenus

- **Téléphone** : remplacer `tel:+33XXXXXXXXX` (3 liens : devis, contact, barre mobile) par le vrai numéro.
- **E-mail, adresse** : à ajouter dans la section Contact et le pied de page une fois connus.
- **Domaine** : remplacer `lhullier-construction.netlify.app` dans `index.html`, `robots.txt` et `sitemap.xml`.
- **Photos** : déposer la vraie photo dans `photos-sources/` sous le même nom (ex. `real-1.jpg`), puis
  `python3 tools/optimiser-images.py`.
- **Avant / après** : deux photos prises **du même endroit** : `ba-<nom>-avant.jpg` et `ba-<nom>-apres.jpg`.
- **Réalisations** : copier un bloc `<li class="project">` dans `index.html` et changer `data-cat`, l'image et les textes.
- **Mentions légales** : ajouter forme juridique, capital, siège, SIRET, RCS, TVA, téléphone, e-mail, directeur de la publication, assurance décennale.
- **Données structurées** (`<script type="application/ld+json">` dans `index.html`) : n'y ajouter que des infos vérifiées
  (téléphone, adresse, zone d'intervention, site, logo).

## Informations à obtenir du dirigeant

1. Téléphone, e-mail, adresse du siège.
2. Communes et zone d'intervention réelles.
3. Liste exacte des prestations (les 4 cartes sont des propositions).
4. Présentation : histoire, année de création, équipe, façon de travailler.
5. Qualifications, labels, assurances (décennale) : uniquement s'ils existent.
6. Photos de vrais chantiers (avec commune et type de travaux), dont des paires avant/après prises du même angle.
7. Mentions légales : forme juridique, capital, SIRET, RCS, TVA, directeur de la publication.
8. Logo existant éventuel (sinon le logo typographique proposé ici).
9. E-mail de réception des demandes de devis et nom de domaine souhaité.
10. Durée de conservation des demandes (politique de confidentialité).

## Crédits

Photos d'illustration : Unsplash (licence Unsplash, usage commercial autorisé).
Images « avant » du comparateur : montages générés par IA à partir des photos « après », pour la démonstration uniquement.
