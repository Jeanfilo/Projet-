// Journaux structurés : une ligne JSON par événement, lisible et filtrable dans Railway (ex. niveau:error).
// Les champs sensibles sont masqués, même imbriqués, pour qu'aucun secret ne finisse dans les logs.
const SENSIBLE = /token|secret|key|authorization|password|cookie/i;

function masquer(v: unknown, profondeur = 0): unknown {
  if (v instanceof Error) return { message: v.message, nom: v.name };
  if (!v || typeof v !== "object" || profondeur > 4) return v;
  if (Array.isArray(v)) return v.map((x) => masquer(x, profondeur + 1));
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, SENSIBLE.test(k) ? "[masqué]" : masquer(x, profondeur + 1)]));
}

export function log(niveau: "info" | "warn" | "error", evt: string, donnees: Record<string, unknown> = {}) {
  const ligne = JSON.stringify({ t: new Date().toISOString(), niveau, evt, ...(masquer(donnees) as object) });
  (niveau === "error" ? console.error : console.log)(ligne);
}
