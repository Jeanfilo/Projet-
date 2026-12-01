// TikTok : connexion (Login Kit) et publication (Content Posting API). Côté serveur uniquement.
import type { SupabaseClient } from "@supabase/supabase-js";
import { chiffrer, dechiffrer } from "./chiffrement.ts";
import { log } from "./log.ts";
import { Definitive, HttpError, retry } from "./pipeline.ts";

const API = "https://open.tiktokapis.com/v2";
// video.upload sert au secours « brouillon » quand l'utilisateur n'a pas validé à temps ; video.list aux statistiques.
export const SCOPES = "user.info.basic,video.publish,video.upload,video.list";
export const AUDITE = () => process.env.TIKTOK_AUDITE === "true";
export const redirectUri = () => `${process.env.SITE_URL}/api/tiktok/callback`;

export type Createur = {
  creator_nickname: string; creator_username: string; creator_avatar_url: string;
  privacy_level_options: string[]; comment_disabled: boolean; duet_disabled: boolean; stitch_disabled: boolean;
  max_video_post_duration_sec: number;
};
export type PostInfo = {
  title: string; privacy_level: string; disable_comment: boolean; disable_duet: boolean; disable_stitch: boolean;
  brand_content_toggle: boolean; brand_organic_toggle: boolean;
  is_aigc: boolean; // shortcut: nom du champ « contenu IA » non vérifié dans la doc (bloquée ici), à confirmer au 1er vrai post
};
type Jetons = { access_token: string; refresh_token: string; expires_in: number; refresh_expires_in?: number; open_id: string };

const MESSAGES: Record<string, string> = {
  unaudited_client_can_only_post_to_private_accounts:
    "Ton compte TikTok doit être en privé tant que l'appli n'est pas validée par TikTok (Réglages TikTok → Confidentialité → Compte privé).",
  spam_risk_too_many_posts: "TikTok limite le nombre de posts par jour sur ce compte. Réessaie demain.",
  spam_risk_user_banned_from_posting: "Ce compte TikTok n'a plus le droit de publier.",
  privacy_level_option_mismatch: "Cette visibilité n'est pas autorisée pour ce compte TikTok.",
  access_token_invalid: "Reconnecte ton compte TikTok (page Séries).",
  scope_not_authorized: "Reconnecte ton compte TikTok et accepte toutes les autorisations.",
};
const PASSAGERES = ["rate_limit_exceeded", "internal_error"];

async function appel<T>(chemin: string, token: string | null, body?: unknown, form?: Record<string, string>): Promise<T> {
  return retry(async () => {
    const r = await fetch(`${API}${chemin}`, {
      method: body || form ? "POST" : "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json; charset=UTF-8",
      },
      body: form ? new URLSearchParams(form) : body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(60_000),
    });
    // Les identifiants TikTok (19 chiffres) dépassent la précision des nombres JavaScript : on les lit comme du texte.
    const json = await r.text().then((t) => JSON.parse(t.replace(/([:[,]\s*)(\d{16,})(?=\s*[,\]}])/g, '$1"$2"'))).catch(() => ({}));
    // 2 formats d'erreur : { error: "...", error_description } (OAuth) ou { error: { code, message } } (API)
    const code: string | undefined = typeof json.error === "string" ? json.error : json.error?.code;
    if (code && code !== "ok") {
      const msg = MESSAGES[code] ?? `TikTok : ${code} ${json.error_description ?? json.error?.message ?? ""}`.trim();
      throw PASSAGERES.includes(code) || r.status >= 500 ? new HttpError(r.status || 503, msg) : new Definitive(msg);
    }
    if (!r.ok) throw new HttpError(r.status, `TikTok ${r.status}`);
    return (json.data ?? json) as T;
  });
}

export function urlAutorisation(state: string) {
  const u = new URL("https://www.tiktok.com/v2/auth/authorize/");
  u.search = new URLSearchParams({
    client_key: process.env.TIKTOK_CLIENT_KEY!, scope: SCOPES, response_type: "code", redirect_uri: redirectUri(), state,
  }).toString();
  return u.toString();
}

const formJetons = () => ({ client_key: process.env.TIKTOK_CLIENT_KEY!, client_secret: process.env.TIKTOK_CLIENT_SECRET! });
const lignesJetons = (j: Jetons) => ({
  // Chiffrés en base. TikTok donne un nouveau refresh_token à chaque renouvellement : on garde toujours le dernier.
  access_token: chiffrer(j.access_token),
  refresh_token: chiffrer(j.refresh_token),
  expire_le: new Date(Date.now() + j.expires_in * 1000).toISOString(),
  refresh_expire_le: new Date(Date.now() + (j.refresh_expires_in ?? 365 * 86400) * 1000).toISOString(),
});

// Après le retour de TikTok : jetons + profil, enregistrés pour cet utilisateur.
export async function connecter(db: SupabaseClient, userId: string, code: string) {
  const j = await appel<Jetons>("/oauth/token/", null, undefined,
    { ...formJetons(), code, grant_type: "authorization_code", redirect_uri: redirectUri() });
  const { user } = await appel<{ user: { display_name?: string; avatar_url?: string } }>(
    "/user/info/?fields=open_id,display_name,avatar_url", j.access_token);
  const { error } = await db.from("tiktok_comptes").upsert({
    user_id: userId, open_id: j.open_id, display_name: user.display_name ?? null, avatar_url: user.avatar_url ?? null,
    ...lignesJetons(j), connecte_le: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

// Jeton d'accès valide, renouvelé s'il expire dans moins de 5 min.
export async function jeton(db: SupabaseClient, userId: string): Promise<string> {
  const { data: c, error } = await db.from("tiktok_comptes").select("access_token, refresh_token, expire_le").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!c) throw new Definitive("Aucun compte TikTok connecté (page Séries).");
  if (new Date(c.expire_le).getTime() > Date.now() + 5 * 60_000) return dechiffrer(c.access_token);
  const j = await appel<Jetons>("/oauth/token/", null, undefined,
    { ...formJetons(), grant_type: "refresh_token", refresh_token: dechiffrer(c.refresh_token) })
    .catch((e) => { throw e instanceof Definitive ? new Definitive("Connexion TikTok expirée : reconnecte ton compte (page Séries).") : e; });
  const { error: e2 } = await db.from("tiktok_comptes").update(lignesJetons(j)).eq("user_id", userId);
  if (e2) throw new Error(e2.message);
  return j.access_token;
}

export const createur = (token: string) => appel<Createur>("/post/publish/creator_info/query/", token, {});

// Envoie la vidéo : publication directe avec les choix de l'utilisateur, ou brouillon dans sa boîte TikTok (post = null).
// Une vidéo de moins de 64 Mo part en un seul morceau.
export async function envoyer(token: string, video: Buffer, post: PostInfo | null): Promise<string> {
  const source_info = { source: "FILE_UPLOAD", video_size: video.length, chunk_size: video.length, total_chunk_count: 1 };
  const { publish_id, upload_url } = await appel<{ publish_id: string; upload_url: string }>(
    post ? "/post/publish/video/init/" : "/post/publish/inbox/video/init/", token,
    post ? { post_info: post, source_info } : { source_info });
  // Pas de relance ici : la publication est déjà créée chez TikTok.
  const r = await fetch(upload_url, {
    method: "PUT",
    headers: { "Content-Type": "video/mp4", "Content-Length": String(video.length), "Content-Range": `bytes 0-${video.length - 1}/${video.length}` },
    body: new Uint8Array(video),
    signal: AbortSignal.timeout(300_000),
  });
  if (!r.ok) throw new Definitive(`Envoi de la vidéo à TikTok refusé (${r.status}).`);
  return publish_id;
}

// shortcut: le champ de l'identifiant public (orthographié « publicaly » chez TikTok) n'a pas pu être vérifié dans la doc ;
// s'il manque, la vidéo n'a simplement pas de statistiques.
export const statut = (token: string, publish_id: string) =>
  appel<{ status: string; fail_reason?: string; publicaly_available_post_id?: (string | number)[] }>("/post/publish/status/fetch/", token, { publish_id });

export type StatsVideo = { id: string; view_count?: number; like_count?: number; comment_count?: number; share_count?: number };
// Statistiques des vidéos publiques de l'utilisateur, 20 identifiants par appel au plus.
export async function statsVideos(token: string, ids: string[]): Promise<StatsVideo[]> {
  const out: StatsVideo[] = [];
  for (let i = 0; i < ids.length; i += 20) {
    const { videos } = await appel<{ videos: StatsVideo[] }>("/video/query/?fields=id,view_count,like_count,comment_count,share_count",
      token, { filters: { video_ids: ids.slice(i, i + 20) } });
    out.push(...(videos ?? []));
  }
  return out;
}

// Révoque l'accès chez TikTok (déconnexion, suppression de compte). Au mieux : une erreur ici ne bloque rien.
export async function revoquer(db: SupabaseClient, userId: string) {
  const { data: c } = await db.from("tiktok_comptes").select("access_token").eq("user_id", userId).maybeSingle();
  if (!c) return;
  await appel("/oauth/revoke/", null, undefined, { ...formJetons(), token: dechiffrer(c.access_token) })
    .catch((e) => log("warn", "tiktok_revoke", { user: userId, erreur: e }));
}
