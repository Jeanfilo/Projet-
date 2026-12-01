// Enveloppe commune des routes d'API privées : origine vérifiée (POST), utilisateur connecté,
// erreurs journalisées et renvoyées en JSON (jamais une page d'erreur HTML ni un détail technique).
import { log } from "./log.ts";
import { Definitive } from "./pipeline.ts";
import { memeOrigine } from "./routes.ts";
import { utilisateur } from "./supabase-server.ts";

type Gestionnaire = (req: Request, user: { id: string; email?: string }) => Promise<unknown>;

export const api = (fn: Gestionnaire) => async (req: Request) => {
  if (req.method !== "GET" && !memeOrigine(req)) return Response.json({ erreur: "Origine refusée." }, { status: 403 });
  const user = await utilisateur();
  if (!user) return Response.json({ erreur: "Connecte-toi d'abord." }, { status: 401 });
  try {
    const r = await fn(req, { id: user.id, email: user.email });
    return r instanceof Response ? r : Response.json(r);
  } catch (e) {
    log("error", "api", { chemin: new URL(req.url).pathname, user: user.id, erreur: e });
    return e instanceof Definitive
      ? Response.json({ erreur: e.message }, { status: 400 })
      : Response.json({ erreur: "Erreur inattendue, réessaie dans un instant." }, { status: 500 });
  }
};
