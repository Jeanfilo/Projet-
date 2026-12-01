import { origine, portail } from "@/lib/stripe";
import { utilisateur } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const user = await utilisateur();
  if (!user) return Response.json({ erreur: "Connecte-toi d'abord." }, { status: 401 });
  return Response.json(await portail(user.id, origine(req)));
}
