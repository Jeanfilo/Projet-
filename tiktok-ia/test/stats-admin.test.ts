// Statistiques TikTok (relevé par le worker) et tableau de bord admin (accès, revenus, marge).
import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { estAdmin, statsAdmin } from "../lib/admin.ts";
import { worker } from "./outils-worker.ts";

const U = "00000000-0000-0000-0000-0000000000e1";
const majs = (out: string) => out.split("\n").filter((l) => l.startsWith("MAJ ")).map((l) => JSON.parse(l.slice(4)));

test("publication publique : l'identifiant du post TikTok est gardé pour les stats", { timeout: 60_000 }, async () => {
  const out = await worker({
    FAKE_POST_ID: "7350000000000000001",
    FAKE_PUBLICATION: JSON.stringify({ id: "p1", user_id: U, fichier: `${U}/p1.mp4`, publication_status: "en_publication",
      publication: { title: "x", privacy_level: "PUBLIC_TO_EVERYONE", disable_comment: true, disable_duet: true, disable_stitch: true,
        brand_content_toggle: false, brand_organic_toggle: false, is_aigc: true } }),
  }, /"evt":"publiee"/);
  const m = majs(out).at(-1)!;
  assert.equal(m.publication_status, "publiee");
  assert.equal(m.tiktok_video_id, "7350000000000000001"); // en texte : trop grand pour un nombre JavaScript exact
});

test("stats : relevées chez TikTok et écrites sur chaque vidéo", { timeout: 60_000 }, async () => {
  const out = await worker({
    FAKE_STATS: JSON.stringify([{ id: "a", user_id: U, tiktok_video_id: "111" }, { id: "b", user_id: U, tiktok_video_id: "222" }]),
  }, /"evt":"stats_relevees"/);
  const requete = out.split("\n").find((l) => l.startsWith("TIKTOK /v2/video/query/"))!;
  assert.deepEqual(JSON.parse(requete.split(" ").slice(2).join(" ")), { filters: { video_ids: ["111", "222"] } });
  const stats = majs(out).filter((m) => "vues" in m);
  assert.deepEqual(stats.map((m) => [m.vues, m.likes, m.commentaires, m.partages]), [[1000, 50, 4, 2], [2000, 50, 4, 2]]);
});

test("admin : seuls les emails de ADMIN_EMAILS", () => {
  process.env.ADMIN_EMAILS = " Moi@Test.fr , associe@test.fr";
  assert.equal(estAdmin("moi@test.fr"), true);
  assert.equal(estAdmin("ASSOCIE@test.fr"), true);
  assert.equal(estAdmin("autre@test.fr"), false);
  assert.equal(estAdmin(undefined), false);
  assert.equal(estAdmin("moi@test.fr.evil.com"), false);
  process.env.ADMIN_EMAILS = "";
  assert.equal(estAdmin(""), false, "liste vide : personne");
});

test("admin : revenu récurrent, encaissé Stripe (toutes les pages), marge", async () => {
  let stripeEnPanne = false;
  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const req = new Request(input, init);
    const url = new URL(req.url);
    const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json" } });
    if (url.pathname === "/rest/v1/rpc/stats_admin") return json({ abonnes: { decouverte: 2, createur: 1, pro: 1 }, cout_30j_usd: 10, par_jour: [] });
    if (url.hostname === "api.stripe.com") {
      if (stripeEnPanne) return json({ error: { type: "api_error", message: "panne" } }, 500);
      assert.equal(url.searchParams.get("status"), "paid");
      const page2 = url.searchParams.get("starting_after") === "in_2";
      const f = (id: string, amount: number, currency = "eur") => ({ id, object: "invoice", amount_paid: amount, currency });
      return json({ object: "list", url: "/v1/invoices", has_more: !page2, data: page2 ? [f("in_3", 9900)] : [f("in_1", 1900), f("in_2", 4500), f("in_x", 1000, "usd")].filter((x) => x.id !== "in_x").concat([]) });
    }
    throw new Error(`Appel inattendu ${req.url}`);
  };
  const db = createClient("https://projet.supabase.co", "service", { auth: { persistSession: false } });
  const stripe = new Stripe("sk_test_x", { httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 0 });
  const s = await statsAdmin(db, stripe);
  assert.equal(s.mrr_ttc, 2 * 19 + 45 + 99);
  assert.equal(s.encaisse_30j_ttc, 19 + 45 + 99, "les 2 pages de factures");
  assert.equal(s.cout_30j_eur, 9.2);
  assert.equal(s.marge_30j_eur, Math.round(((163 / 1.2) - 9.2) * 100) / 100);
  assert.equal(s.marge_base, "encaisse");

  stripeEnPanne = true;
  const s2 = await statsAdmin(db, stripe);
  assert.equal(s2.encaisse_30j_ttc, null, "Stripe en panne : indiqué, pas inventé");
  assert.equal(s2.marge_base, "mrr");
});
