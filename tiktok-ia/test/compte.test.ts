// RGPD : export (sans jetons) et suppression du compte dans le bon ordre, avec un faux Stripe/Supabase/TikTok.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import { chiffrer } from "../lib/chiffrement.ts";
import { exporter, supprimer } from "../lib/compte.ts";

const U = "00000000-0000-0000-0000-0000000000c1";
Object.assign(process.env, { STRIPE_SECRET_KEY: "sk_test_x", TIKTOK_CLIENT_KEY: "ck", TIKTOK_CLIENT_SECRET: "cs", TOKENS_KEY: Buffer.alloc(32, 3).toString("base64") });
const db = createClient("https://projet.supabase.co", "service", { auth: { persistSession: false } });

let journal: string[];
let stripeEnPanne: false | "panne" | "absent";
let fichiers: string[];
let abo: Record<string, unknown> | null;
beforeEach(() => {
  journal = [];
  stripeEnPanne = false;
  fichiers = [`${U}/v1.mp4`, `${U}/v1/scene-0.jpg`, `${U}/v1/voix.mp3`, `${U}/personnages/fruits.jpg`];
  abo = { stripe_subscription_id: "sub_1", status: "active" };
});

globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
  const req = new Request(input, init);
  const url = new URL(req.url);
  const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json" } });
  const body = req.method === "GET" ? "" : await req.text();
  journal.push(`${req.method} ${url.hostname === "api.stripe.com" ? "stripe" : url.hostname === "open.tiktokapis.com" ? "tiktok" : "supabase"} ${url.pathname}`);
  if (url.hostname === "api.stripe.com") {
    if (stripeEnPanne === "panne") return json({ error: { type: "api_error", message: "panne" } }, 500);
    if (stripeEnPanne === "absent") return json({ error: { type: "invalid_request_error", code: "resource_missing", message: "No such subscription" } }, 404);
    return json({ id: "sub_1", object: "subscription", status: "canceled" });
  }
  if (url.hostname === "open.tiktokapis.com") {
    assert.equal(new URLSearchParams(body).get("token"), "jeton-tiktok"); // révoqué avec le vrai jeton déchiffré
    return json({});
  }
  const t = url.pathname.replace("/rest/v1/", "");
  if (t === "abonnements") return json(abo ? [{ ...abo, plan: "pro", quota: 70 }] : []);
  if (t === "tiktok_comptes") {
    assert.ok(!url.searchParams.get("select")!.includes("refresh_token"), "jamais le refresh_token");
    return json([{ access_token: chiffrer("jeton-tiktok"), display_name: "Moi", avatar_url: null, connecte_le: "2026-01-01" }]);
  }
  if (t === "niches_choisies") return json([{ niche: "faits" }]);
  if (t === "series") return json([{ id: "s1", niche: "faits" }]);
  if (t === "videos") return json([{ id: "v1", fichier: `${U}/v1.mp4`, script: { titre: "x" } }, { id: "v2", fichier: null }]);
  if (url.pathname.startsWith("/storage/v1/object/sign/")) return json({ signedURL: "/object/sign/videos/x?token=t" });
  if (url.pathname === `/storage/v1/object/list/videos`) {
    // Imite le stockage : fichiers directs (avec id) et sous-dossiers (id null) du dossier demandé
    const { prefix } = JSON.parse(body);
    const noms = new Map<string, boolean>();
    for (const f of fichiers.filter((f) => f.startsWith(`${prefix}/`))) {
      const reste = f.slice(prefix.length + 1).split("/");
      noms.set(reste[0], reste.length === 1);
    }
    return json([...noms].map(([name, fichier]) => ({ name, id: fichier ? "id" : null })));
  }
  if (url.pathname === "/storage/v1/object/videos" && req.method === "DELETE") {
    const { prefixes } = JSON.parse(body);
    assert.ok(prefixes.every((p: string) => p.startsWith(`${U}/`)), "ne supprime que les fichiers de l'utilisateur");
    fichiers = fichiers.filter((f) => !prefixes.includes(f));
    return json([]);
  }
  if (url.pathname === `/auth/v1/admin/users/${U}`) return json({ id: U });
  throw new Error(`Appel inattendu : ${req.method} ${req.url}`);
};

test("export : toutes les données, liens de téléchargement, jamais de jeton", async () => {
  const e = await exporter(db, { id: U, email: "moi@test.fr" });
  assert.equal(e.compte.email, "moi@test.fr");
  assert.deepEqual(e.niches, [{ niche: "faits" }]);
  assert.equal(e.series.length, 1);
  assert.equal(e.videos.length, 2);
  assert.match(String(e.videos[0].lien_fichier), /token=t/);
  assert.equal(e.videos[0].fichier, undefined);
  assert.equal((e.abonnement as { plan: string }).plan, "pro");
  // Le faux renvoie un jeton même s'il n'est pas demandé : l'export ne doit en aucun cas le contenir
  assert.ok(!JSON.stringify(e).includes("v1:"), "aucun jeton chiffré dans l'export");
  const select = journal.find((l) => l.includes("tiktok_comptes"));
  assert.ok(select);
});

test("suppression : Stripe d'abord, puis TikTok, fichiers, compte", async () => {
  await supprimer(db, U);
  const etapes = journal.filter((l) => /stripe|tiktok |object\/videos|admin\/users/.test(l) && !l.startsWith("GET")).map((l) => l.split(" ").slice(0, 2).join(" "));
  assert.deepEqual(etapes, ["DELETE stripe", "POST tiktok", "DELETE supabase", "DELETE supabase"]);
  assert.ok(journal.indexOf(`DELETE supabase /auth/v1/admin/users/${U}`) > journal.indexOf("DELETE supabase /storage/v1/object/videos"));
  assert.deepEqual(fichiers, [], "tous les fichiers, sous-dossiers compris");
});

test("suppression : si Stripe ne répond pas, on n'efface RIEN (pas de prélèvement sans compte)", async () => {
  stripeEnPanne = "panne";
  await assert.rejects(supprimer(db, U));
  assert.ok(!journal.some((l) => l.includes("admin/users")), "compte non supprimé");
  assert.equal(fichiers.length, 4, "fichiers gardés");
});

test("suppression : abonnement déjà absent chez Stripe ou résilié → on continue", async () => {
  stripeEnPanne = "absent";
  await supprimer(db, U);
  assert.ok(journal.includes(`DELETE supabase /auth/v1/admin/users/${U}`));
  journal = [];
  abo = { stripe_subscription_id: "sub_1", status: "canceled" };
  await supprimer(db, U);
  assert.ok(!journal.some((l) => l.includes("stripe")), "pas d'appel Stripe pour un abonnement déjà résilié");
});
