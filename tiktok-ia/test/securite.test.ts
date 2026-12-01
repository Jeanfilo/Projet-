// Sécurité : accès aux pages, redirections, origine des requêtes, chiffrement des jetons, journaux,
// et aucun secret dans le code envoyé au navigateur.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { chiffrer, dechiffrer } from "../lib/chiffrement.ts";
import { log } from "../lib/log.ts";
import { decider, memeOrigine, retourSur } from "../lib/routes.ts";

const root = path.resolve(import.meta.dirname, "..");

test("accès : pages publiques, pages privées, API privées", () => {
  for (const p of ["/", "/cgv", "/confidentialite", "/mentions-legales", "/login", "/auth/callback", "/api/stripe/webhook", "/api/sante"]) {
    assert.equal(decider(p, "", false), null, `${p} doit être publique`);
  }
  for (const p of ["/app", "/facturation", "/series", "/compte", "/publier/x"]) {
    assert.deepEqual(decider(p, "?a=1", false), { rediriger: `/login?suivant=${encodeURIComponent(p + "?a=1")}` });
  }
  for (const p of ["/api/compte/export", "/api/compte/supprimer", "/api/tiktok/valider", "/api/stripe/checkout", "/api/stripe/webhookX"]) {
    assert.deepEqual(decider(p, "", false), { refuser: true }, `${p} doit répondre 401`);
  }
  assert.deepEqual(decider("/", "", true), { rediriger: "/app" });
  assert.deepEqual(decider("/login", "", true), { rediriger: "/app" });
  assert.equal(decider("/cgv", "", true), null);
  assert.deepEqual(decider("/loginx", "", false), { rediriger: "/login?suivant=%2Floginx" }); // pas de faux préfixe public
});

test("retour après connexion : jamais vers un autre site", () => {
  assert.equal(retourSur("/facturation?plan=pro"), "/facturation?plan=pro");
  for (const mauvais of ["https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)", "", null, undefined]) {
    assert.equal(retourSur(mauvais), "/app", String(mauvais));
  }
});

test("origine : un POST d'un autre site est refusé", () => {
  process.env.SITE_URL = "https://site.fr";
  const req = (origin?: string) => new Request("http://interne:8080/api/x", { method: "POST", headers: origin ? { origin } : {} });
  assert.equal(memeOrigine(req("https://site.fr")), true);
  assert.equal(memeOrigine(req("https://evil.com")), false);
  assert.equal(memeOrigine(req("https://site.fr.evil.com")), false);
  assert.equal(memeOrigine(req()), false);
});

test("jetons chiffrés : aller-retour, falsification détectée, mauvaise clé refusée", () => {
  process.env.TOKENS_KEY = Buffer.alloc(32, 9).toString("base64");
  const c = chiffrer("act.secret-token");
  assert.ok(!c.includes("secret-token"));
  assert.notEqual(chiffrer("act.secret-token"), c); // IV aléatoire
  assert.equal(dechiffrer(c), "act.secret-token");
  const [v, iv, tag, d] = c.split(":");
  const falsifie = `${v}:${iv}:${tag}:${Buffer.from(Buffer.from(d, "base64").map((b, i) => (i === 0 ? b ^ 1 : b))).toString("base64")}`;
  assert.throws(() => dechiffrer(falsifie));
  process.env.TOKENS_KEY = Buffer.alloc(32, 8).toString("base64");
  assert.throws(() => dechiffrer(c));
  process.env.TOKENS_KEY = "trop-courte";
  assert.throws(() => chiffrer("x"), /TOKENS_KEY/);
});

test("journaux : JSON, secrets masqués même imbriqués", () => {
  const lignes: string[] = [];
  const avant = console.log;
  console.log = (l: string) => lignes.push(l);
  try {
    log("info", "essai", { user: "u1", access_token: "AAA", config: { STRIPE_SECRET_KEY: "BBB", headers: { Authorization: "Bearer CCC" } }, erreur: new Error("boum") });
  } finally {
    console.log = avant;
  }
  const o = JSON.parse(lignes[0]);
  assert.equal(o.evt, "essai");
  assert.equal(o.user, "u1");
  assert.equal(o.erreur.message, "boum");
  assert.doesNotMatch(lignes[0], /AAA|BBB|CCC/);
});

test("aucun secret dans le code envoyé au navigateur", { timeout: 300_000 }, () => {
  // Build avec des secrets « canaris » : s'ils apparaissent dans .next/static, une clé fuit côté client.
  const canaris = {
    SUPABASE_SERVICE_ROLE_KEY: "CANARI_SERVICE", STRIPE_SECRET_KEY: "sk_test_CANARI", STRIPE_WEBHOOK_SECRET: "whsec_CANARI",
    TIKTOK_CLIENT_SECRET: "CANARI_TIKTOK", TOKENS_KEY: "CANARI_TOKENS", RESEND_API_KEY: "re_CANARI", ANTHROPIC_API_KEY: "sk-ant-CANARI",
    ELEVENLABS_API_KEY: "CANARI_ELEVEN", FAL_KEY: "CANARI_FAL",
  };
  execFileSync("npx", ["next", "build"], { cwd: root, env: { ...process.env, ...canaris, NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co", NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon" }, stdio: "ignore" });
  const fichiers = (d: string): string[] => readdirSync(d).flatMap((f) => {
    const p = path.join(d, f);
    return statSync(p).isDirectory() ? fichiers(p) : [p];
  });
  const statiques = fichiers(path.join(root, ".next/static"));
  assert.ok(statiques.length > 0);
  for (const f of statiques) {
    const contenu = readFileSync(f, "utf8");
    for (const [nom, valeur] of Object.entries(canaris)) {
      assert.ok(!contenu.includes(valeur) && !contenu.includes(nom), `${nom} présent dans ${path.relative(root, f)}`);
    }
  }
});
