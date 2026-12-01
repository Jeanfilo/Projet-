# Audit sécurité et fiabilité (1er décembre 2026)

Portée : site Next.js, worker, base Supabase, Stripe, TikTok, emails. Chaque point corrigé a un test automatique (`npm test`).

## Corrigé dans cet audit

| # | Gravité | Problème trouvé | Correction | Test |
|---|---|---|---|---|
| 1 | Haute | Jetons TikTok stockés en clair : une fuite de la base (sauvegarde, clé service_role) donnait accès aux comptes TikTok des clients | Chiffrés en AES-256-GCM avec `TOKENS_KEY` (falsification détectée) | `securite.test.ts`, `tiktok.test.ts` |
| 2 | Haute | La déconnexion TikTok effaçait les jetons chez nous sans les révoquer chez TikTok | Révocation TikTok à la déconnexion et à la suppression du compte | `compte.test.ts` |
| 3 | Moyenne | Routes POST sans vérification d'origine (seuls les cookies SameSite protégeaient du CSRF) | Origine vérifiée sur toutes les routes privées qui modifient quelque chose (`lib/api.ts`) | `securite.test.ts` |
| 4 | Moyenne | Erreurs serveur renvoyées en page HTML (affichées « Réseau indisponible ») ou avec des détails techniques | Enveloppe commune : réponse JSON, message clair, détails dans les logs seulement | — |
| 5 | Moyenne | Appel d'API sans session redirigé vers la page de connexion (HTML) au lieu d'un 401 | 401 JSON pour les API, redirection pour les pages | `securite.test.ts`, `ecran.e2e.ts` |
| 6 | Moyenne | Préfixes publics trop larges (`/api/stripe/webhookX` traité comme public) | Comparaison exacte ou sous-chemin | `securite.test.ts` |
| 7 | Moyenne | Retour après connexion : risque de redirection vers un autre site | Seuls les chemins internes sont acceptés | `securite.test.ts` |
| 8 | Moyenne | Nombre de séries illimité : multiplie les vidéos programmées et les emails | 5 séries maximum par compte (vérifié dans la base) | `sante-checks.sql` |
| 9 | Moyenne | Une erreur imprévue dans le worker pouvait arrêter la fabrication | Erreurs attrapées et journalisées, la boucle continue | `bout-en-bout.test.ts` |
| 10 | Moyenne | Aucune surveillance : worker arrêté = personne ne le sait | Battement du worker toutes les 20 s + `/api/sante` (200 ou 503) | `series.test.ts` |
| 11 | Basse | Logs en texte libre, risque d'y écrire un secret | Logs JSON, champs sensibles masqués même imbriqués | `securite.test.ts` |
| 12 | Basse | Pas d'en-têtes de sécurité HTTP | HSTS, nosniff, anti-iframe, Referrer-Policy, Permissions-Policy | — |
| 13 | Basse | L'export RGPD recopiait les lignes telles quelles | Champs TikTok recopiés un par un : aucun jeton possible | `compte.test.ts` |
| 14 | Légal | CGV non acceptées au paiement, pas de renonciation au délai de rétractation | Case obligatoire dans Stripe Checkout | `stripe.test.ts` |

## Vérifié, déjà correct

- **Clés secrètes** : aucune n'est dans le code envoyé au navigateur. Testé à chaque `npm test` : un build avec des clés « canaris », puis une recherche dans `.next/static`.
- **Données** : toutes les tables ont RLS, et un test échoue si une future table l'oublie. Statut, coûts, quota et fichiers ne sont écrits que par le serveur.
- **Quota et limites** : vérifiés dans la base, donc impossibles à contourner depuis le navigateur. 5 vidéos par 24 h, quota mensuel, abonnement actif obligatoire.
- **Webhooks Stripe** : signature vérifiée, état relu chez Stripe (pas de faux événement possible), erreur 500 pour que Stripe relance.
- **Connexion TikTok** : paramètre `state` anti-falsification à usage unique ; les jetons sont lisibles par le serveur seulement.
- **Publication** : jamais deux fois. Une publication interrompue n'est pas relancée automatiquement.
- **Appels externes** : limite de temps sur chaque appel, 3 essais pour les erreurs passagères, aucun pour les erreurs définitives.
- **Dépendances** : `npm audit` ne trouve aucune vulnérabilité.

## Reste à faire (à toi, ou plus tard)

| Priorité | Quoi | Pourquoi |
|---|---|---|
| **Avant d'ouvrir** | Remplir `lib/legal.ts` (tout ce qui est marqué À COMPLÉTER) et faire relire CGV + confidentialité par un juriste | Obligation légale ; les modèles ne remplacent pas un avis |
| **Avant d'ouvrir** | Choisir un médiateur de la consommation (obligatoire pour vendre à des particuliers) | Code de la consommation |
| **Avant d'ouvrir** | Créer un moniteur gratuit (UptimeRobot ou Better Stack) sur `https://ton-domaine/api/sante`, avec alerte par email | Être prévenu si le site ou le worker tombe |
| **Avant d'ouvrir** | Activer la double authentification sur Supabase, Stripe, Railway, GitHub, TikTok et Resend | Ces comptes donnent accès à tout |
| Bientôt | Activer un CAPTCHA (Turnstile) dans Supabase Auth | Freiner la création de comptes en masse par robot (sans coût direct, car aucune vidéo sans abonnement) |
| Bientôt | Politique CSP stricte | Défense supplémentaire contre l'injection de script ; demande d'adapter Next.js (nonces) |
| Bientôt | Sauvegardes : passer Supabase en Pro (sauvegardes quotidiennes) dès les premiers clients | L'offre gratuite n'a pas de restauration |
| Plus tard | Sentry (ou équivalent) pour les erreurs du navigateur | Aujourd'hui seules les erreurs serveur sont journalisées |
| Plus tard | Plusieurs workers ou un suivi de publication parallèle | Un seul worker fabrique une vidéo à la fois (~3 min) |
| À vérifier | Le champ `is_aigc` (marquage IA) au premier vrai post en Sandbox TikTok | La doc TikTok n'a pas pu être consultée |

## Si `TOKENS_KEY` est perdue ou changée

Les jetons TikTok enregistrés deviennent illisibles : les utilisateurs doivent reconnecter TikTok (page Séries).
Rien d'autre n'est perdu. Garde la clé dans un gestionnaire de mots de passe.
