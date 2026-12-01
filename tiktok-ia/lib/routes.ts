// Qui peut voir quoi. Fonctions pures, testées dans test/securite.test.ts.
const PAGES_PUBLIQUES = ["/", "/mentions-legales", "/cgv", "/confidentialite"];
const PREFIXES_PUBLICS = ["/login", "/auth", "/api/stripe/webhook", "/api/sante"];

// Un préfixe couvre le chemin lui-même et ses sous-chemins (« /auth/callback »), pas « /authx ».
export const estPublique = (chemin: string) =>
  PAGES_PUBLIQUES.includes(chemin) || PREFIXES_PUBLICS.some((p) => chemin === p || chemin.startsWith(`${p}/`));

// Chemin de retour après connexion : seulement un chemin interne (évite les redirections vers un autre site).
export const retourSur = (s: string | null | undefined) =>
  s && /^\/(?![/\\])/.test(s) ? s : "/app";

export type Decision = { rediriger?: string; refuser?: true } | null;
export function decider(chemin: string, recherche: string, connecte: boolean): Decision {
  if (connecte && (chemin === "/" || chemin === "/login")) return { rediriger: "/app" };
  if (connecte || estPublique(chemin)) return null;
  if (chemin.startsWith("/api/")) return { refuser: true }; // une API répond 401, pas une page de connexion
  return { rediriger: `/login?suivant=${encodeURIComponent(chemin + recherche)}` };
}

// Protection CSRF en plus des cookies SameSite : un POST doit venir de notre propre site.
export const memeOrigine = (req: Request) => {
  const o = req.headers.get("origin");
  return !!o && o === (process.env.SITE_URL ?? new URL(req.url).origin);
};
