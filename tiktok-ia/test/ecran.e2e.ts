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
const etat = { niches: [] as string[], videos: [] as Record<string, unknown>[], appels: [] as string[] };
const SCRIPT = { titre: "Le secret de la fraise", scenes: [], description: "La fraise n'est pas une baie.", hashtags: ["#fraise", "#science"] };

createServer((req, res) => {
  const url = new URL(req.url!, `http://localhost:${SUPA}`);
  etat.appels.push(`${req.method} ${url.pathname}${url.search}`);
  const cors = { "Access-Control-Allow-Origin": req.headers.origin ?? "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS", "Access-Control-Expose-Headers": "*" };
  const json = (data: unknown, status = 200) => { res.writeHead(status, { ...cors, "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
  if (req.method === "OPTIONS") return json({});
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const p = url.pathname;
    if (p === "/auth/v1/user") return req.headers.authorization ? json(user) : json({ message: "no" }, 401);
    if (p === "/rest/v1/niches_choisies" && req.method === "GET") return json(etat.niches.map((niche) => ({ niche })));
    if (p === "/rest/v1/niches_choisies" && req.method === "POST") { etat.niches.push(JSON.parse(body).niche); return json(null, 201); }
    if (p === "/rest/v1/niches_choisies" && req.method === "DELETE") {
      etat.niches = etat.niches.filter((n) => `eq.${n}` !== url.searchParams.get("niche")); return json(null, 204);
    }
    if (p === "/rest/v1/videos" && req.method === "GET") {
      const out = structuredClone(etat.videos);
      // Le « worker » termine la vidéo en attente entre deux rafraîchissements
      for (const v of etat.videos) if (v.status === "en_attente") Object.assign(v, { status: "pret", etape: "Terminé", fichier: "u1/v.mp4", script: SCRIPT, cout_total_usd: 0.26 });
      return json(out);
    }
    if (p === "/rest/v1/videos" && req.method === "POST") {
      if (etat.videos.length >= 5) return json({ code: "P0001", message: "Limite atteinte : 5 vidéos par 24 h. Réessaie plus tard.", details: null, hint: null }, 400);
      etat.videos.unshift({ id: `v${etat.videos.length}`, niche: JSON.parse(body).niche, status: "en_attente", etape: "En file d'attente", erreur: null, script: null, cout_total_usd: 0, fichier: null, created_at: new Date().toISOString() });
      return json(null, 201);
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
  // Sans session : renvoyé vers la connexion
  const anonyme = await (await browser.newContext(devices["iPhone 13"])).newPage();
  await anonyme.goto(`http://localhost:${SITE}/`);
  assert.match(anonyme.url(), /\/login$/);

  const ctx = await browser.newContext(devices["iPhone 13"]);
  await ctx.addCookies([{ name: "sb-localhost-auth-token", value: `base64-${b64url(session)}`, domain: "localhost", path: "/" }]);
  const page = await ctx.newPage();
  const erreurs: string[] = [];
  page.on("pageerror", (e: Error) => erreurs.push(e.message));
  await page.goto(`http://localhost:${SITE}/`);
  assert.match(page.url(), /:\d+\/$/, "connecté : reste sur l'accueil");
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
