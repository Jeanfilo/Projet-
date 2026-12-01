// Fausses API (Claude, ElevenLabs, fal.ai, Supabase) branchées à la place de fetch, pour tester sans clé ni frais.
// S'utilise en import dans un test, ou en préchargement : node --import ./test/fake-apis.ts worker.ts
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const tmp = mkdtempSync(path.join(os.tmpdir(), "fakes-"));
const ff = (args: string[], out: string) => (execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args, out]), readFileSync(out));
const JPEG = ff(["-f", "lavfi", "-i", "testsrc=s=576x1024", "-frames:v", "1"], path.join(tmp, "a.jpg"));

export const SCRIPT = {
  titre: "Le secret de la fraise",
  scenes: [
    { texte: "Tu crois connaître la fraise ?", prompt_image: "a strawberry" },
    { texte: "Ce n'est pas une baie.", prompt_image: "a strawberry, closeup" },
    { texte: "Ses vrais fruits, ce sont les petits grains.", prompt_image: "strawberry seeds" },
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
  supabase: { aPrendre: [] as unknown[], majs: [] as Record<string, unknown>[], uploads: [] as { path: string; taille: number }[] },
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
  if (url.hostname === "fal.run") return json({ images: [{ url: "https://images.test/x.jpg" }] });
  if (url.hostname === "images.test") return new Response(JPEG, { headers: { "Content-Type": "image/jpeg" } });

  // Supabase (worker)
  if (url.pathname === "/rest/v1/rpc/prendre_video") return json(fakes.supabase.aPrendre.splice(0, 1));
  if (url.pathname === "/rest/v1/videos" && req.method === "PATCH") {
    const maj = JSON.parse(texte!);
    fakes.supabase.majs.push(maj);
    console.log("MAJ", JSON.stringify(maj));
    return new Response(null, { status: 204 });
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
if (process.env.FAKE_ELEVENLABS_ECHECS) fakes.elevenlabsEchecs = Number(process.env.FAKE_ELEVENLABS_ECHECS);
