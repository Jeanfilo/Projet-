// L'utilisateur valide une vidéo : on revérifie tout côté serveur avec les infos fraîches du compte TikTok.
import { valider, type Choix } from "@/lib/publication";
import { admin } from "@/lib/stripe";
import { utilisateur } from "@/lib/supabase-server";
import { AUDITE, createur, jeton } from "@/lib/tiktok";

export async function POST(req: Request) {
  const user = await utilisateur();
  if (!user) return Response.json({ erreur: "Connecte-toi d'abord." }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as Choix & { video_id?: string };
  if (typeof body.video_id !== "string") return Response.json({ erreur: "Vidéo manquante." }, { status: 400 });
  try {
    const db = admin();
    const info = await createur(await jeton(db, user.id));
    return Response.json(await valider(db, user.id, body.video_id, body, info, AUDITE()));
  } catch (e) {
    return Response.json({ erreur: e instanceof Error ? e.message : "Erreur TikTok" }, { status: 400 });
  }
}
