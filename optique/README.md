# L'Optique des Planches : maquette « grand magasin de lunettes »

Refonte de optiquedesplanches.com (opticienne indépendante, Laurène, 174 avenue de la République, 14800 Deauville,
02 31 81 61 94, optiquedesplanches@gmail.com, Instagram @optiquedesplanchesdeauville).

## Repris de son site (réel)
Textes « Boutique » et « Verres » (Essilor, Novacel), services (2e et 3e paire, ajustages, tiers payant, American Express,
lentilles, contrôle de vue avec sa mention obligatoire, garanties 3 mois / 2 ans, basse vision), les 3 avis clients,
les univers Femme / Homme / Enfant / Solaire, ses photos (boutique, coin enfants, mer), coordonnées et réseaux.

## Inventé pour la maquette (à valider avec Laurène)
- **Les 24 montures du catalogue** : marques, modèles, coloris et prix sont indicatifs. Son site ne liste pas ses marques.
- Le monogramme « œil » et la mise en forme du nom (son vrai logo est un « OP » en forme d'œil).
- Photos Unsplash : portraits Femme / Homme, solaires face à la mer, lunettes sur un livre.

## Ce que fait la page
- Hublot sur la mer avec une paire de lunettes 3D légère (Three.js 0.160.0 via jsDelivr, ~150 lignes inline) :
  elle suit la souris, tourne au doigt, flotte doucement ; Optique / Solaire et 4 coloris en direct.
- Catalogue : recherche, Femme / Homme / Enfant, type, 7 formes, 13 marques, budget, tri ; transitions douces.
  Chaque monture est dessinée en vectoriel (aucune photo à charger) et change de coloris au clic.
- « Mon essayage » : jusqu'à 5 montures gardées sur l'appareil, barre en bas d'écran, liste dans le formulaire de rendez-vous.
- Sur mobile : filtres dans un panneau qui monte du bas.
- Formulaire de rendez-vous en démonstration (aucun envoi).

## Fichiers et commandes
- `site/` : le site. `envoi/Optique-des-Planches.html` (fichier unique) et `.zip` (dossier site seul).
- `python3 tools/images.py` (photos), `python3 tools/build.py` (fichier unique + zip).
- Tests : `npm install`, `python3 -m http.server 8767 -d site &`, `node tools/check.js /tmp`.
- Catalogue : liste `PRODUCTS` en haut de `site/assets/js/main.js`.
