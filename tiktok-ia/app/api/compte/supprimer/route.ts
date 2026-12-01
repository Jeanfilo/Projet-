// RGPD : suppression définitive du compte (confirmation tapée par l'utilisateur).
import { api } from "@/lib/api";
import { supprimer } from "@/lib/compte";
import { admin } from "@/lib/stripe";

export const POST = api(async (req, user) => {
  const { confirmation } = (await req.json().catch(() => ({}))) as { confirmation?: string };
  if (confirmation !== "SUPPRIMER") return { erreur: "Tape SUPPRIMER pour confirmer." };
  await supprimer(admin(), user.id);
  return { ok: true };
});
