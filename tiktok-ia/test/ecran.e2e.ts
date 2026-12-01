// Test de l'écran sur iPhone virtuel, avec un faux Supabase. Lancer : npm run test:ecran
// (reconstruit le site avec l'adresse du faux Supabase, puis le démarre ; nécessite Playwright).
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

const { chromium, devices } = createRequire(import.meta.url)("playwright");
const root = path.resolve(import.meta.dirname, "..");
const SUPA = 54399, SITE = 3457;
const mp4 = path.join(os.tmpdir(), "ecran-test.mp4");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc=s=360x640:d=2", "-pix_fmt", "yuv420p", mp4]);

// --- Faux Supabase ---
const user = { id: "u1", aud: "authenticated", role: "authenticated", email: "moi@test.fr", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const etat = { series: [] as Record<string, unknown>[], tiktok: null as Record<string, unknown> | null, niches: [] as string[], videos: [] as Record<string, unknown>[], appels: [] as string[], abo: null as Record<string, unknown> | null };
const aboActif = { plan: "createur", quota: 30, status: "active", periode_debut: "2026-01-01T00:00:00Z", periode_fin: "2099-12-15T00:00:00Z", annulation_le: null };
const SCRIPT = { titre: "Le secret de la fraise", scenes: [], description: "La fraise n'est pas une baie.", hashtags: ["#fraise", "#science"] };

createServer((req, res) => {
  const url = new URL(req.url!, `http://localhost:${SUPA}`);
  etat.appels.push(`${req.method} ${url.pathname}${url.search}`);
  const cors = { "Access-Control-Allow-Origin": req.headers.origin ?? "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET,HEAD,POST,PATCH,DELETE,OPTIONS", "Access-Control-Expose-Headers": "*" };
  const json = (data: unknown, status = 200) => { res.writeHead(status, { ...cors, "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
  if (req.method === "OPTIONS") return json({});
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const p = url.pathname;
    if (p === "/auth/v1/logout") { res.writeHead(204, cors); return res.end(); }
    if (p === "/auth/v1/user") return req.headers.authorization ? json(user) : json({ message: "no" }, 401);
    if (p === "/rest/v1/niches_choisies" && req.method === "GET") return json(etat.niches.map((niche) => ({ niche })));
    if (p === "/rest/v1/niches_choisies" && req.method === "POST") { etat.niches.push(JSON.parse(body).niche); return json(null, 201); }
    if (p === "/rest/v1/niches_choisies" && req.method === "DELETE") {
      etat.niches = etat.niches.filter((n) => `eq.${n}` !== url.searchParams.get("niche")); return json(null, 204);
    }
    if (p === "/rest/v1/abonnements") return json(etat.abo ? [etat.abo] : []);
    if (p === "/rest/v1/tiktok_comptes") return json(etat.tiktok ? [etat.tiktok] : []);
    if (p === "/rest/v1/series" && req.method === "GET") return json(etat.series);
    if (p === "/rest/v1/series" && req.method === "POST") {
      etat.series.push({ id: `s${etat.series.length}`, active: true, derniere_erreur: null, ...JSON.parse(body), heure: `${JSON.parse(body).heure}:00` });
      return json(null, 201);
    }
    if (p === "/rest/v1/series" && req.method === "PATCH") {
      const s = etat.series.find((x) => `eq.${x.id}` === url.searchParams.get("id"));
      Object.assign(s!, JSON.parse(body)); return json(null, 204);
    }
    if (p === "/rest/v1/series" && req.method === "DELETE") {
      etat.series = etat.series.filter((x) => `eq.${x.id}` !== url.searchParams.get("id")); return json(null, 204);
    }
    if (p === "/rest/v1/videos" && req.method === "GET" && url.searchParams.has("id")) {
      const out = structuredClone(etat.videos.filter((v) => `eq.${v.id}` === url.searchParams.get("id")));
      // Le « worker » termine la scène refaite entre deux rafraîchissements
      for (const v of etat.videos) if (v.status === "en_cours" && v.rendu) Object.assign(v, { status: "pret", etape: "Terminé" });
      return json(out);
    }
    if (p === "/rest/v1/videos" && req.method === "HEAD") {
      res.writeHead(200, { ...cors, "Content-Range": `*/${etat.videos.filter((v) => v.status !== "erreur").length}` });
      return res.end();
    }
    if (p === "/rest/v1/videos" && req.method === "GET") {
      const out = structuredClone(etat.videos);
      // Le « worker » termine la vidéo en attente entre deux rafraîchissements
      for (const v of etat.videos) if (v.status === "en_cours" && v.rendu) Object.assign(v, { status: "pret", etape: "Terminé" });
      for (const v of etat.videos) if (v.status === "en_attente") Object.assign(v, { status: "pret", etape: "Terminé", fichier: "u1/v.mp4", script: SCRIPT, cout_total_usd: 0.26 });
      return json(out);
    }
    if (p === "/rest/v1/videos" && req.method === "POST") {
      if (etat.videos.length >= 5) return json({ code: "P0001", message: "Limite atteinte : 5 vidéos par 24 h. Réessaie plus tard.", details: null, hint: null }, 400);
      etat.videos.unshift({ id: `v${etat.videos.length}`, niche: JSON.parse(body).niche, status: "en_attente", etape: "En file d'attente", erreur: null, script: null, cout_total_usd: 0, fichier: null, created_at: new Date().toISOString() });
      return json(null, 201);
    }
    if (p === "/storage/v1/object/sign/videos" && req.method === "POST") {
      return json(JSON.parse(body).paths.map((x: string) => ({ path: x, signedURL: `/object/sign/videos/${x}?token=t`, error: null })));
    }
    if (p === "/rest/v1/rpc/refaire_scene") {
      const v = etat.videos.find((x) => x.id === JSON.parse(body).p_video)!;
      etat.appels.push(`refaire ${JSON.parse(body).p_scene}`);
      Object.assign(v, { status: "en_cours", etape: "Nouvelle image…", regenerations: (v.regenerations as number) + 1 });
      return json(null, 204);
    }
    if (p.startsWith("/storage/v1/object/sign/videos/") && req.method === "POST") return json({ signedURL: `/object/sign/videos/u1/v.mp4?token=t` });
    if (p.startsWith("/storage/v1/object/sign/videos/")) { res.writeHead(200, { ...cors, "Content-Type": "video/mp4" }); return res.end(readFileSync(mp4)); }
    json({ message: `inattendu ${req.method} ${p}` }, 404);
  });
}).listen(SUPA);

// --- Site construit et démarré avec l'adresse du faux Supabase ---
const env = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${SUPA}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon", PORT: String(SITE) };
execFileSync("npx", ["next", "build"], { cwd: root, env, stdio: "ignore" });
const site = spawn("npx", ["next", "start"], { cwd: root, env, detached: true });
for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${SITE}/login`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }

const b64url = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const exp = Math.floor(Date.now() / 1000) + 3600;
const jwt = `${b64url({ alg: "HS256", typ: "JWT" })}.${b64url({ sub: "u1", exp, role: "authenticated", aud: "authenticated", email: user.email })}.sig`;
const session = { access_token: jwt, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: "r", user };

const browser = await chromium.launch();
try {
  // --- Visiteur : vitrine, prix, FAQ, pages légales, parcours d'inscription ---
  const anonyme = await (await browser.newContext(devices["iPhone 13"])).newPage();
  const erreursAnonyme: string[] = [];
  anonyme.on("pageerror", (e: Error) => erreursAnonyme.push(e.message));
  await anonyme.goto(`http://localhost:${SITE}/`);
  await anonyme.getByRole("heading", { name: "Des vidéos TikTok qui se font toutes seules" }).waitFor();
  for (const t of ["19 €/mois", "45 €/mois", "99 €/mois", "Aperçus illustratifs", "Questions fréquentes"]) await anonyme.getByText(t).first().waitFor();
  await anonyme.getByText("Je peux annuler quand je veux ?").click();
  await anonyme.getByText("en un clic depuis la page Facturation").waitFor();
  const largeur = await anonyme.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(largeur <= 0, `pas de défilement horizontal (${largeur}px)`);
  await anonyme.screenshot({ path: path.join(os.tmpdir(), "vitrine-iphone.png"), fullPage: true });
  for (const [lien, titre] of [["Mentions légales", "Mentions légales"], ["CGV", "Conditions générales de vente et d'utilisation"], ["Confidentialité", "Politique de confidentialité"]]) {
    await anonyme.goto(`http://localhost:${SITE}/`);
    await anonyme.getByRole("link", { name: lien, exact: true }).click();
    await anonyme.getByRole("heading", { name: titre, level: 1 }).waitFor();
  }
  await anonyme.getByText("Utilisation des données TikTok").waitFor(); // exigé par l'audit TikTok
  await anonyme.goto(`http://localhost:${SITE}/`);
  await anonyme.getByRole("link", { name: "Choisir Créateur" }).click();
  await anonyme.getByRole("heading", { name: "Crée ton compte" }).waitFor();
  assert.match(anonyme.url(), /\/login\?suivant=%2Ffacturation%3Fplan%3Dcreateur$/);
  // Une page privée renvoie vers la connexion, puis y reviendra
  await anonyme.goto(`http://localhost:${SITE}/series`);
  assert.match(anonyme.url(), /\/login\?suivant=%2Fseries$/);
  const api = await anonyme.request.get(`http://localhost:${SITE}/api/compte/export`);
  assert.equal(api.status(), 401, "API privée sans session : 401");
  assert.deepEqual(erreursAnonyme, []);

  const ctx = await browser.newContext(devices["iPhone 13"]);
  await ctx.addCookies([{ name: "sb-localhost-auth-token", value: `base64-${b64url(session)}`, domain: "localhost", path: "/" }]);
  const page = await ctx.newPage();
  const erreurs: string[] = [];
  page.on("pageerror", (e: Error) => erreurs.push(e.message));
  // Sans abonnement : la facturation propose les 3 formules ; sans Stripe configuré, le choix renvoie une erreur propre
  await page.goto(`http://localhost:${SITE}/facturation`);
  for (const t of ["Découverte", "19 €/mois", "Créateur", "45 €/mois", "Pro", "99 €/mois", "70 vidéos par mois"]) await page.getByText(t, { exact: false }).first().waitFor();
  await page.screenshot({ path: path.join(os.tmpdir(), "facturation-iphone.png"), fullPage: true });
  await page.getByRole("button", { name: "Choisir Créateur" }).click();
  await page.getByText("Formule inconnue.").waitFor();

  // Paiement échoué : alerte sur la facturation et bandeau sur l'accueil
  etat.abo = { ...aboActif, status: "past_due" };
  await page.reload();
  await page.getByText("Paiement échoué.").waitFor();
  await page.getByRole("button", { name: "Mettre à jour ma carte" }).waitFor();
  await page.goto(`http://localhost:${SITE}/app`);
  await page.getByText("⚠️ Paiement échoué").waitFor();

  // Abonnement actif et annulé : reste actif jusqu'à la date, bouton de gestion
  etat.abo = { ...aboActif, annulation_le: "2099-12-15T00:00:00Z" };
  await page.goto(`http://localhost:${SITE}/facturation`);
  await page.getByText("Formule Créateur").waitFor();
  await page.getByText("l'abonnement s'arrête le 15 décembre").waitFor();
  await page.getByRole("button", { name: /Gérer mon abonnement/ }).waitFor();
  assert.equal(await page.getByRole("button", { name: /Choisir/ }).count(), 0);
  etat.abo = aboActif;

  await page.goto(`http://localhost:${SITE}/`);
  assert.match(page.url(), /\/app$/, "connecté : l'accueil mène à l'espace");
  await page.getByText("0 / 30 vidéos ce mois-ci · Créateur").waitFor();
  await page.getByText("Choisis au moins une niche").waitFor();

  // Choisir une niche, la retirer, la remettre
  await page.getByRole("button", { name: /Faits insolites/ }).click();
  await page.getByRole("button", { name: /Générer : .*Faits insolites/ }).waitFor();
  await page.getByRole("button", { name: /Histoire/, exact: false }).first().click();
  await page.getByRole("button", { name: /Histoire/ }).first().click();
  assert.deepEqual(etat.niches, ["faits"]);

  // Générer : en attente, puis prête au rafraîchissement automatique
  await page.getByRole("button", { name: /Générer : .*Faits insolites/ }).click();
  await page.getByText("Ajoutée à la file").waitFor();
  await page.getByText("⏳ En attente").waitFor();
  await page.getByText("✅ Prête").waitFor({ timeout: 8000 });
  await page.getByText("1 / 30 vidéos ce mois-ci").waitFor();
  await page.getByText("Le secret de la fraise").waitFor();
  await page.getByText("0,26 $").waitFor();

  // Lire, télécharger, légende
  await page.getByRole("button", { name: "Voir la vidéo" }).click();
  const src = await page.locator("video").getAttribute("src");
  assert.match(src!, /storage\/v1\/object\/sign\/videos\/u1\/v\.mp4\?token=t/);
  await page.waitForFunction(() => (document.querySelector("video") as HTMLVideoElement).readyState >= 1);
  assert.ok(await page.getByRole("link", { name: "Télécharger la vidéo" }).getAttribute("href"));
  assert.match(await page.getByLabel("Description et hashtags").inputValue(), /#fraise #science/);
  assert.equal(await page.getByLabel("Description et hashtags").evaluate((e: Element) => getComputedStyle(e).fontFamily.includes("mono")), false);
  await page.screenshot({ path: path.join(os.tmpdir(), "ecran-iphone.png"), fullPage: true });

  // Limite quotidienne : le message de la base s'affiche
  for (let i = 0; i < 4; i++) etat.videos.push({ ...etat.videos[0], id: `x${i}` });
  await page.getByRole("button", { name: /Générer : .*Faits insolites/ }).click();
  await page.getByText(/Limite atteinte/).waitFor();

  // --- Séries ---
  page.on("dialog", (d: { accept: () => void }) => d.accept());
  await page.goto(`http://localhost:${SITE}/series?tiktok=ok`);
  await page.getByText("Compte TikTok connecté ✓").waitFor();
  assert.equal(await page.getByRole("link", { name: "Connecter mon compte TikTok" }).getAttribute("href"), "/api/tiktok/connexion");
  await page.getByText("doit être en mode privé").waitFor();
  await page.getByLabel("Niche").selectOption("histoire");
  await page.getByLabel(/Heure de publication/).fill("18:30");
  await page.getByRole("button", { name: "Créer la série" }).click();
  await page.getByText("▶︎ Tous les jours à 18:30").waitFor();
  assert.deepEqual([etat.series[0].niche, etat.series[0].heure], ["histoire", "18:30:00"]);
  await page.getByRole("button", { name: "Mettre en pause" }).click();
  await page.getByText("⏸ En pause").waitFor();
  etat.series[0].derniere_erreur = "Quota atteint : 30 vidéos sur cette période.";
  etat.tiktok = { display_name: "Moi sur TikTok", avatar_url: null };
  await page.reload();
  await page.getByText("Dernier créneau sauté : Quota atteint").waitFor();
  await page.getByText("Moi sur TikTok").waitFor();
  await page.screenshot({ path: path.join(os.tmpdir(), "series-iphone.png"), fullPage: true });
  await page.getByRole("button", { name: "Supprimer" }).click();
  await page.getByText("Aucune série pour l'instant.").waitFor();

  // --- Validation d'une vidéo de série (à valider pour 18:30) ---
  const creneau = new Date(Date.now() + 2 * 3600_000).toISOString();
  etat.videos = [{ id: "vs", niche: "faits", status: "pret", etape: "Terminé", erreur: null, cout_total_usd: 0.3, fichier: "u1/v.mp4",
    script: { ...SCRIPT, scenes: [{ texte: "Le poulpe a trois cœurs.", prompt_image: "", avec_personnage: true }, { texte: "Et son sang est bleu.", prompt_image: "", avec_personnage: false }] },
    rendu: { images: ["u1/vs/scene-0.jpg", "u1/vs/scene-1.jpg"] }, regenerations: 3, scene_a_refaire: null,
    created_at: new Date().toISOString(), creneau, publication_status: "a_valider", publication_erreur: null }];
  await page.goto(`http://localhost:${SITE}/app`);
  await page.getByText("🕒 À valider").waitFor();
  assert.equal(await page.getByText("👁").count(), 0, "pas de stats affichées sans données");
  let envoye: Record<string, unknown> | null = null;
  await page.route("**/api/tiktok/createur", (r: { fulfill: (o: object) => void }) => r.fulfill({ json: { audite: false, createur: {
    creator_nickname: "Moi sur TikTok", creator_username: "moi", creator_avatar_url: "", max_video_post_duration_sec: 600,
    privacy_level_options: ["PUBLIC_TO_EVERYONE", "SELF_ONLY"], comment_disabled: false, duet_disabled: true, stitch_disabled: false } } }));
  await page.route("**/api/tiktok/valider", (r: { request: () => { postDataJSON: () => Record<string, unknown> }; fulfill: (o: object) => void }) => {
    envoye = r.request().postDataJSON();
    r.fulfill({ json: { ok: true, publier_le: creneau } });
  });
  await page.getByRole("link", { name: "Valider pour TikTok" }).click();
  await page.getByText("Publié sur le compte").waitFor();
  await page.locator("video").waitFor();
  // Modifier une image : 2 changements restants, vignettes, puis suivi jusqu'à la nouvelle version
  await page.getByText("Modifier une image (2 changements restants)").click();
  await page.getByRole("img", { name: "Scène 2" }).waitFor();
  await page.getByRole("button", { name: "Nouvelle image pour la scène 2" }).click();
  await page.getByText("⚙️ Nouvelle image…").waitFor();
  assert.ok(etat.appels.includes("refaire 1"));
  await page.getByText("Modifier une image (1 changement restant)").waitFor({ timeout: 10_000 });
  assert.match(await page.getByLabel("Légende").inputValue(), /La fraise n'est pas une baie\.\s+#fraise #science/);
  // Pas audité : seule « Moi uniquement » est proposée, et rien n'est choisi par défaut
  const options = await page.getByLabel("Qui peut voir cette vidéo ?").locator("option:not([disabled])").allTextContents();
  assert.deepEqual(options, ["Moi uniquement"]);
  const bouton = page.getByRole("button", { name: /Valider pour \d\d:\d\d/ });
  assert.equal(await bouton.isDisabled(), true, "désactivé tant que visibilité et consentement manquent");
  assert.equal(await page.getByLabel("Duo (désactivé dans tes réglages TikTok)").isDisabled(), true);
  assert.equal(await page.getByLabel("Commentaires").isChecked(), false, "interactions décochées par défaut");
  await page.getByLabel("Qui peut voir cette vidéo ?").selectOption("SELF_ONLY");
  await page.getByLabel("Commentaires").check();
  await page.getByText("contenu généré par IA").waitFor();
  assert.equal(await bouton.isDisabled(), true);
  await page.getByRole("checkbox", { name: /J'accepte que cette vidéo soit publiée/ }).check();
  await page.getByLabel("Légende").fill("Ma légende #test");
  await page.screenshot({ path: path.join(os.tmpdir(), "publier-iphone.png"), fullPage: true });
  await bouton.click();
  await page.getByText(/Publication programmée à \d\d:\d\d/).waitFor();
  assert.deepEqual(envoye, { video_id: "vs", titre: "Ma légende #test", privacy_level: "SELF_ONLY", commentaires: true, duo: false, stitch: false,
    commercial: false, ma_marque: false, marque_tierce: false, consentement: true });

  // --- Statistiques sur l'historique ---
  Object.assign(etat.videos[0], { publication_status: "publiee", vues: 12345, likes: 678, commentaires: 9, partages: 3 });
  await page.goto(`http://localhost:${SITE}/app`);
  await page.getByText("👁 12 345 · ❤️ 678 · 💬 9 · 🔁 3").waitFor();

  // --- Tableau de bord admin ---
  const par_jour = Array.from({ length: 30 }, (_, i) => ({ jour: new Date(Date.UTC(2026, 10, 2 + i)).toISOString(), videos: i % 3, cout_usd: (i % 3) * 0.41 }));
  await page.route("**/api/admin/stats", (r: { fulfill: (o: object) => void }) => r.fulfill({ json: {
    utilisateurs: 120, nouveaux_7j: 9, nouveaux_30j: 31, abonnes: { decouverte: 10, createur: 6, pro: 2 }, impayes: 1, annulations_prevues: 2,
    videos_30j: { pret: 380, erreur: 20 }, publications_30j: { publiee: 300 }, cout_30j_usd: 160.4, vues_30j: 450000, par_jour,
    top_couts: [{ email: "tres.long.email.de.test@exemple-de-domaine.fr", plan: "pro", videos: 70, cout_usd: 28.1 }],
    mrr_ttc: 658, encaisse_30j_ttc: 640, cout_30j_eur: 147.57, marge_30j_eur: 385.76, marge_base: "encaisse" } }));
  await page.goto(`http://localhost:${SITE}/admin`);
  for (const t of ["658,00 €", "640,00 €", "147,57 €", "385,76 €", "18 abonnés actifs", "15 %", "5 %", "450 000"]) await page.getByText(t).first().waitFor();
  await page.getByRole("button", { name: /^2 nov\. : / }).focus();
  await page.getByText(/^2 nov\. · 0 vidéo · 0,00 \$$/).waitFor();
  await page.getByRole("button", { name: /^3 nov\. : / }).click();
  await page.getByText(/^3 nov\. · 1 vidéo · 0,41 \$$/).waitFor();
  const deborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(deborde <= 0, `pas de défilement horizontal (${deborde}px)`);
  await page.screenshot({ path: path.join(os.tmpdir(), "admin-iphone.png"), fullPage: true });
  await page.unroute("**/api/admin/stats");
  await page.route("**/api/admin/stats", (r: { fulfill: (o: object) => void }) => r.fulfill({ status: 403, json: { erreur: "Réservé à l'administrateur." } }));
  await page.reload();
  await page.getByText("Réservé à l'administrateur.").waitFor();

  // --- Mon compte : export et suppression ---
  let suppression: Record<string, unknown> | null = null;
  await page.route("**/api/compte/supprimer", (r: { request: () => { postDataJSON: () => Record<string, unknown> }; fulfill: (o: object) => void }) => {
    suppression = r.request().postDataJSON();
    r.fulfill({ json: { ok: true } });
  });
  await page.goto(`http://localhost:${SITE}/compte`);
  await page.getByText("moi@test.fr").waitFor();
  assert.equal(await page.getByRole("link", { name: "Exporter mes données" }).getAttribute("href"), "/api/compte/export");
  const supprimer = page.getByRole("button", { name: "Supprimer définitivement mon compte" });
  assert.equal(await supprimer.isDisabled(), true);
  await page.getByLabel("Tape SUPPRIMER pour confirmer").fill("SUPPRIMER");
  await page.screenshot({ path: path.join(os.tmpdir(), "compte-iphone.png"), fullPage: true });
  await supprimer.click();
  await page.waitForURL(`http://localhost:${SITE}/`);
  assert.deepEqual(suppression, { confirmation: "SUPPRIMER" });

  assert.deepEqual(erreurs, [], "aucune erreur JavaScript");
  console.log("ÉCRAN OK — capture :", path.join(os.tmpdir(), "ecran-iphone.png"));
} catch (e) {
  console.error("ÉCRAN EN ÉCHEC :", e);
  process.exitCode = 1;
} finally {
  await browser.close();
  process.kill(-site.pid!);
  process.exit(); // garde process.exitCode : un échec reste un échec
}
