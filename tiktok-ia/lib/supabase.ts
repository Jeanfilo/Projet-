// Client Supabase côté navigateur : la sécurité (RLS) garantit que chacun ne voit que ses données.
import { createBrowserClient } from "@supabase/ssr";
import type { PlanId } from "./plans";

export const supabase = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export type Abonnement = {
  plan: PlanId | null; quota: number; status: string; periode_debut: string; periode_fin: string; annulation_le: string | null;
};

// Vidéos utilisées sur la période en cours (les échecs ne comptent pas, comme dans la base).
export async function chargerAbonnement() {
  const db = supabase();
  const { data: ab } = await db.from("abonnements").select("plan, quota, status, periode_debut, periode_fin, annulation_le").maybeSingle();
  if (!ab) return { ab: null, utilisees: 0 };
  const { count } = await db.from("videos").select("id", { count: "exact", head: true })
    .neq("status", "erreur").gte("created_at", ab.periode_debut);
  return { ab: ab as Abonnement, utilisees: count ?? 0 };
}
