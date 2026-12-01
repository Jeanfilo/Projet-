import { admin } from "@/lib/stripe";
import { utilisateur } from "@/lib/supabase-server";

export async function POST() {
  const user = await utilisateur();
  if (!user) return Response.json({ erreur: "Connecte-toi d'abord." }, { status: 401 });
  const { error } = await admin().from("tiktok_comptes").delete().eq("user_id", user.id);
  return Response.json(error ? { erreur: error.message } : { ok: true });
}
