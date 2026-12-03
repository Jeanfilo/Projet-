# Mémoire du projet

Répondre en français, tutoiement, court et direct.

## Site conciergerie / gardiennage (`conciergerie/`)

Maquette v1, nom provisoire « Clé Fleurie » (inventé), Deauville / Trouville / Côte Fleurie. Conciergerie UNIQUEMENT (gardiennage retiré à la demande). Un seul fichier `conciergerie/index.html`.
- Hero : villa normande 3D en diorama (Three.js 0.160.0 via importmap), le scroll fait passer du jour au soir (fenêtres allumées = arrivée des voyageurs).
- Sections : Services (accueil / ménage & linge / entretien), suivi (état des lieux de sortie animé), méthode en 3 étapes, secteur (défilé des communes), contact (formulaire → mailto).
- Style sobre : Fraunces + Inter, fond `#f4f1ea`, encre `#16213a`, accent `#2f5d62`.
- En ligne (privé) : https://claude.ai/artifact/5WaWmKwvUop9PWzz9PRGyz (copie sans squelette html/head, titre « Clé Fleurie »).
- À remplacer : nom, téléphone `06 00 00 00 00`, email `contact@exemple.fr`.
- Devis : `conciergerie/devis/devis.html` → PDF `Devis-2026-001-site-conciergerie.pdf` (2 pages A4, prestations détaillées en puces, 490 € net, TVA non applicable, SIRET retiré à la demande).
  Champs surlignés jaune à remplir (prestataire, client). Regénérer le PDF avec Playwright `page.pdf` après modif.
