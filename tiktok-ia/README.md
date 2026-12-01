# Vidéos TikTok IA

Tu choisis une niche, la vidéo part dans une file d'attente, et un worker la fabrique en arrière-plan :
script (Claude), voix off (ElevenLabs), images (fal.ai), montage 1080x1920 sous-titré (FFmpeg).
Tu peux fermer la page. Chaque utilisateur ne voit que ses vidéos.

- **Site** (`npm start`) : connexion par email ou Google, choix des niches, historique, statut, coût, lecture.
- **Worker** (`npm run worker`) : prend les vidéos en attente, relance 3 fois en cas d'erreur
  (1 min puis 5 min d'écart), enregistre le coût réel de chaque appel API, supprime les fichiers après 30 jours.
- **Supabase** : comptes, base de données (`supabase/schema.sql`), fichiers vidéo privés.
- Limite : 5 vidéos par utilisateur sur 24 h (dans `supabase/schema.sql`, fonction `limite_videos`).

## 1. Supabase (5 min)

1. supabase.com → New project (région Europe, garde le mot de passe de la base quelque part).
2. **SQL Editor** → New query → colle tout `supabase/schema.sql` → **Run**.
   Puis, dans l'ordre, une requête par fichier : `002-abonnements.sql`, `003-series-tiktok.sql`, `004-sante-abus.sql`, `005-qualite.sql`, `006-stats-admin.sql`.
3. **Project Settings → API** : note l'URL du projet, la clé `anon` / publishable et la clé `service_role` / secret.
   La clé `service_role` donne accès à tout : elle ne va que dans le worker.
4. **Authentication → URL Configuration** : Site URL = `https://ton-domaine-railway`,
   Redirect URLs = `https://ton-domaine-railway/auth/callback**` (les `**` gardent la page de retour après connexion).

5. **Ton accès gratuit** (sans payer ta propre appli) : connecte-toi une fois, puis SQL Editor →
   `insert into abonnements (user_id, plan, quota, status, periode_debut, periode_fin) select id, 'pro', 1000, 'active', now(), now() + interval '10 years' from auth.users where email = 'ton@email.fr';`
   Sans abonnement actif, personne ne peut générer de vidéo : les inscriptions peuvent rester ouvertes.

### Connexion Google (optionnel, 10 min)

1. console.cloud.google.com → crée un projet → **APIs & Services → OAuth consent screen** (External, ton email).
2. **Credentials → Create credentials → OAuth client ID** → type *Web application*.
   Authorized redirect URI = l'URL indiquée dans Supabase → Authentication → Providers → Google (« Callback URL »).
3. Copie Client ID et Client secret dans Supabase → Authentication → Providers → Google → Enable.

## 2. Railway : 2 services depuis le même dépôt

Pour **chaque** service : Settings → Root Directory = `tiktok-ia`, Branch = la branche du code.

| Variable | Site | Worker |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✓ | ✓ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✓ | |
| `SUPABASE_SERVICE_ROLE_KEY` | ✓ (webhook Stripe) | ✓ |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | ✓ | |
| `STRIPE_PRICE_DECOUVERTE`, `STRIPE_PRICE_CREATEUR`, `STRIPE_PRICE_PRO` | ✓ | |
| `SITE_URL` (ex. `https://ton-domaine`, sans / final ; sert aussi à refuser les requêtes d'autres sites) | ✓ | ✓ |
| `TOKENS_KEY` (chiffre les jetons TikTok, la même sur les 2 services) | ✓ | ✓ |
| `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET` | ✓ | ✓ |
| `TIKTOK_AUDITE` = `true` seulement après l'audit TikTok | ✓ | |
| `RESEND_API_KEY`, `RESEND_FROM` | | ✓ |
| `ADMIN_EMAILS` (tes emails, séparés par des virgules : accès à `/admin`) | ✓ | |
| `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`, `FAL_KEY` | | ✓ |

- **Site** : le service existant. Supprime l'ancienne variable `APP_PASSWORD`. Networking → Generate Domain.
- **Worker** : New → GitHub Repo → même dépôt → Settings → **Custom Start Command** = `npm run worker`. Pas de domaine.

Options du worker : `ELEVENLABS_VOICE_ID` (autre voix), `ELEVENLABS_USD_PAR_CARACTERE`
(par défaut 0,000167 $, abonnement Starter) pour que le coût affiché colle à ton abonnement.

Générer `TOKENS_KEY` (garde-la dans un gestionnaire de mots de passe) :
`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
Sans Node sous la main, je peux la générer pour toi, mais elle passerait alors par la conversation.

## 3. Stripe (commence en mode Test)

1. dashboard.stripe.com → active le **mode Test** (interrupteur en haut).
2. **Catalogue de produits** → crée 3 produits, chacun avec un prix **récurrent mensuel en EUR** :
   Découverte 19 €, Créateur 45 €, Pro 99 €. Copie chaque identifiant `price_…` dans la variable correspondante.
3. **Développeurs → Clés API** : la clé secrète `sk_test_…` → `STRIPE_SECRET_KEY`.
4. **Développeurs → Webhooks → Ajouter une destination** : URL `https://ton-domaine/api/stripe/webhook`, événements
   `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`. Le secret `whsec_…` → `STRIPE_WEBHOOK_SECRET`.
5. **Paramètres → Facturation → Portail client** : active la mise à jour de la carte, l'historique des factures,
   l'annulation (« à la fin de la période ») et le changement de formule entre les 3 produits.
6. **Paramètres → Facturation → Abonnements et e-mails** : active les **relances intelligentes** (Smart Retries)
   et les e-mails de paiement échoué. Après les relances, choisis « annuler l'abonnement ».
7. **Paramètres → Détails publics** : URL des conditions d'utilisation = `https://ton-domaine/cgv` (obligatoire pour la case
   « J'accepte les CGV » au paiement).
8. Teste avec la carte `4242 4242 4242 4242` (date future, n'importe quel code). Carte refusée : `4000 0000 0000 0341`.
9. Quand tout marche : refais les étapes 2 à 7 en mode Live et remplace les variables.

Paiement échoué : la génération se met en pause tout de suite, l'utilisateur voit une alerte avec un bouton
pour changer de carte, et Stripe relance le paiement tout seul. Annulation : l'abonnement reste actif
jusqu'à la fin de la période payée.

## 4. TikTok et séries

**Portail développeur** (developers.tiktok.com → Manage apps) :
1. Crée une appli Web. Renseigne l'URL du site, les URL des CGU et de la politique de confidentialité (pages à créer).
2. Ajoute **Login Kit** avec l'URL de redirection `https://ton-domaine/api/tiktok/callback` (exactement `SITE_URL` + ce chemin).
3. Ajoute **Content Posting API** et active **Direct Post**. Autorisations : `user.info.basic`, `video.publish`, `video.upload`.
4. **Sandbox** : ajoute ton compte TikTok comme utilisateur de test, pour tester avant l'audit.
5. Copie Client key et Client secret dans `TIKTOK_CLIENT_KEY` et `TIKTOK_CLIENT_SECRET`.

**Avant l'audit** : les posts sont forcément en « Moi uniquement », ton compte TikTok doit être **privé**,
et 5 utilisateurs maximum peuvent publier par 24 h. L'appli ne propose donc que « Moi uniquement ».
Après l'audit, mets `TIKTOK_AUDITE=true` : toutes les visibilités deviennent possibles.

**Comment marche une série** : une vidéo par jour à l'heure choisie (heure de Paris).
1. 2 h avant, le worker crée la vidéo (quota et abonnement vérifiés ; sinon, email « créneau sauté »).
2. Vidéo prête : email « valide-la » avec le lien vers l'écran de validation (aperçu, légende, visibilité, consentement).
3. Validée : publiée à l'heure pile. Pas validée à temps : envoyée en **brouillon** dans la boîte TikTok, plus un email.
4. Échec de génération ou de publication : email avec le lien pour réessayer.

Toutes les vidéos sont marquées « contenu généré par IA » (`is_aigc`). Ce nom de champ n'a pas pu être vérifié
dans la doc TikTok : à contrôler au premier vrai post en Sandbox.

**Emails** : resend.com → API Keys → `RESEND_API_KEY`. Pour écrire à d'autres adresses que la tienne, ajoute ton
domaine dans Resend → Domains, puis `RESEND_FROM` = `Vidéos TikTok IA <noreply@ton-domaine>`. Sans clé, l'appli marche,
mais n'envoie pas d'emails.

## 5. Pages publiques, RGPD, surveillance

- `/` vitrine (exemples, prix, FAQ), `/mentions-legales`, `/cgv`, `/confidentialite` : **remplis `lib/legal.ts`** avant d'ouvrir.
  URL de la politique de confidentialité à donner à TikTok : `https://ton-domaine/confidentialite` ; conditions : `https://ton-domaine/cgv`.
- `/compte` : export de toutes les données (JSON) et suppression du compte (abonnement arrêté, TikTok révoqué, tout effacé).
- `/api/sante` : 200 si la base répond et si le worker s'est signalé il y a moins de 3 min, sinon 503. Branche-le sur
  UptimeRobot ou Better Stack (gratuits) avec une alerte par email. Ne le mets pas en « healthcheck » Railway du site :
  une panne du worker bloquerait le déploiement du site.
- Logs : une ligne JSON par événement dans Railway → filtre `"niveau":"error"`.
- Audit complet et reste à faire : `AUDIT.md`.

## 6. Qualité vidéo

Chaque niche a son template (`lib/niches.ts`) : ton du script, style des images, personnage récurrent, couleur des
sous-titres, vitesse du zoom.

- **Personnage récurrent** : à la 1re vidéo d'une niche, l'appli crée l'image de référence du personnage (Fraisy,
  Professeur Hibou, Clio). Ensuite, chaque scène où il apparaît est générée à partir de cette image, pour qu'il reste
  le même d'une vidéo à l'autre. Pour changer de personnage, supprime sa ligne dans la table `personnages` :
  un nouveau sera créé à la vidéo suivante.
- **Accroche** : une 1re phrase de 10 mots au plus, sans « Bonjour », et 3 à 6 mots en grand à l'écran pendant 2 s.
  Le zoom est plus rapide sur la 1re scène.
- **Sous-titres animés** : 3 mots à la fois, le mot prononcé s'allume avec un petit effet « pop ».
- **Musique** : Supabase → Storage → bucket `musique` → crée un dossier `commun` (toutes les niches) ou du nom d'une
  niche (`fruits`, `faits`, `histoire`), puis dépose des MP3. Un morceau est tiré au hasard, mis en boucle, et baisse
  automatiquement quand la voix parle. Sans MP3, la vidéo se fait sans musique.
  ⚠️ Licence : prends des morceaux dont la licence autorise l'usage commercial sur les réseaux sociaux (vérifie
  chaque morceau, par exemple sur Pixabay Music). La bibliothèque audio de YouTube n'est autorisée que sur YouTube.
- **Modifier une image** : sur l'écran Publier, chaque scène a un bouton 🔄. Une nouvelle image est générée et la vidéo
  remontée, sans refaire le script ni la voix. 5 changements par vidéo, avant l'envoi sur TikTok. Si ça échoue, la
  vidéo d'avant est gardée.

Non vérifié (doc fal.ai bloquée depuis l'environnement de développement) : le nom exact et le prix du modèle d'édition
d'images `flux-pro/kontext`. Si fal.ai refuse ses paramètres, l'appli retombe automatiquement sur une image sans
référence (personnage moins fidèle), et le log affiche `image_reference_refusee`.

## 7. Statistiques et tableau de bord

- **Vues par vidéo** : le worker relève chaque heure les vues, likes, commentaires et partages des vidéos publiées
  (30 derniers jours) et les affiche dans l'historique. Il faut l'autorisation `video.list` : ajoute-la dans le portail
  TikTok, puis chaque utilisateur doit **reconnecter TikTok** une fois. Seules les vidéos **publiques** ont des
  statistiques : rien avant l'audit TikTok.
- **Tableau de bord** : `https://ton-domaine/admin`, réservé aux emails de `ADMIN_EMAILS`. Il affiche les utilisateurs
  (total, nouveaux, conversion), les revenus (récurrent, encaissé Stripe sur 30 jours), les coûts API, la marge estimée,
  les vidéos (échecs, coût moyen), les vues, les coûts par jour, et les plus gros consommateurs (pour repérer un abus).
  Taux $→€ fixe (`EUR_PAR_USD`, 0,92 par défaut) ; marge calculée avec 20 % de TVA.
- **Audit TikTok** : tout le dossier (textes à coller, vidéo de démo, liste de contrôle) est dans `AUDIT-TIKTOK.md`.

## Prix et marge

| Formule | Prix TTC | Vidéos/mois | Prix par vidéo | Marge brute si tout le quota est utilisé |
|---|---|---|---|---|
| Découverte | 19 € | 10 | 1,90 € | 59 % |
| Créateur | 45 € | 30 | 1,50 € | 49 % |
| Pro | 99 € | 70 | 1,41 € | 47 % |

Hypothèses : coût de 0,60 € par vidéo (qualité option A, environ 0,55 $, plus les relances), TVA 20 % retirée,
frais Stripe d'environ 1,5 % + 0,25 €. En pratique, la plupart des abonnés n'utilisent pas tout leur quota : la marge réelle
est plutôt de 60 à 70 %. Les vidéos en échec ne sont pas décomptées du quota. La limite de 5 vidéos par 24 h reste en place
contre les abus. Les coûts fixes (Railway, Supabase Pro à 25 $ quand le stockage gratuit ne suffit plus) sont couverts
à partir de 2 ou 3 abonnés.

## Coût par vidéo

Le coût Claude est calculé à partir des tokens vraiment consommés. ElevenLabs et fal.ai sont calculés
à partir des caractères et des images vraiment produits × le tarif. Environ 0,40 $ par vidéo avec le personnage
(script ~0,06 $, voix ~0,15 $, ~4 images Kontext ~0,16 $ à confirmer, ~4 images schnell ~0,01 $), + ~0,04 $ par image refaite.
Les prix des formules sont calculés sur 0,60 € par vidéo : la marge tient.
Fixe : Railway ~5 $/mois, Supabase gratuit (1 Go ≈ 70 vidéos, d'où la suppression après 30 jours).

## Tests (sans clé ni frais : les API sont simulées)

- `npm test` : montage FFmpeg, relances, coûts, pipeline complet, worker complet (prise en file, envoi,
  remise en file après panne, abandon), et si Postgres est installé le schéma Supabase
  (chacun ne voit que ses données, limite quotidienne, file d'attente).
- `npm test` couvre aussi Stripe : signature des webhooks, paiement, changement de formule, annulation,
  échec de paiement, événements dans le désordre, panne de la base, refus d'un 2e abonnement.
- `npm test` couvre aussi TikTok et les séries : jetons (renouvellement, expiration), envoi direct et brouillon,
  erreurs TikTok, règles de validation, planification SQL (fenêtre de 2 h, une seule fois par créneau, quota),
  et le vrai worker sur chaque scénario (à valider, publiée, brouillon de secours, échec, emails).
- `npm test` couvre aussi la sécurité (accès, redirections, origine, chiffrement, logs, **aucun secret dans le code du
  navigateur** via un build « canari ») et le RGPD (export sans jetons, suppression dans le bon ordre).
- `npm run test:ecran` : l'écran sur iPhone virtuel avec un faux Supabase (connexion, niches, génération,
  rafraîchissement, lecture, téléchargement, limite, facturation, séries, validation TikTok, vitrine, pages légales,
  inscription, compte). Nécessite Playwright.
