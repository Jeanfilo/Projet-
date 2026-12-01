# Dossier d'audit TikTok (pour publier en public)

Il y a **deux validations distinctes** chez TikTok :
1. **La revue de l'appli** (App Review) : TikTok vérifie le site, les pages légales, et que chaque autorisation demandée sert vraiment.
2. **L'audit Content Posting** : il lève la restriction « posts privés uniquement ». Il se demande après la revue de l'appli, depuis la page du produit Content Posting API.

TikTok relit en anglais : les textes à coller sont en anglais, avec la traduction en dessous. Les règles ci-dessous viennent
des guides de TikTok et de retours de développeurs. **Relis le formulaire réel au moment de soumettre** : il change parfois.

---

## 1. À faire AVANT de soumettre (sinon refus quasi certain)

- [ ] Le site est en ligne sur **ton nom de domaine définitif**, en HTTPS. Le domaine visible dans la vidéo doit être celui déclaré dans l'appli.
- [ ] `lib/legal.ts` rempli : plus aucun « À COMPLÉTER » sur `/mentions-legales`, `/cgv` et `/confidentialite`.
- [ ] La politique de confidentialité nomme TikTok et dit ce que tu fais de ses données. C'est déjà le cas (section « Utilisation des données TikTok »).
- [ ] Ton compte TikTok de test est ajouté au **Sandbox**, et **en mode privé**.
- [ ] Une publication réelle a réussi en Sandbox. Sur TikTok, vérifie que la vidéo apparaît bien comme « contenu généré par IA » (sinon, le champ `is_aigc` est à corriger avant tout).
- [ ] Les **4 autorisations** sont cochées dans le portail : `user.info.basic`, `video.publish`, `video.upload`, `video.list`.
  N'en demande pas d'autres : chaque autorisation doit apparaître dans la vidéo de démo.
- [ ] Une icône d'appli carrée (le logo du produit, sans le logo TikTok).

---

## 2. Formulaire de l'appli (App details)

| Champ | À mettre |
|---|---|
| App name | `Vidéos TikTok IA` (ou ton nom de marque définitif ; il ne doit pas contenir « TikTok » si le formulaire l'interdit) |
| Category | `Productivity` (ou `Entertainment`) |
| Platforms | `Web` |
| Website URL | `https://ton-domaine` |
| Terms of Service URL | `https://ton-domaine/cgv` |
| Privacy Policy URL | `https://ton-domaine/confidentialite` |
| Login Kit, Redirect URI | `https://ton-domaine/api/tiktok/callback` |
| Content Posting API | Direct Post **activé** |

**Description (EN), à coller :**

> AI-assisted short video creation tool for creators. Users pick a topic niche, our app writes a script, generates a
> voice-over, images and subtitles, and assembles a vertical video. The creator reviews each video, edits the caption,
> chooses the privacy level and explicitly consents before anything is posted to their TikTok account. All videos are
> labeled as AI-generated content.

*(FR : Outil de création de vidéos courtes assisté par IA. L'utilisateur choisit une niche, l'appli écrit le script, fait la voix,
les images et les sous-titres, et monte une vidéo verticale. Le créateur relit chaque vidéo, modifie la légende, choisit la
visibilité et donne son accord avant toute publication. Toutes les vidéos sont signalées comme générées par IA.)*

---

## 3. Justification de chaque autorisation (Scopes), à coller

| Scope | Texte (EN) |
|---|---|
| `user.info.basic` | We display the creator's TikTok nickname and avatar on the posting screen, so they always know which account a video will be posted to. |
| `video.publish` | After the creator reviews a video, edits the caption, selects the privacy level and gives explicit consent, we post it to their account with Direct Post, at the time they scheduled. |
| `video.upload` | If a creator has not reviewed a scheduled video in time, we only send it to their TikTok inbox as a draft. They finish and publish it themselves in the TikTok app. Nothing is posted without their action. |
| `video.list` | We show the creator simple stats (views, likes, comments, shares) for the videos they published through our app, on their history page. We only query videos posted via our app. |

---

## 4. Demande d'audit Content Posting (formulaire du produit), à coller

**Use case / Product description (EN) :**

> Creators use our web app to produce short vertical videos with AI (script, voice-over, images, subtitles), then
> publish them to their own TikTok account. Every post goes through a review screen that follows the Content Sharing
> Guidelines: creator info from creator_info/query is displayed, the video is previewed, the caption is editable, the
> privacy level has no default and only shows the options returned for this creator, interaction toggles (comments, duet,
> stitch) are off by default and disabled when the creator's settings disable them, commercial content disclosure (your
> brand / branded content) is available with the matching policy links, and the Music Usage Confirmation consent text is
> shown right above the publish button. Every post is sent with the AI-generated content label. Creators can schedule a
> daily series: the video is prepared 2 hours before the slot and the creator receives an email to review it; it is only
> published if they review and consent. Otherwise it is sent to their inbox as a draft (video.upload).

**Who are your users? (EN)** :
> Individual creators and small businesses in France who publish educational and entertainment short videos (fun facts,
> history, food). Paid subscription, accounts verified by email or Google sign-in.

**Content source (EN)** :
> Original videos generated for each creator by AI models (Anthropic Claude for scripts, ElevenLabs for voice, image
> models for visuals), assembled by our servers. No content is copied from other platforms. Background music is
> royalty-free tracks licensed for commercial social media use.

**Expected volume (EN)** : à ajuster honnêtement. TikTok fixe ta limite de créateurs d'après ce chiffre.
> We expect around [NOMBRE] active creators posting about 1 video per day each, so around [NOMBRE] posts per day,
> growing to [NOMBRE] within 6 months.

---

## 5. Vidéo de démo : script à enregistrer

**Format** : un seul enregistrement continu, sans montage, 3 à 5 min, MP4, moins de 50 Mo (jusqu'à 5 vidéos possibles).
Enregistre sur ordinateur si possible : **la barre d'adresse doit montrer ton domaine** pendant toute la vidéo.
Depuis l'iPhone : enregistrement d'écran dans Safari, barre d'adresse visible, puis compresse en 720p.
Utilise ton compte TikTok du Sandbox. Parle ou ajoute des sous-titres en anglais, ça aide le relecteur.

| # | Écran | Ce qu'il faut montrer et dire (EN) |
|---|---|---|
| 1 | `https://ton-domaine/` | « This is our website. » Fais défiler jusqu'aux prix, puis ouvre **Privacy** (section « Utilisation des données TikTok ») et **Terms**. |
| 2 | `/login` | Connexion par email ou Google. |
| 3 | `/series` | **Connect TikTok** : montre l'écran d'autorisation TikTok avec les 4 autorisations, accepte, puis le retour « Compte TikTok connecté » avec ton pseudo. *(user.info.basic)* |
| 4 | `/app` | Génère une vidéo, attends qu'elle soit prête (tu peux couper l'attente avec un 2e fichier si elle est longue). |
| 5 | `/publier/…` | **L'écran le plus important** : pseudo du compte, aperçu vidéo (lis-la), légende modifiée en direct, menu de visibilité **sans choix par défaut** (montre qu'il est vide puis choisis), interactions décochées puis coche « Commentaires », case « contenu commercial » cochée puis « Contenu de marque » (le lien vers la politique de contenu de marque apparaît), décoche-la, texte « contenu généré par IA », case de consentement avec le lien Music Usage Confirmation, puis **Publier maintenant**. *(video.publish)* |
| 6 | Appli TikTok | Montre la vidéo publiée sur le compte (privée tant que non audité), avec la mention IA. |
| 7 | `/series` | Crée une série (niche + heure). Explique : « The video is prepared 2 hours before, the creator gets an email and must review it. If not reviewed in time, it is only sent as a draft to the TikTok inbox. » |
| 8 | Appli TikTok | Montre un brouillon reçu dans la boîte de réception TikTok. *(video.upload)* Pour l'avoir vite : crée une série dont l'heure tombe dans les 2 h, ne valide pas, et attends l'heure. |
| 9 | `/app` | Les statistiques sous une vidéo publiée (vues, likes). *(video.list)* |
| 10 | `/series` | **Déconnecter TikTok**, puis reconnecter : l'écran d'autorisation réapparaît. Des refus ont été motivés par l'absence de ce passage. |
| 11 | `/compte` | Export des données et suppression de compte (montre le bouton, inutile de supprimer). |

---

## 6. Correspondance avec les règles TikTok (si on te pose la question)

| Exigence | Où c'est dans l'appli |
|---|---|
| Afficher les infos du créateur (creator_info) | `/publier/[id]` : « Publié sur le compte <pseudo> » |
| Aperçu avant publication | `/publier/[id]` : lecteur vidéo |
| Légende modifiable | `/publier/[id]` : champ Légende (2 200 caractères max) |
| Visibilité sans valeur par défaut, options du créateur seulement | Menu « Qui peut voir cette vidéo ? » (vide au départ) |
| Interactions désactivées par défaut, grisées si interdites par le compte | Cases Commentaires / Duo / Stitch |
| Déclaration de contenu commercial + liens | Case « promotion » + Ma marque / Contenu de marque |
| Consentement + Music Usage Confirmation juste avant le bouton | Case de consentement |
| Pas de publication sans action de l'utilisateur | Validation obligatoire ; sinon brouillon seulement |
| Contenu IA signalé | `is_aigc: true` sur chaque post |
| Vérification serveur | `lib/publication.ts` revérifie tout avec les infos fraîches du compte |

---

## 7. Après l'accord

1. Railway → service site → variable `TIKTOK_AUDITE` = `true`. Toutes les visibilités apparaissent alors.
2. Teste une publication publique avec ton compte (repassé en public).
3. Les statistiques de vues arrivent : elles n'existent que pour les vidéos publiques.

## 8. Si TikTok refuse

- Lis le motif mot à mot : il cite presque toujours un point des Content Sharing Guidelines. Refais seulement la partie de la vidéo concernée.
- Les motifs fréquents : domaine différent dans la vidéo, autorisation demandée mais pas montrée, pas de reconnexion montrée, visibilité avec une valeur par défaut, page de confidentialité qui ne parle pas de TikTok.
- Risque propre à ton produit : TikTok se méfie du contenu IA publié en masse. Insiste sur la relecture obligatoire de chaque vidéo, le marquage IA, et un volume réaliste.
