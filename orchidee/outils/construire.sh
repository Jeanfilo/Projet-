#!/usr/bin/env bash
# Reconstruit tout depuis source.html : à lancer après chaque modification (depuis le dossier orchidee/)
#  - index.html            : fichier unique (photos + polices intégrées), 3D via jsDelivr -> pour l'aperçu / l'envoi par email
#  - envoi/                : copie + zip de index.html
#  - en-ligne/             : dossier à glisser sur Netlify (3D hébergée avec le site, aucun service tiers)
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -I outils/build.py source.html index.html photos
cp index.html envoi/LOrchidee-Conciergerie.html
(cd envoi && rm -f LOrchidee-Conciergerie.zip && zip -q LOrchidee-Conciergerie.zip LOrchidee-Conciergerie.html)
sed 's#https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js#./three.module.min.js#' index.html > en-ligne/index.html
grep -q '"three":"./three.module.min.js"' en-ligne/index.html || { echo "importmap non remplacée" >&2; exit 1; }
! grep -q 'jsdelivr' en-ligne/index.html || { echo "jsdelivr encore présent" >&2; exit 1; }
(rm -f envoi/Site-en-ligne-Netlify.zip && zip -qr envoi/Site-en-ligne-Netlify.zip en-ligne)
echo "OK : index.html, envoi/, en-ligne/ (+ envoi/Site-en-ligne-Netlify.zip)"
