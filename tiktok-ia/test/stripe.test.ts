// Webhooks et paiement Stripe, avec un faux Stripe et un faux Supabase (aucun appel réel).
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import Stripe from "stripe";
import { checkout, portail, webhook } from "../lib/stripe.ts";

Object.assign(process.env, {
  STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_test",
  STRIPE_PRICE_DECOUVERTE: "price_dec", STRIPE_PRICE_CREATEUR: "price_cre", STRIPE_PRICE_PRO: "price_pro",
  NEXT_PUBLIC_SUPABASE_URL: "https://projet.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service",
});

const T0 = 1_780_000_000, T1 = T0 + 30 * 86400;
let subs: Record<string, object>, lignes: Record<string, Record<string, unknown>>, stripeAppels: { url: string; body: string }[];
let upsertEnPanne = false;

beforeEach(() => {
  subs = {};
  lignes = {};
  stripeAppels = [];
  upsertEnPanne = false;
});
const sub = (id: string, o: Partial<{ status: string; user: string; prix: string; cancel_at_period_end: boolean }> = {}) =>
  (subs[id] = {
    id, object: "subscription", customer: "cus_1", status: o.status ?? "active",
    metadata: o.user === "" ? {} : { user_id: o.user ?? "u1" },
    cancel_at: null, cancel_at_period_end: o.cancel_at_period_end ?? false,
    items: { object: "list", data: [{ id: "si_1", price: { id: o.prix ?? "price_cre" }, current_period_start: T0, current_period_end: T1 }] },
  });

globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
  const req = new Request(input, init);
  const url = new URL(req.url);
  const body = req.method === "GET" ? "" : await req.text();
  const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json" } });
  if (url.hostname === "api.stripe.com") {
    stripeAppels.push({ url: url.pathname, body });
    const m = url.pathname.match(/^\/v1\/subscriptions\/(.+)$/);
    if (m) return json(subs[m[1]]);
    if (url.pathname === "/v1/checkout/sessions") return json({ id: "cs_1", object: "checkout.session", url: "https://checkout.stripe.com/c/cs_1" });
    if (url.pathname === "/v1/billing_portal/sessions") return json({ id: "bps_1", object: "billing_portal.session", url: "https://billing.stripe.com/p/1" });
  }
  if (url.pathname === "/rest/v1/abonnements" && req.method === "GET") {
    const u = url.searchParams.get("user_id")!.replace("eq.", "");
    return json(lignes[u] ? [lignes[u]] : []);
  }
  if (url.pathname === "/rest/v1/abonnements" && req.method === "POST") {
    if (upsertEnPanne) return json({ message: "base indisponible" }, 503);
    const l = JSON.parse(body);
    lignes[l.user_id] = l;
    return new Response(null, { status: 201 });
  }
  throw new Error(`Appel inattendu : ${req.method} ${req.url}`);
};

async function envoyer(type: string, object: object, signature?: string) {
  const payload = JSON.stringify({ id: "evt_1", object: "event", type, data: { object } });
  const header = signature ?? (await new Stripe("sk_test_x").webhooks.generateTestHeaderStringAsync({ payload, secret: "whsec_test" }));
  return webhook(new Request("https://site/api/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": header } }));
}

test("webhook : une signature invalide est refusée sans rien écrire", async () => {
  const r = await envoyer("customer.subscription.updated", { id: "sub_1" }, "t=1,v1=faux");
  assert.equal(r.status, 400);
  assert.deepEqual(lignes, {});
});

test("webhook : paiement réussi → abonnement actif avec le bon quota", async () => {
  sub("sub_1", { user: "" }); // sans metadata : l'utilisateur vient de client_reference_id
  const r = await envoyer("checkout.session.completed", { id: "cs_1", object: "checkout.session", mode: "subscription", subscription: "sub_1", client_reference_id: "u1" });
  assert.equal(r.status, 200);
  assert.deepEqual(
    { ...lignes.u1, updated_at: undefined },
    { user_id: "u1", stripe_customer_id: "cus_1", stripe_subscription_id: "sub_1", plan: "createur", quota: 30, status: "active",
      periode_debut: new Date(T0 * 1000).toISOString(), periode_fin: new Date(T1 * 1000).toISOString(), annulation_le: null, updated_at: undefined },
  );
});

test("webhook : changement de formule, annulation, échec de paiement, fin", async () => {
  sub("sub_1", { prix: "price_pro" });
  await envoyer("customer.subscription.updated", { id: "sub_1" });
  assert.equal(lignes.u1.plan, "pro");
  assert.equal(lignes.u1.quota, 70);

  sub("sub_1", { prix: "price_pro", cancel_at_period_end: true });
  await envoyer("customer.subscription.updated", { id: "sub_1" });
  assert.equal(lignes.u1.annulation_le, new Date(T1 * 1000).toISOString());
  assert.equal(lignes.u1.status, "active"); // reste actif jusqu'à la fin de la période payée

  sub("sub_1", { status: "past_due" });
  await envoyer("invoice.payment_failed", { id: "in_1", object: "invoice", parent: { type: "subscription_details", subscription_details: { subscription: "sub_1" } } });
  assert.equal(lignes.u1.status, "past_due");

  sub("sub_1", { status: "canceled" });
  await envoyer("customer.subscription.deleted", { id: "sub_1" });
  assert.equal(lignes.u1.status, "canceled");
});

test("webhook : un vieil événement d'un ancien abonnement n'écrase pas le nouveau", async () => {
  sub("sub_2");
  await envoyer("customer.subscription.created", { id: "sub_2" });
  sub("sub_1", { status: "canceled" });
  await envoyer("customer.subscription.deleted", { id: "sub_1" });
  assert.equal(lignes.u1.stripe_subscription_id, "sub_2");
  assert.equal(lignes.u1.status, "active");
});

test("webhook : si la base est en panne, réponse 500 pour que Stripe relance", async () => {
  sub("sub_1");
  upsertEnPanne = true;
  const r = await envoyer("customer.subscription.updated", { id: "sub_1" });
  assert.equal(r.status, 500);
});

test("checkout : crée la session, mais jamais un 2e abonnement", async () => {
  assert.deepEqual(await checkout({ id: "u1", email: "a@b.fr" }, "inconnu", "https://site"), { erreur: "Formule inconnue." });

  const { url } = await checkout({ id: "u1", email: "a@b.fr" }, "decouverte", "https://site");
  assert.equal(url, "https://checkout.stripe.com/c/cs_1");
  const p = new URLSearchParams(stripeAppels.at(-1)!.body);
  assert.equal(p.get("mode"), "subscription");
  assert.equal(p.get("line_items[0][price]"), "price_dec");
  assert.equal(p.get("customer_email"), "a@b.fr");
  assert.equal(p.get("client_reference_id"), "u1");
  assert.equal(p.get("subscription_data[metadata][user_id]"), "u1");
  assert.equal(p.get("success_url"), "https://site/facturation?ok=1");
  // CGV + renonciation au délai de rétractation : case obligatoire
  assert.equal(p.get("consent_collection[terms_of_service]"), "required");
  assert.match(p.get("custom_text[terms_of_service_acceptance][message]")!, /\(https:\/\/site\/cgv\).*commence immédiatement/);

  // Ancien client qui se réabonne : on réutilise sa fiche Stripe
  lignes.u1 = { stripe_customer_id: "cus_1", status: "canceled" };
  await checkout({ id: "u1", email: "a@b.fr" }, "pro", "https://site");
  assert.equal(new URLSearchParams(stripeAppels.at(-1)!.body).get("customer"), "cus_1");

  for (const status of ["active", "past_due"]) {
    lignes.u1 = { stripe_customer_id: "cus_1", status };
    const n = stripeAppels.length;
    assert.match((await checkout({ id: "u1" }, "pro", "https://site")).erreur!, /déjà un abonnement/);
    assert.equal(stripeAppels.length, n);
  }
});

test("portail : seulement pour un client Stripe", async () => {
  assert.ok((await portail("u1", "https://site")).erreur);
  lignes.u1 = { stripe_customer_id: "cus_1" };
  assert.equal((await portail("u1", "https://site")).url, "https://billing.stripe.com/p/1");
  assert.equal(new URLSearchParams(stripeAppels.at(-1)!.body).get("return_url"), "https://site/facturation");
});
