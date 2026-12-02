# Mémoire du projet

Répondre en français, tutoiement, court et direct.

## Vidéos TikTok IA (`tiktok-ia/`)

MVP perso d'un futur SaaS : niche → script Claude (`claude-opus-5-5`, JSON structuré) → voix ElevenLabs (with-timestamps,
sert aussi aux sous-titres) → images fal.ai FLUX schnell → montage FFmpeg 1080x1920 (zoom lent + sous-titres ASS).
- Next.js 16 + Supabase (auth email/Google, `proxy.ts` rafraîchit la session). Base : `supabase/schema.sql`
  (RLS par utilisateur, colonnes écrites par le worker seul, limite 5/24 h par trigger, file `prendre_video()` en skip locked).
- 2 services Railway, même Dockerfile : site (`npm start`) et worker (`npm run worker`, relances, coûts, purge à 30 jours).
- Stripe (`lib/stripe.ts`) : Checkout, portail client, webhook `/api/stripe/webhook` qui relit l'abonnement chez Stripe
  et l'écrit dans la table `abonnements` (`supabase/002-abonnements.sql`). Le quota est vérifié par le trigger `limite_videos`.
  Formules dans `lib/plans.ts` : 19 € / 10, 45 € / 30, 99 € / 70 (calculées sur 0,60 € par vidéo).
- Séries + TikTok (`supabase/003-series-tiktok.sql`, `lib/tiktok.ts`, `lib/publication.ts`, `lib/email.ts`) : choix de l'utilisateur = option A
  avec C en secours. Vidéo créée 2 h avant le créneau, email « à valider », publication directe à l'heure après validation
  (écran `/publier/[id]` conforme aux règles TikTok), sinon brouillon dans la boîte TikTok. Emails Resend sur chaque échec.
  Jetons TikTok lisibles par le serveur seulement. `TIKTOK_AUDITE` débloque les visibilités publiques. Champ `is_aigc` non vérifié.
- Pages publiques : `/` vitrine, `/cgv`, `/confidentialite`, `/mentions-legales` (infos dans `lib/legal.ts`, champs À COMPLÉTER).
  Espace connecté sur `/app`. Règles d'accès dans `lib/routes.ts` (pages → /login?suivant=…, API → 401). `/compte` : export et suppression RGPD.
- Sécurité (voir `AUDIT.md`) : jetons TikTok chiffrés (`TOKENS_KEY`), routes privées via `lib/api.ts` (origine + session + erreurs JSON),
  logs JSON masqués (`lib/log.ts`), en-têtes HTTP (`next.config.ts`), 5 séries max, `/api/sante` + battement du worker (`004-sante-abus.sql`).
- Stats et admin (`006-stats-admin.sql`) : scope `video.list`, `tiktok_video_id` lu comme texte (19 chiffres), relevé horaire par le worker,
  vues sur `/app`. `/admin` réservé à `ADMIN_EMAILS` : `stats_admin()` (service_role seulement) + factures Stripe payées sur 30 j.
  Dossier d'audit TikTok prêt : `AUDIT-TIKTOK.md`. Champs `publicaly_available_post_id` et `view_count` non vérifiés (doc bloquée).
- `npm test` : montage, relances, coûts, pipeline et worker complets, Stripe, TikTok, séries, sécurité (dont build canari), RGPD, stats, admin, et SQL sur Postgres jetable.
  `npm run test:ecran` : iPhone virtuel avec un faux Supabase.
- Supabase en ligne : projet « TikTok vidéo automatique » (ref `ehqpkpnltdnjnyopqtzc`, eu-west-1). Migrations 001 à 006 appliquées
  et vérifiées le 2/12/2026 (RLS, buckets privés, droits des fonctions). Reste : site_url et redirections (attend le domaine Railway),
  SMTP Resend (limite par défaut : 2 emails/h), Google. Jeton d'accès Supabase passé par le chat : à supprimer après usage.
- Plan validé, dans l'ordre : 1) socle (fait) 2) qualité vidéo, avec personnages via image de référence (option A, choisie
  par l'utilisateur, ~0,55 $/vidéo), sous-titres animés, musique (MP3 déposés dans Supabase), accroche, template par niche,
  régénération d'une scène (FAIT : `005-qualite.sql`, template par niche dans `lib/niches.ts`, personnage par user+niche dans la table
  `personnages`, Kontext avec repli sur schnell, sous-titres karaoké, accroche 2 s, musique du bucket `musique`, `refaire_scene()` 5 fois max)
  3) TikTok (fait, avec les séries).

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
