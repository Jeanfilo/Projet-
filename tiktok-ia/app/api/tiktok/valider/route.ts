// L'utilisateur valide une vidéo : on revérifie tout côté serveur avec les infos fraîches du compte TikTok.
import { api } from "@/lib/api";
import { valider, type Choix } from "@/lib/publication";
import { admin } from "@/lib/stripe";
import { AUDITE, createur, jeton } from "@/lib/tiktok";

export const POST = api(async (req, user) => {
  const body = (await req.json().catch(() => ({}))) as Choix & { video_id?: string };
  if (typeof body.video_id !== "string") return { erreur: "Vidéo manquante." };
  const db = admin();
  return valider(db, user.id, body.video_id, body, await createur(await jeton(db, user.id)), AUDITE());
});
