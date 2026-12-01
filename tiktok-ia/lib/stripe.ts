// Stripe : paiement (Checkout), gestion d'abonnement (portail client) et webhooks.
// Côté serveur uniquement : utilise les clés secrètes.
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { log } from "./log.ts";
import { PLANS, type PlanId } from "./plans.ts";

// Client « fetch » : marche partout et se teste sans réseau.
export const stripe = () => new Stripe(process.env.STRIPE_SECRET_KEY!, { httpClient: Stripe.createFetchHttpClient() });
export const admin = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

const prixStripe = (plan: PlanId) => process.env[`STRIPE_PRICE_${plan.toUpperCase()}`];
export const planDuPrix = (priceId: string) => (Object.keys(PLANS) as PlanId[]).find((p) => prixStripe(p) === priceId) ?? null;
// Tant qu'un abonnement est dans un de ces états, on n'en crée pas un 2e : on passe par le portail.
const EN_COURS = ["active", "trialing", "past_due", "unpaid", "incomplete"];
const iso = (s: number) => new Date(s * 1000).toISOString();
const idDe = (x: string | { id: string }) => (typeof x === "string" ? x : x.id);

// Recopie l'état réel de l'abonnement depuis Stripe : on ne se fie pas au contenu de l'événement,
// qui peut arriver en retard ou dans le désordre.
export async function synchroniser(subscriptionId: string, userIdIndice?: string | null) {
  const sub = await stripe().subscriptions.retrieve(subscriptionId);
  const userId = sub.metadata.user_id || userIdIndice;
  if (!userId) throw new Error(`Abonnement ${sub.id} sans user_id`);
  const db = admin();
  const { data: actuel, error: e1 } = await db.from("abonnements").select("stripe_subscription_id").eq("user_id", userId).maybeSingle();
  if (e1) throw new Error(e1.message);
  // Un événement tardif d'un ancien abonnement terminé n'écrase pas l'abonnement plus récent.
  if (actuel && actuel.stripe_subscription_id !== sub.id && !EN_COURS.includes(sub.status)) return;

  const item = sub.items.data[0];
  const plan = planDuPrix(item.price.id);
  const { error } = await db.from("abonnements").upsert({
    user_id: userId,
    stripe_customer_id: idDe(sub.customer),
    stripe_subscription_id: sub.id,
    plan,
    quota: plan ? PLANS[plan].quota : 0,
    status: sub.status,
    periode_debut: iso(item.current_period_start),
    periode_fin: iso(item.current_period_end),
    annulation_le: sub.cancel_at ? iso(sub.cancel_at) : sub.cancel_at_period_end ? iso(item.current_period_end) : null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

export async function webhook(req: Request): Promise<Response> {
  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(
      await req.text(), req.headers.get("stripe-signature") ?? "", process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    log("warn", "stripe_signature_invalide");
    return new Response("Signature invalide", { status: 400 });
  }
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object;
        if (s.mode === "subscription" && s.subscription) await synchroniser(idDe(s.subscription), s.client_reference_id);
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await synchroniser(event.data.object.id);
        break;
      case "invoice.paid":
      case "invoice.payment_failed": {
        const s = event.data.object.parent?.subscription_details?.subscription;
        if (s) await synchroniser(idDe(s));
        break;
      }
    }
  } catch (e) {
    log("error", "stripe_webhook", { type: event.type, evenement: event.id, erreur: e });
    return new Response("Erreur, Stripe va relancer", { status: 500 });
  }
  return Response.json({ recu: true });
}

type Utilisateur = { id: string; email?: string };

export async function checkout(user: Utilisateur, plan: string, origine: string): Promise<{ url?: string | null; erreur?: string }> {
  if (!(plan in PLANS) || !prixStripe(plan as PlanId)) return { erreur: "Formule inconnue." };
  const { data: ab } = await admin().from("abonnements").select("stripe_customer_id, status").eq("user_id", user.id).maybeSingle();
  if (ab && EN_COURS.includes(ab.status)) return { erreur: "Tu as déjà un abonnement : change de formule avec « Gérer mon abonnement »." };
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: prixStripe(plan as PlanId), quantity: 1 }],
    ...(ab?.stripe_customer_id ? { customer: ab.stripe_customer_id } : { customer_email: user.email }),
    client_reference_id: user.id,
    subscription_data: { metadata: { user_id: user.id } },
    // CGV acceptées et exécution immédiate demandée (droit de rétractation) : case à cocher obligatoire chez Stripe.
    // Nécessite l'URL des CGV dans Stripe → Paramètres → Détails publics.
    consent_collection: { terms_of_service: "required" },
    custom_text: { terms_of_service_acceptance: { message:
      `J'accepte les [conditions générales](${origine}/cgv) et je demande que le service commence immédiatement. Si je me rétracte sous 14 jours, je paierai les vidéos déjà générées.` } },
    success_url: `${origine}/facturation?ok=1`,
    cancel_url: `${origine}/facturation`,
    locale: "fr",
  });
  return { url: session.url };
}

// Portail Stripe : changer de formule, de carte, voir les factures, annuler.
export async function portail(userId: string, origine: string): Promise<{ url?: string; erreur?: string }> {
  const { data: ab } = await admin().from("abonnements").select("stripe_customer_id").eq("user_id", userId).maybeSingle();
  if (!ab?.stripe_customer_id) return { erreur: "Aucun abonnement Stripe." };
  const s = await stripe().billingPortal.sessions.create({ customer: ab.stripe_customer_id, return_url: `${origine}/facturation` });
  return { url: s.url };
}

// L'en-tête Origin d'un appel du navigateur donne l'adresse publique (https), même derrière le proxy de Railway.
export const origine = (req: Request) => req.headers.get("origin") ?? new URL(req.url).origin;
