// Les 3 formules. Prix TTC en euros par mois, quota de vidéos par mois.
// Calcul : coût max ~0,60 € par vidéo (option A, relances comprises), TVA 20 %, frais Stripe ~1,5 % + 0,25 €.
// Marge brute si TOUT le quota est utilisé : Découverte 59 %, Créateur 49 %, Pro 47 % (plus en pratique).
// Les identifiants Stripe des prix sont dans STRIPE_PRICE_DECOUVERTE, STRIPE_PRICE_CREATEUR, STRIPE_PRICE_PRO.
export const PLANS = {
  decouverte: { nom: "Découverte", prix: 19, quota: 10, pitch: "Pour tester une niche" },
  createur: { nom: "Créateur", prix: 45, quota: 30, pitch: "1 vidéo par jour" },
  pro: { nom: "Pro", prix: 99, quota: 70, pitch: "2 vidéos par jour, plusieurs niches" },
} as const;

export type PlanId = keyof typeof PLANS;
