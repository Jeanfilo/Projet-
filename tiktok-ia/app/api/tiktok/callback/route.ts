// Retour de TikTok après autorisation : on vérifie le state puis on enregistre le compte.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { admin } from "@/lib/stripe";
import { utilisateur } from "@/lib/supabase-server";
import { log } from "@/lib/log";
import { connecter } from "@/lib/tiktok";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const attendu = (await cookies()).get("tiktok_state")?.value;
  const retour = (r: string) => {
    const res = NextResponse.redirect(`${process.env.SITE_URL}/series?tiktok=${r}`);
    res.cookies.delete("tiktok_state"); // usage unique
    return res;
  };
  const user = await utilisateur();
  const code = url.searchParams.get("code");
  if (!user || !code || !attendu || url.searchParams.get("state") !== attendu) return retour("refuse");
  try {
    await connecter(admin(), user.id, code);
    return retour("ok");
  } catch (e) {
    log("error", "tiktok_connexion", { user: user.id, erreur: e });
    return retour("erreur");
  }
}
