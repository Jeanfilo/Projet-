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
3. **Project Settings → API** : note l'URL du projet, la clé `anon` / publishable et la clé `service_role` / secret.
   La clé `service_role` donne accès à tout : elle ne va que dans le worker.
4. **Authentication → URL Configuration** : Site URL = `https://ton-domaine-railway`,
   Redirect URLs = `https://ton-domaine-railway/auth/callback`.

5. **Important tant qu'il n'y a pas d'abonnement payant** : Authentication → Sign In / Providers →
   décoche **Allow new users to sign up** une fois ton propre compte créé. Sinon, n'importe qui trouvant l'URL
   peut créer des comptes et dépenser tes crédits API (5 vidéos par jour et par compte).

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
| `SUPABASE_SERVICE_ROLE_KEY` | | ✓ |
| `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`, `FAL_KEY` | | ✓ |

- **Site** : le service existant. Supprime l'ancienne variable `APP_PASSWORD`. Networking → Generate Domain.
- **Worker** : New → GitHub Repo → même dépôt → Settings → **Custom Start Command** = `npm run worker`. Pas de domaine.

Options du worker : `ELEVENLABS_VOICE_ID` (autre voix), `ELEVENLABS_USD_PAR_CARACTERE`
(par défaut 0,000167 $, abonnement Starter) pour que le coût affiché colle à ton abonnement.

## Coût par vidéo

Le coût Claude est calculé à partir des tokens vraiment consommés. ElevenLabs et fal.ai sont calculés
à partir des caractères et des images vraiment produits × le tarif. Environ 0,25 $ par vidéo, échecs compris.
Fixe : Railway ~5 $/mois, Supabase gratuit (1 Go ≈ 70 vidéos, d'où la suppression après 30 jours).

## Tests (sans clé ni frais : les API sont simulées)

- `npm test` : montage FFmpeg, relances, coûts, pipeline complet, worker complet (prise en file, envoi,
  remise en file après panne, abandon), et si Postgres est installé le schéma Supabase
  (chacun ne voit que ses données, limite quotidienne, file d'attente).
- `npm run test:ecran` : l'écran sur iPhone virtuel avec un faux Supabase (connexion, niches, génération,
  rafraîchissement, lecture, téléchargement, limite). Nécessite Playwright.
