import { api } from "@/lib/api";
import { admin } from "@/lib/stripe";
import { revoquer } from "@/lib/tiktok";

export const POST = api(async (_req, user) => {
  const db = admin();
  await revoquer(db, user.id); // retire aussi l'accès chez TikTok, pas seulement chez nous
  const { error } = await db.from("tiktok_comptes").delete().eq("user_id", user.id);
  if (error) throw new Error(error.message);
  return { ok: true };
});
