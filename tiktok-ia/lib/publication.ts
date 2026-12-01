// Validation d'une vidéo par l'utilisateur avant publication (exigences TikTok : aperçu, légende modifiable,
// visibilité choisie sans valeur par défaut, interactions, contenu commercial, consentement).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Createur, PostInfo } from "./tiktok.ts";

export type Choix = {
  titre: string; privacy_level: string;
  commentaires: boolean; duo: boolean; stitch: boolean;
  commercial: boolean; ma_marque: boolean; marque_tierce: boolean;
  consentement: boolean;
};

export function verifier(c: Choix, info: Createur, audite: boolean): string | null {
  if (c.consentement !== true) return "Coche la case de consentement.";
  if (typeof c.titre !== "string" || [...c.titre].length > 2200) return "La légende fait plus de 2 200 caractères.";
  const options = audite ? info.privacy_level_options : info.privacy_level_options.filter((p) => p === "SELF_ONLY");
  if (!options.includes(c.privacy_level)) return "Choisis qui peut voir la vidéo.";
  if (c.commercial && !c.ma_marque && !c.marque_tierce) return "Indique si c'est pour ta marque ou une marque tierce.";
  if (c.commercial && c.marque_tierce && c.privacy_level === "SELF_ONLY") return "Un contenu de marque ne peut pas être privé.";
  return null;
}

export function postInfo(c: Choix, info: Createur): PostInfo {
  return {
    title: c.titre,
    privacy_level: c.privacy_level,
    // Interdit par les réglages du compte = forcément désactivé
    disable_comment: info.comment_disabled || !c.commentaires,
    disable_duet: info.duet_disabled || !c.duo,
    disable_stitch: info.stitch_disabled || !c.stitch,
    brand_organic_toggle: c.commercial && c.ma_marque,
    brand_content_toggle: c.commercial && c.marque_tierce,
    is_aigc: true, // toujours : la vidéo est générée par IA
  };
}

// Programme la publication. Vidéo de série : au créneau prévu (ou tout de suite s'il est passé). Sinon : tout de suite.
export async function valider(db: SupabaseClient, userId: string, videoId: string, c: Choix, info: Createur, audite: boolean) {
  const erreur = verifier(c, info, audite);
  if (erreur) return { erreur };
  const { data: v } = await db.from("videos").select("status, creneau").eq("id", videoId).eq("user_id", userId).maybeSingle();
  if (!v || v.status !== "pret") return { erreur: "Vidéo introuvable ou pas encore prête." };
  const quand = v.creneau && new Date(v.creneau) > new Date() ? v.creneau : new Date().toISOString();
  const { data, error } = await db.from("videos")
    .update({ publication: { ...postInfo(c, info), consentement_le: new Date().toISOString() }, publication_status: "programmee", publier_le: quand, publication_erreur: null, updated_at: new Date().toISOString() })
    .eq("id", videoId).eq("user_id", userId)
    // Condition dans la même requête : si le worker vient de l'envoyer en brouillon, on ne programme pas en double.
    .or("publication_status.is.null,publication_status.eq.a_valider,publication_status.eq.echec")
    .select("id");
  if (error) return { erreur: error.message };
  if (!data?.length) return { erreur: "Trop tard : cette vidéo est déjà partie sur TikTok (publiée ou en brouillon)." };
  return { ok: true, publier_le: quand };
}
