// TikTok (connexion, jetons, envoi) et règles de validation, avec un faux TikTok et un faux Supabase.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import { chiffrer, dechiffrer } from "../lib/chiffrement.ts";
import { postInfo, valider, verifier, type Choix } from "../lib/publication.ts";
import { Definitive } from "../lib/pipeline.ts";
import { connecter, envoyer, jeton, urlAutorisation, type Createur } from "../lib/tiktok.ts";

Object.assign(process.env, { TIKTOK_CLIENT_KEY: "ck", TIKTOK_CLIENT_SECRET: "cs", SITE_URL: "https://site.fr", TOKENS_KEY: Buffer.alloc(32, 2).toString("base64") });
const db = createClient("https://projet.supabase.co", "service", { auth: { persistSession: false } });

let appels: { url: string; method: string; headers: Record<string, string>; body: string }[];
let compte: Record<string, unknown> | null;
let video: Record<string, unknown> | null;
let erreurInit: string | null;
let limiteRestante: number;
beforeEach(() => {
  appels = [];
  compte = null;
  video = null;
  erreurInit = null;
  limiteRestante = 0;
});

globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
  const req = new Request(input, init);
  const url = new URL(req.url);
  const body = req.method === "GET" ? "" : await req.text();
  appels.push({ url: req.url, method: req.method, headers: Object.fromEntries(req.headers), body });
  const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json" } });
  const ok = (data: unknown) => json({ data, error: { code: "ok", message: "", log_id: "l" } });
  if (url.pathname === "/v2/oauth/token/") {
    const f = new URLSearchParams(body);
    if (f.get("refresh_token") === "perime") return json({ error: "invalid_grant", error_description: "expired" }, 400);
    return json({ access_token: `acc-${f.get("grant_type")}`, refresh_token: "nouveau-refresh", expires_in: 86400, refresh_expires_in: 31536000, open_id: "open1", scope: "x", token_type: "Bearer" });
  }
  if (url.pathname === "/v2/user/info/") return ok({ user: { display_name: "Moi", avatar_url: "https://a" } });
  if (url.pathname === "/v2/post/publish/video/init/" || url.pathname === "/v2/post/publish/inbox/video/init/") {
    if (limiteRestante-- > 0) return json({ error: { code: "rate_limit_exceeded", message: "" } }, 429);
    if (erreurInit) return json({ error: { code: erreurInit, message: "nope" } }, 403);
    return ok({ publish_id: "pub1", upload_url: "https://upload.tiktok.test/u1" });
  }
  if (url.hostname === "upload.tiktok.test") return new Response(null, { status: 201 });
  if (url.pathname === "/rest/v1/tiktok_comptes" && req.method === "GET") return json(compte ? [compte] : []);
  if (url.pathname === "/rest/v1/tiktok_comptes") { compte = { ...compte, ...JSON.parse(body) }; return new Response(null, { status: 201 }); }
  if (url.pathname === "/rest/v1/videos" && req.method === "GET") return json(video ? [video] : []);
  if (url.pathname === "/rest/v1/videos" && req.method === "PATCH") {
    // Reproduit la condition .or(...) : on ne programme que si la vidéo est encore libre
    if (!video || !["", "null", "a_valider", "echec"].includes(String(video.publication_status ?? "null"))) return json([]);
    video = { ...video, ...JSON.parse(body) };
    return json([{ id: video!.id }]);
  }
  throw new Error(`Appel inattendu : ${req.method} ${req.url}`);
};

test("connexion : URL d'autorisation puis jetons et profil enregistrés", async () => {
  const u = new URL(urlAutorisation("etat123"));
  assert.equal(u.origin + u.pathname, "https://www.tiktok.com/v2/auth/authorize/");
  assert.equal(u.searchParams.get("redirect_uri"), "https://site.fr/api/tiktok/callback");
  assert.equal(u.searchParams.get("state"), "etat123");
  assert.equal(u.searchParams.get("scope"), "user.info.basic,video.publish,video.upload,video.list");

  await connecter(db, "u1", "code1");
  const f = new URLSearchParams(appels[0].body);
  assert.equal(f.get("grant_type"), "authorization_code");
  assert.equal(f.get("client_secret"), "cs");
  assert.equal(compte!.display_name, "Moi");
  // Jetons chiffrés en base : jamais en clair
  assert.ok(!JSON.stringify(compte).includes("acc-authorization_code"));
  assert.ok(!JSON.stringify(compte).includes("nouveau-refresh"));
  assert.equal(dechiffrer(compte!.access_token as string), "acc-authorization_code");
  assert.equal(compte!.user_id, "u1");
});

test("jeton : réutilisé s'il est valide, renouvelé sinon (nouveau refresh gardé), message clair s'il a expiré", async () => {
  compte = { access_token: chiffrer("valide"), refresh_token: chiffrer("r1"), expire_le: new Date(Date.now() + 3600_000).toISOString() };
  assert.equal(await jeton(db, "u1"), "valide");
  assert.equal(appels.length, 1);

  compte = { access_token: chiffrer("vieux"), refresh_token: chiffrer("r1"), expire_le: new Date(Date.now() + 60_000).toISOString() };
  assert.equal(await jeton(db, "u1"), "acc-refresh_token");
  assert.equal(new URLSearchParams(appels.at(-2)!.body).get("refresh_token"), "r1"); // envoyé déchiffré à TikTok
  assert.equal(dechiffrer(compte.refresh_token as string), "nouveau-refresh");

  compte = { access_token: chiffrer("vieux"), refresh_token: chiffrer("perime"), expire_le: new Date(0).toISOString() };
  await assert.rejects(jeton(db, "u1"), (e: Error) => e instanceof Definitive && /reconnecte/i.test(e.message));
  compte = null;
  await assert.rejects(jeton(db, "u1"), /Aucun compte TikTok/);
});

const INFO: Createur = {
  creator_nickname: "Moi", creator_username: "moi", creator_avatar_url: "", max_video_post_duration_sec: 600,
  privacy_level_options: ["PUBLIC_TO_EVERYONE", "FOLLOWER_OF_CREATOR", "SELF_ONLY"],
  comment_disabled: false, duet_disabled: true, stitch_disabled: false,
};
const CHOIX: Choix = { titre: "Super vidéo #fraise", privacy_level: "SELF_ONLY", commentaires: true, duo: true, stitch: false,
  commercial: false, ma_marque: false, marque_tierce: false, consentement: true };

test("envoi : publication directe avec les choix, en un seul morceau", async () => {
  const mp4 = Buffer.alloc(1234, 7);
  assert.equal(await envoyer("tok", mp4, postInfo(CHOIX, INFO)), "pub1");
  const init = appels.find((a) => a.url.endsWith("/post/publish/video/init/"))!;
  assert.equal(init.headers.authorization, "Bearer tok");
  const b = JSON.parse(init.body);
  assert.deepEqual(b.source_info, { source: "FILE_UPLOAD", video_size: 1234, chunk_size: 1234, total_chunk_count: 1 });
  assert.equal(b.post_info.privacy_level, "SELF_ONLY");
  assert.equal(b.post_info.is_aigc, true);
  assert.equal(b.post_info.disable_duet, true); // interdit dans les réglages du compte, même si l'utilisateur a coché
  assert.equal(b.post_info.disable_comment, false);
  const put = appels.find((a) => a.method === "PUT")!;
  assert.equal(put.headers["content-range"], "bytes 0-1233/1234");
  assert.equal(put.headers["content-type"], "video/mp4");
});

test("envoi : brouillon dans la boîte TikTok, sans post_info", async () => {
  await envoyer("tok", Buffer.alloc(10), null);
  const init = appels.find((a) => a.url.endsWith("/post/publish/inbox/video/init/"))!;
  assert.equal(JSON.parse(init.body).post_info, undefined);
});

test("envoi : erreurs TikTok traduites, limite de débit relancée", async () => {
  erreurInit = "unaudited_client_can_only_post_to_private_accounts";
  await assert.rejects(envoyer("tok", Buffer.alloc(10), null), (e: Error) => e instanceof Definitive && /compte TikTok doit être en privé/.test(e.message));
  erreurInit = null;
  limiteRestante = 1;
  assert.equal(await envoyer("tok", Buffer.alloc(10), null), "pub1");
});

test("validation : règles TikTok", () => {
  assert.equal(verifier(CHOIX, INFO, false), null);
  assert.match(verifier({ ...CHOIX, consentement: false }, INFO, false)!, /consentement/);
  assert.match(verifier({ ...CHOIX, privacy_level: "" }, INFO, false)!, /qui peut voir/);
  assert.match(verifier({ ...CHOIX, privacy_level: "PUBLIC_TO_EVERYONE" }, INFO, false)!, /qui peut voir/); // pas audité
  assert.equal(verifier({ ...CHOIX, privacy_level: "PUBLIC_TO_EVERYONE" }, INFO, true), null);
  assert.match(verifier({ ...CHOIX, titre: "x".repeat(2201) }, INFO, true)!, /2 200/);
  assert.match(verifier({ ...CHOIX, commercial: true }, INFO, true)!, /ta marque ou une marque tierce/);
  assert.match(verifier({ ...CHOIX, commercial: true, marque_tierce: true }, INFO, true)!, /ne peut pas être privé/);
  const p = postInfo({ ...CHOIX, commercial: true, ma_marque: true }, INFO);
  assert.equal(p.brand_organic_toggle, true);
  assert.equal(p.brand_content_toggle, false);
});

test("validation : créneau futur gardé, sinon tout de suite ; trop tard si déjà parti en brouillon", async () => {
  const demain = new Date(Date.now() + 86400_000).toISOString();
  video = { id: "v1", status: "pret", creneau: demain, publication_status: "a_valider" };
  const r = await valider(db, "u1", "v1", CHOIX, INFO, false);
  assert.equal(r.publier_le, demain);
  assert.equal(video.publication_status, "programmee");
  assert.equal((video.publication as { is_aigc: boolean }).is_aigc, true);
  assert.ok((video.publication as { consentement_le: string }).consentement_le);
  const patch = new URL(appels.find((a) => a.method === "PATCH")!.url);
  assert.equal(patch.searchParams.get("or"), "(publication_status.is.null,publication_status.eq.a_valider,publication_status.eq.echec)");
  assert.equal(patch.searchParams.get("user_id"), "eq.u1"); // jamais la vidéo d'un autre

  video = { id: "v2", status: "pret", creneau: null, publication_status: null };
  const r2 = await valider(db, "u1", "v2", CHOIX, INFO, false);
  assert.ok(Math.abs(new Date(r2.publier_le!).getTime() - Date.now()) < 5000);

  video = { id: "v3", status: "pret", creneau: null, publication_status: "brouillon_envoye" };
  assert.match((await valider(db, "u1", "v3", CHOIX, INFO, false)).erreur!, /Trop tard/);

  video = { id: "v4", status: "en_cours", creneau: null, publication_status: null };
  assert.match((await valider(db, "u1", "v4", CHOIX, INFO, false)).erreur!, /pas encore prête/);
  assert.match((await valider(db, "u1", "v4", { ...CHOIX, consentement: false }, INFO, false)).erreur!, /consentement/);
});
