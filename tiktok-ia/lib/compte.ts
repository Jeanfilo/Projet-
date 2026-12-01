// RGPD : export de toutes les données d'un utilisateur, et suppression complète du compte.
import type { SupabaseClient } from "@supabase/supabase-js";
import { log } from "./log.ts";
import { stripe } from "./stripe.ts";
import { revoquer } from "./tiktok.ts";

export async function exporter(db: SupabaseClient, user: { id: string; email?: string }) {
  const lire = async (table: string, colonnes: string) => {
    const { data, error } = await db.from(table).select(colonnes).eq("user_id", user.id);
    if (error) throw new Error(`${table} : ${error.message}`);
    return (data ?? []) as unknown as Record<string, unknown>[];
  };
  const [niches, series, videos, abonnement, tiktok] = await Promise.all([
    lire("niches_choisies", "niche, created_at"),
    lire("series", "id, niche, heure, fuseau, active, derniere_erreur, created_at"),
    lire("videos", "id, niche, status, erreur, script, couts, cout_total_usd, created_at, creneau, publication_status, publication, publier_le, publication_erreur, fichier"),
    lire("abonnements", "plan, quota, status, periode_debut, periode_fin, annulation_le"),
    lire("tiktok_comptes", "display_name, avatar_url, connecte_le"), // jamais les jetons
  ]);
  // Liens de téléchargement des fichiers encore disponibles (valables 7 jours)
  for (const v of videos) {
    if (!v.fichier) continue;
    const { data } = await db.storage.from("videos").createSignedUrl(v.fichier as string, 7 * 86400);
    v.lien_fichier = data?.signedUrl ?? null;
    delete v.fichier;
  }
  // Champs TikTok recopiés un par un : aucun jeton ne peut se glisser dans l'export.
  const t = tiktok[0];
  return { exporte_le: new Date().toISOString(), compte: { id: user.id, email: user.email ?? null }, niches, series, videos,
    abonnement: abonnement[0] ?? null,
    tiktok: t ? { display_name: t.display_name, avatar_url: t.avatar_url, connecte_le: t.connecte_le } : null };
}

// Dans cet ordre : d'abord arrêter les paiements (si ça échoue, on n'efface rien : pas de prélèvement sans compte),
// puis révoquer TikTok, effacer les fichiers, puis le compte (les tables suivent par « on delete cascade »).
export async function supprimer(db: SupabaseClient, userId: string) {
  const { data: ab } = await db.from("abonnements").select("stripe_subscription_id, status").eq("user_id", userId).maybeSingle();
  if (ab?.stripe_subscription_id && !["canceled", "incomplete_expired"].includes(ab.status)) {
    try {
      await stripe().subscriptions.cancel(ab.stripe_subscription_id);
    } catch (e) {
      if ((e as { code?: string }).code !== "resource_missing") throw e;
    }
  }
  await revoquer(db, userId);
  // Tous les fichiers du dossier de l'utilisateur, sous-dossiers compris (scènes, personnages).
  const fichiers = await lister(db, userId);
  for (let i = 0; i < fichiers.length; i += 1000) {
    const { error } = await db.storage.from("videos").remove(fichiers.slice(i, i + 1000));
    if (error) throw new Error(`Stockage : ${error.message}`);
  }
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error) throw new Error(`Suppression du compte : ${error.message}`);
  log("info", "compte_supprime", { user: userId });
}

// Liste récursive d'un dossier du stockage (un élément sans id est un sous-dossier).
async function lister(db: SupabaseClient, dossier: string): Promise<string[]> {
  const out: string[] = [];
  for (let page = 0; ; page++) {
    const { data, error } = await db.storage.from("videos").list(dossier, { limit: 1000, offset: page * 1000 });
    if (error) throw new Error(`Stockage : ${error.message}`);
    for (const f of data ?? []) {
      if (f.id === null) out.push(...(await lister(db, `${dossier}/${f.name}`)));
      else out.push(`${dossier}/${f.name}`);
    }
    if ((data?.length ?? 0) < 1000) return out;
  }
}
