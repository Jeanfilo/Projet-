import { checkout, origine } from "@/lib/stripe";
import { utilisateur } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const user = await utilisateur();
  if (!user) return Response.json({ erreur: "Connecte-toi d'abord." }, { status: 401 });
  const { plan } = (await req.json().catch(() => ({}))) as { plan?: string };
  return Response.json(await checkout({ id: user.id, email: user.email }, plan ?? "", origine(req)));
}
