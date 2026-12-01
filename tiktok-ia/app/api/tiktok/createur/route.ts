// Infos du compte TikTok à afficher sur l'écran de validation (pseudo, visibilités possibles, interactions).
import { admin } from "@/lib/stripe";
import { utilisateur } from "@/lib/supabase-server";
import { AUDITE, createur, jeton } from "@/lib/tiktok";

export async function GET() {
  const user = await utilisateur();
  if (!user) return Response.json({ erreur: "Connecte-toi d'abord." }, { status: 401 });
  try {
    return Response.json({ createur: await createur(await jeton(admin(), user.id)), audite: AUDITE() });
  } catch (e) {
    return Response.json({ erreur: e instanceof Error ? e.message : "Erreur TikTok" }, { status: 400 });
  }
}
