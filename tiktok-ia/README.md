# Vidéos TikTok IA (MVP perso)

Tu choisis une niche, puis l'appli enchaîne : script (Claude), voix off (ElevenLabs), images (fal.ai, FLUX schnell),
et montage vertical 1080x1920 avec sous-titres (FFmpeg). Elle donne aussi la description et les hashtags.

## 1. Créer les clés API (depuis ton iPhone)

| Service | Où | Variable Railway |
|---|---|---|
| Claude | console.anthropic.com → Settings → API Keys (ajoute 5 $ de crédit) | `ANTHROPIC_API_KEY` |
| ElevenLabs | elevenlabs.io → Developers → API Keys (abonnement Starter conseillé) | `ELEVENLABS_API_KEY` |
| fal.ai | fal.ai/dashboard/keys (ajoute quelques $ de crédit) | `FAL_KEY` |
| Mot de passe de l'appli | invente-le | `APP_PASSWORD` |

Optionnel : `ELEVENLABS_VOICE_ID` pour choisir une autre voix (bibliothèque de voix ElevenLabs → « ID »).

## 2. Déployer sur Railway

1. railway.com → connexion avec GitHub.
2. New Project → Deploy from GitHub repo → ce dépôt.
3. Dans le service : Settings → **Root Directory** = `tiktok-ia`, **Branch** = la branche du code.
4. Variables → ajoute les 4 variables du tableau.
5. Settings → Networking → **Generate Domain**. Ouvre l'URL sur ton iPhone.
   Identifiant : n'importe quoi. Mot de passe : `APP_PASSWORD`.

Railway voit le `Dockerfile` et installe FFmpeg tout seul.

## Coût estimé par vidéo (environ 50 s)

| Poste | Coût |
|---|---|
| Script Claude Opus 5.5 | ~0,05–0,08 $ |
| Voix ElevenLabs (~800 caractères) | ~0,15 $ |
| 6–9 images FLUX schnell | ~0,02 $ |
| **Total** | **~0,25 $ par vidéo** |
| Railway (fixe) | ~5 $/mois |

## Tester le montage sans clé

`npm test` fabrique une fausse vidéo avec FFmpeg et vérifie le format, le son et les sous-titres.

## Limites connues

- Les vidéos sont gardées en mémoire et sur disque temporaire : un redéploiement les efface. Télécharge-les.
- Les « fruits qui parlent » sont des images animées avec une voix, sans mouvement des lèvres.
