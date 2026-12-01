// Tableau de bord admin : accès réservé aux emails de ADMIN_EMAILS, chiffres calculés côté serveur.
import type { SupabaseClient } from "@supabase/supabase-js";
import type Stripe from "stripe";
import { PLANS, type PlanId } from "./plans.ts";

export const estAdmin = (email: string | undefined) =>
  !!email && (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());

// shortcut: taux de change fixe pour comparer coûts ($) et revenus (€) ; à rendre dynamique si l'écart compte.
const EUR_PAR_USD = Number(process.env.EUR_PAR_USD ?? 0.92);
const TVA = 1.2; // prix TTC ; mettre 1 en franchise de TVA

export async function statsAdmin(db: SupabaseClient, stripe: Stripe) {
  const { data, error } = await db.rpc("stats_admin");
  if (error) throw new Error(error.message);
  const s = data as { abonnes: Record<string, number>; cout_30j_usd: number } & Record<string, unknown>;
  const mrr = Object.entries(s.abonnes).reduce((t, [p, n]) => t + (PLANS[p as PlanId]?.prix ?? 0) * n, 0);

  // Encaissé réel sur 30 jours (factures payées chez Stripe). Si Stripe ne répond pas, on l'indique sans bloquer la page.
  let encaisse: number | null = 0;
  try {
    const depuis = Math.floor(Date.now() / 1000) - 30 * 86400;
    for await (const f of stripe.invoices.list({ status: "paid", created: { gte: depuis }, limit: 100 })) {
      if (f.currency === "eur") encaisse += f.amount_paid / 100;
    }
  } catch {
    encaisse = null;
  }
  const coutEur = Number(s.cout_30j_usd) * EUR_PAR_USD;
  const revenuHt = (encaisse ?? mrr) / TVA;
  return {
    ...s,
    mrr_ttc: mrr,
    encaisse_30j_ttc: encaisse === null ? null : Math.round(encaisse * 100) / 100,
    cout_30j_eur: Math.round(coutEur * 100) / 100,
    marge_30j_eur: Math.round((revenuHt - coutEur) * 100) / 100,
    marge_base: encaisse === null ? "mrr" : "encaisse",
  };
}
