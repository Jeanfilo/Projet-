// Fausses API (Claude, ElevenLabs, fal.ai, Supabase) branchées à la place de fetch, pour tester sans clé ni frais.
// S'utilise en import dans un test, ou en préchargement : node --import ./test/fake-apis.ts worker.ts
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { chiffrer } from "../lib/chiffrement.ts";

const tmp = mkdtempSync(path.join(os.tmpdir(), "fakes-"));
const ff = (args: string[], out: string) => (execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args, out]), readFileSync(out));
const JPEG = ff(["-f", "lavfi", "-i", "testsrc=s=576x1024", "-frames:v", "1"], path.join(tmp, "a.jpg"));

export const SCRIPT = {
  titre: "Le secret de la fraise",
  accroche: "Pas une baie !",
  scenes: [
    { texte: "Tu crois connaître la fraise ?", prompt_image: "Fraisy winks at the camera", avec_personnage: true },
    { texte: "Ce n'est pas une baie.", prompt_image: "a strawberry, closeup", avec_personnage: false },
    { texte: "Ses vrais fruits, ce sont les petits grains.", prompt_image: "Fraisy points at her seeds", avec_personnage: true },
  ],
  description: "La fraise n'est pas ce que tu crois.",
  hashtags: ["#fraise", "#lesaviezvous"],
};
const TEXTE = SCRIPT.scenes.map((s) => s.texte).join(" ");
const DUREE = TEXTE.length * 0.06 + 0.6;
const MP3 = ff(["-f", "lavfi", "-i", `sine=f=300:d=${DUREE}`], path.join(tmp, "voix.mp3"));

// Réglages modifiables par les tests
export const fakes = {
  elevenlabsEchecs: 0, // nombre de 503 à renvoyer avant de répondre
  elevenlabsStatus: 503,
  appels: [] as { url: string; method: string; headers: Record<string, string>; body?: string }[],
  supabase: { aPrendre: [] as unknown[], aPublier: [] as unknown[], erreursSeries: [] as unknown[], majs: [] as Record<string, unknown>[], uploads: [] as { path: string; taille: number }[] },
};

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

globalThis.fetch = async (input: string | URL | Request, init?: RequestInit) => {
  const req = new Request(input, init);
  const url = new URL(req.url);
  const body = req.method === "GET" ? undefined : await req.clone().arrayBuffer();
  const texte = body ? new TextDecoder().decode(body) : undefined;
  fakes.appels.push({ url: req.url, method: req.method, headers: Object.fromEntries(req.headers), body: texte });

  if (url.hostname === "api.anthropic.com") {
    return json({
      id: "msg_test", type: "message", role: "assistant", model: "claude-opus-5-5",
      content: [{ type: "text", text: JSON.stringify(SCRIPT) }],
      stop_reason: "end_turn", stop_sequence: null,
      usage: { input_tokens: 500, output_tokens: 1500, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
    });
  }
  if (url.hostname === "api.elevenlabs.io") {
    if (fakes.elevenlabsEchecs-- > 0) return new Response("indisponible", { status: fakes.elevenlabsStatus });
    const chars = [...TEXTE];
    return json({
      audio_base64: MP3.toString("base64"),
      alignment: {
        characters: chars,
        character_start_times_seconds: chars.map((_, i) => i * 0.06),
        character_end_times_seconds: chars.map((_, i) => i * 0.06 + 0.06),
      },
    });
  }
  if (url.hostname === "fal.run") {
    console.log("FAL", url.pathname, texte);
    if (process.env.FAKE_FAL_401) return json({ detail: "clé invalide" }, 401);
    if (url.pathname.includes("kontext") && process.env.FAKE_KONTEXT_REFUSE) return json({ detail: "bad params" }, 422);
    return json({ images: [{ url: "https://images.test/x.jpg" }] });
  }
  if (url.hostname === "images.test") return new Response(JPEG, { headers: { "Content-Type": "image/jpeg" } });

  // TikTok, emails (worker)
  if (url.hostname === "open.tiktokapis.com") {
    console.log("TIKTOK", url.pathname, texte ?? "");
    const ok = (data: unknown) => json({ data, error: { code: "ok", message: "" } });
    if (url.pathname.endsWith("/video/init/")) return ok({ publish_id: "pub1", upload_url: "https://upload.tiktok.test/u" });
    if (url.pathname === "/v2/post/publish/status/fetch/") {
      // Comme TikTok : l'identifiant est un grand nombre brut dans le JSON (pas une chaîne)
      const corps = JSON.stringify({ data: { status: process.env.FAKE_TIKTOK_STATUT ?? "PUBLISH_COMPLETE", fail_reason: "picture_size_check_failed",
        ...(process.env.FAKE_POST_ID ? { publicaly_available_post_id: ["ID"] } : {}) }, error: { code: "ok", message: "" } });
      return new Response(corps.replace('["ID"]', `[${process.env.FAKE_POST_ID}]`), { headers: { "Content-Type": "application/json" } });
    }
    if (url.pathname === "/v2/video/query/") {
      const ids: string[] = JSON.parse(texte!).filters.video_ids;
      return ok({ videos: ids.map((id, i) => ({ id, view_count: 1000 * (i + 1), like_count: 50, comment_count: 4, share_count: 2 })) });
    }
  }
  if (url.hostname === "upload.tiktok.test") { console.log("PUT", req.headers.get("content-range")); return new Response(null, { status: 201 }); }
  if (url.hostname === "api.resend.com") { console.log("EMAIL", texte); return json({ id: "e1" }); }
  if (url.pathname.startsWith("/auth/v1/admin/users/")) return json({ id: url.pathname.split("/").pop(), email: "moi@test.fr" });

  // Supabase (worker)
  if (url.pathname === "/rest/v1/rpc/prendre_video") return json(fakes.supabase.aPrendre.splice(0, 1));
  if (url.pathname === "/rest/v1/rpc/prendre_publication") return json(fakes.supabase.aPublier.splice(0, 1));
  if (url.pathname === "/rest/v1/rpc/creer_videos_series") return json(fakes.supabase.erreursSeries.splice(0));
  if (url.pathname === "/rest/v1/tiktok_comptes") return json([{ access_token: chiffrer("tok"), refresh_token: chiffrer("r"), expire_le: new Date(Date.now() + 86400_000).toISOString() }]);
  if (url.pathname === "/rest/v1/sante") { console.log("BATTEMENT"); return new Response(null, { status: 201 }); }
  if (url.pathname === "/rest/v1/videos" && req.method === "PATCH" && url.searchParams.has("publication_status")) return json([]); // purge des publications bloquées
  if (url.pathname === "/rest/v1/personnages" && req.method === "GET") return json(process.env.FAKE_PERSONNAGE ? [{ description: "Fraisy", fichier: "x/personnages/fruits.jpg" }] : []);
  if (url.pathname === "/rest/v1/personnages") { console.log("PERSONNAGE", texte); return new Response(null, { status: 201 }); }
  if (url.pathname.startsWith("/storage/v1/object/sign/")) return json({ signedURL: "/object/sign/videos/ref.jpg?token=t" });
  if (url.pathname.startsWith("/storage/v1/object/list/musique")) {
    const { prefix } = JSON.parse(texte!);
    return json(process.env.FAKE_MUSIQUE && prefix === "commun" ? [{ name: "theme.mp3", id: "1" }, { name: "lisezmoi.txt", id: "2" }] : []);
  }
  // Téléchargements : sons en MP3, le reste en image
  if (url.pathname.startsWith("/storage/v1/object/") && req.method === "GET") {
    console.log("DOWNLOAD", url.pathname);
    return new Response(/\.mp3$/.test(url.pathname) ? MP3 : JPEG);
  }
  if (url.pathname === "/rest/v1/videos" && req.method === "PATCH") {
    const maj = JSON.parse(texte!);
    fakes.supabase.majs.push(maj);
    console.log("MAJ", JSON.stringify(maj));
    return new Response(null, { status: 204 });
  }
  if (url.pathname === "/rest/v1/videos" && req.method === "GET" && url.searchParams.has("tiktok_video_id")) {
    return json(process.env.FAKE_STATS ? JSON.parse(process.env.FAKE_STATS) : []);
  }
  if (url.pathname === "/rest/v1/videos" && req.method === "GET") return json([]);
  if (url.pathname.startsWith("/storage/v1/object/videos/")) {
    const p = url.pathname.replace("/storage/v1/object/videos/", "");
    fakes.supabase.uploads.push({ path: p, taille: body?.byteLength ?? 0 });
    console.log("UPLOAD", p, body?.byteLength);
    return json({ Key: `videos/${p}`, Id: "1" });
  }
  throw new Error(`Appel inattendu : ${req.method} ${req.url}`);
};

// En préchargement du worker : une vidéo à fabriquer, fournie par la variable FAKE_VIDEO.
if (process.env.FAKE_VIDEO) fakes.supabase.aPrendre.push(JSON.parse(process.env.FAKE_VIDEO));
if (process.env.FAKE_PUBLICATION) fakes.supabase.aPublier.push(JSON.parse(process.env.FAKE_PUBLICATION));
if (process.env.FAKE_SERIE_ERREUR) fakes.supabase.erreursSeries.push({ r_serie_id: "s1", r_user_id: "00000000-0000-0000-0000-0000000000a1", r_erreur: process.env.FAKE_SERIE_ERREUR });
if (process.env.FAKE_ELEVENLABS_ECHECS) fakes.elevenlabsEchecs = Number(process.env.FAKE_ELEVENLABS_ECHECS);
