// Informations légales affichées dans les mentions légales, les CGV et la politique de confidentialité.
// ⚠️ À compléter avant d'ouvrir au public : tout ce qui contient « À COMPLÉTER » s'affiche tel quel sur le site.
export const ENTREPRISE = {
  produit: "Vidéos TikTok IA",
  raisonSociale: "[À COMPLÉTER : ton nom ou ta société]",
  statut: "[À COMPLÉTER : ex. entrepreneur individuel (micro-entreprise)]",
  siret: "[À COMPLÉTER : SIRET]",
  adresse: "[À COMPLÉTER : adresse postale]",
  email: "[À COMPLÉTER : contact@ton-domaine]",
  directeurPublication: "[À COMPLÉTER : ton nom]",
  tva: "[À COMPLÉTER : n° de TVA, ou « TVA non applicable, art. 293 B du CGI »]",
  mediateur: "[À COMPLÉTER : nom et site du médiateur de la consommation auquel tu adhères]",
  // Adresse légale indiquée dans les conditions de chaque hébergeur (obligation LCEN)
  adresseRailway: "[À COMPLÉTER : adresse de Railway, voir railway.com/legal]",
  adresseSupabase: "[À COMPLÉTER : adresse de Supabase, voir supabase.com/legal]",
  majLe: "1er décembre 2026",
};

// Sous-traitants qui reçoivent des données personnelles (repris dans la politique de confidentialité).
export const SOUS_TRAITANTS = [
  { nom: "Supabase", role: "comptes, base de données, stockage des vidéos", lieu: "Union européenne (région choisie à la création du projet)" },
  { nom: "Railway", role: "hébergement du site et du worker", lieu: "États-Unis ou UE selon la région choisie" },
  { nom: "Stripe", role: "paiement et facturation", lieu: "UE / États-Unis" },
  { nom: "Anthropic (Claude)", role: "écriture des scripts (aucune donnée personnelle envoyée)", lieu: "États-Unis" },
  { nom: "ElevenLabs", role: "voix off (aucune donnée personnelle envoyée)", lieu: "États-Unis / UE" },
  { nom: "fal.ai", role: "images (aucune donnée personnelle envoyée)", lieu: "États-Unis" },
  { nom: "Resend", role: "emails de service", lieu: "États-Unis" },
  { nom: "TikTok", role: "connexion du compte et publication, à ta demande", lieu: "selon TikTok" },
];
