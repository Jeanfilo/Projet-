// La chaîne complète : script (Claude) -> voix (ElevenLabs) -> images (fal.ai) -> montage (FFmpeg).
// Chaque appel payant signale son coût via `cout()`, même si la suite échoue.
import Anthropic from "@anthropic-ai/sdk";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { NICHES, type NicheId } from "./niches.ts";
import { buildAss, render, sceneDurations, wordsFrom, type Alignment } from "./render.ts";

export type Script = {
  titre: string;
  scenes: { texte: string; prompt_image: string }[];
  description: string;
  hashtags: string[];
};
export type Cout = { api: string; detail: string; usd: number };
type Ctx = { dir: string; etape: (texte: string) => unknown; cout: (c: Cout) => void };

// shortcut: tarifs codés en dur ($), à mettre à jour si les fournisseurs changent leurs prix.
const CLAUDE_USD_PAR_MTOK: Record<string, [number, number]> = {
  "claude-opus-5-5": [4, 20], "claude-opus-5": [5, 25], "claude-opus-4-8": [5, 25],
  "claude-sonnet-5-5": [2, 10], "claude-sonnet-5": [2, 10],
};
// ElevenLabs facture au caractère selon ton abonnement : Starter = 5 $ / 30 000 caractères.
const ELEVENLABS_USD_PAR_CARACTERE = Number(process.env.ELEVENLABS_USD_PAR_CARACTERE ?? 5 / 30_000);
const FAL_USD_PAR_IMAGE = 0.003; // FLUX schnell, 576x1024

// Erreur qui ne sert à rien de relancer (clé invalide, sujet refusé, niche inconnue…).
export class Definitive extends Error {}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Relance un appel réseau 3 fois (après 2 s puis 6 s) si l'erreur est passagère : réseau, 429 ou 5xx.
export async function retry<T>(fn: () => Promise<T>, attente = 2000): Promise<T> {
  for (let essai = 1; ; essai++) {
    try {
      return await fn();
    } catch (e) {
      const passagere = !(e instanceof Definitive) && (!(e instanceof HttpError) || e.status === 429 || e.status >= 500);
      if (!passagere || essai >= 3) throw e;
      await new Promise((r) => setTimeout(r, attente * (essai === 1 ? 1 : 3)));
    }
  }
}

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<Response> {
  const r = await fetch(url, { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(120_000) }); // sans limite, un appel bloqué figerait le worker
  if (r.ok) return r;
  const msg = `${new URL(url).hostname} ${r.status} : ${(await r.text()).slice(0, 300)}`;
  throw r.status === 401 || r.status === 403 ? new Definitive(msg) : new HttpError(r.status, msg);
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["titre", "scenes", "description", "hashtags"],
  properties: {
    titre: { type: "string" },
    scenes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["texte", "prompt_image"],
        properties: { texte: { type: "string" }, prompt_image: { type: "string" } },
      },
    },
    description: { type: "string" },
    hashtags: { type: "array", items: { type: "string" } },
  },
};

type Ligne = {
  input_tokens: number; output_tokens: number; model?: string | null; type?: string;
  cache_creation_input_tokens?: number | null; cache_read_input_tokens?: number | null;
};
export function coutClaude(model: string, u: Ligne & { iterations?: Ligne[] | null }): Cout[] {
  // Avec un repli sur un autre modèle, chaque modèle qui a tourné a sa propre ligne de facture.
  const lignes: Ligne[] = u.iterations?.length ? u.iterations : [u];
  return lignes.map((l) => {
    const m = l.model ?? model;
    const [pin, pout] = CLAUDE_USD_PAR_MTOK[m] ?? CLAUDE_USD_PAR_MTOK["claude-opus-5-5"];
    const entree = l.input_tokens + (l.cache_creation_input_tokens ?? 0) + (l.cache_read_input_tokens ?? 0);
    return { api: "claude", detail: `${m} : ${entree} tokens entrée, ${l.output_tokens} sortie`, usd: (entree * pin + l.output_tokens * pout) / 1e6 };
  });
}

async function writeScript(niche: NicheId, ctx: Ctx): Promise<Script> {
  const n = NICHES[niche];
  const client = new Anthropic(); // lit ANTHROPIC_API_KEY ; le SDK relance déjà les erreurs passagères
  const res = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    // Si Claude refuse un sujet, l'API relance automatiquement sur un autre modèle.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
    messages: [{
      role: "user",
      content: `Écris le script d'une vidéo TikTok verticale en français.
Niche : ${n.label}. ${n.brief}
Choisis toi-même un sujet original et précis.

Règles :
- Voix off de 100 à 140 mots au total (30 à 60 secondes), découpée en 6 à 9 scènes.
- La première phrase doit accrocher en moins de 3 secondes. Phrases courtes, ton oral et vivant.
- Uniquement des faits vrais. Pas d'emoji ni de didascalie dans "texte" : il est lu tel quel.
- "prompt_image" : en anglais, une image verticale qui illustre la scène, sans aucun texte dans l'image.
  Garde le même personnage et le même style d'une scène à l'autre. Style : ${n.style}.
- "description" : 1 ou 2 phrases accrocheuses pour TikTok.
- "hashtags" : 5 à 8 hashtags pertinents, avec le #.`,
    }],
  }).catch((e) => {
    throw e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.BadRequestError ? new Definitive(e.message) : e;
  });
  coutClaude(res.model, res.usage).forEach(ctx.cout);
  if (res.stop_reason === "refusal") throw new Definitive("Claude a refusé ce sujet, relance une génération.");
  const text = res.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") throw new Error("Pas de script renvoyé par Claude.");
  return JSON.parse(text.text) as Script;
}

async function speak(text: string, ctx: Ctx): Promise<{ audio: string; alignment: Alignment }> {
  // Voix par défaut : « George » (voix prête à l'emploi d'ElevenLabs). Change ELEVENLABS_VOICE_ID pour une autre.
  const voice = process.env.ELEVENLABS_VOICE_ID || "JBFqnCBsd6RMkjVDRZzb";
  const r = await retry(() => post(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps`,
    { "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "" }, { text, model_id: "eleven_multilingual_v2" }));
  ctx.cout({ api: "elevenlabs", detail: `${text.length} caractères`, usd: text.length * ELEVENLABS_USD_PAR_CARACTERE });
  const data = (await r.json()) as { audio_base64: string; alignment: Alignment };
  const audio = path.join(ctx.dir, "voix.mp3");
  await writeFile(audio, Buffer.from(data.audio_base64, "base64"));
  return { audio, alignment: data.alignment };
}

async function image(prompt: string, file: string, ctx: Ctx) {
  await retry(async () => {
    const r = await post("https://fal.run/fal-ai/flux/schnell", { Authorization: `Key ${process.env.FAL_KEY ?? ""}` },
      { prompt, image_size: "portrait_16_9", num_images: 1 });
    ctx.cout({ api: "fal", detail: "1 image FLUX schnell", usd: FAL_USD_PAR_IMAGE });
    const { images } = (await r.json()) as { images: { url: string }[] };
    const img = await fetch(images[0].url, { signal: AbortSignal.timeout(60_000) });
    if (!img.ok) throw new HttpError(img.status, `Téléchargement d'image impossible (${img.status})`);
    await writeFile(file, Buffer.from(await img.arrayBuffer()));
  });
}

// Produit la vidéo dans ctx.dir et renvoie le script et le chemin du MP4.
export async function produire(niche: string, ctx: Ctx): Promise<{ script: Script; video: string }> {
  if (!(niche in NICHES)) throw new Definitive(`Niche inconnue : ${niche}`);
  await ctx.etape("Claude écrit le script…");
  const script = await writeScript(niche as NicheId, ctx);
  const texts = script.scenes.map((s) => s.texte.trim());

  await ctx.etape("Voix off et images en cours…");
  const files = texts.map((_, i) => path.join(ctx.dir, `scene-${i}.jpg`));
  const [{ audio, alignment }] = await Promise.all([
    speak(texts.join(" "), ctx),
    ...script.scenes.map((s, i) => image(s.prompt_image, files[i], ctx)),
  ]);

  await ctx.etape("Montage de la vidéo…");
  const total = alignment.character_end_times_seconds.at(-1)! + 0.6;
  const video = path.join(ctx.dir, "video.mp4");
  await render(ctx.dir, files, sceneDurations(texts, alignment, total), audio, buildAss(wordsFrom(alignment), total), video);
  return { script, video };
}
