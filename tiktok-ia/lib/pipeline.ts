// La chaîne complète : script (Claude) -> voix (ElevenLabs) -> images (fal.ai) -> montage (FFmpeg).
// Chaque appel payant signale son coût via `cout()`, même si la suite échoue.
import Anthropic from "@anthropic-ai/sdk";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { log } from "./log.ts";
import { NICHES, type NicheId, type Template } from "./niches.ts";
import { buildAss, render, sceneDurations, wordsFrom, type Alignment } from "./render.ts";

export type Scene = { texte: string; prompt_image: string; avec_personnage: boolean };
export type Script = {
  titre: string;
  accroche: string;
  scenes: Scene[];
  description: string;
  hashtags: string[];
};
// Personnage récurrent : sa description et le lien (signé) vers son image de référence.
export type Personnage = { description: string; url: string | null };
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
// shortcut: prix et paramètres de FLUX Kontext (édition à partir de l'image de référence) non vérifiés, la doc fal.ai étant bloquée ici
const FAL_USD_PAR_IMAGE_REF = 0.04;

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
  required: ["titre", "accroche", "scenes", "description", "hashtags"],
  properties: {
    titre: { type: "string" },
    accroche: { type: "string" },
    scenes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["texte", "prompt_image", "avec_personnage"],
        properties: { texte: { type: "string" }, prompt_image: { type: "string" }, avec_personnage: { type: "boolean" } },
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
Personnage récurrent de la chaîne : ${n.nomPersonnage}. Il revient dans chaque vidéo, toujours le même.
Choisis toi-même un sujet original et précis.

Règles :
- Voix off de 100 à 140 mots au total (30 à 60 secondes), découpée en 6 à 9 scènes.
- Les 2 premières secondes décident de tout. La 1re scène fait 10 mots au plus et entre directement dans le vif :
  question intrigante, chiffre choc ou contradiction. Jamais « Bonjour », « Salut », ni « Dans cette vidéo ».
- "accroche" : 3 à 6 mots affichés en grand pendant les 2 premières secondes. Elle donne envie de rester,
  sans mentir sur le contenu.
- Phrases courtes, ton oral et vivant, une relance de curiosité au milieu, une chute qui donne envie de partager.
- Uniquement des faits vrais. Pas d'emoji ni de didascalie dans "texte" : il est lu tel quel.
- "avec_personnage" : true quand ${n.nomPersonnage} apparaît à l'image. Mets-le au moins dans la 1re et la dernière scène,
  et dans environ la moitié des scènes.
- "prompt_image" : en anglais, une image verticale qui illustre la scène, sans aucun texte dans l'image.
  Quand le personnage apparaît, décris seulement son action, sa pose, son expression et le décor, pas son apparence
  (elle est fournie à part).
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

async function imageFal(modele: string, body: Record<string, unknown>, usd: number, file: string, ctx: Ctx) {
  await retry(async () => {
    const r = await post(`https://fal.run/fal-ai/${modele}`, { Authorization: `Key ${process.env.FAL_KEY ?? ""}` }, body);
    ctx.cout({ api: "fal", detail: `1 image ${modele}`, usd });
    const { images } = (await r.json()) as { images: { url: string }[] };
    const img = await fetch(images[0].url, { signal: AbortSignal.timeout(60_000) });
    if (!img.ok) throw new HttpError(img.status, `Téléchargement d'image impossible (${img.status})`);
    await writeFile(file, Buffer.from(await img.arrayBuffer()));
  });
}

// Image de référence du personnage, créée une fois par utilisateur et par niche.
export const creerPersonnage = (n: Template, file: string, ctx: Ctx) => imageFal("flux/schnell", {
  prompt: `${n.personnage}, character reference sheet, full body, centered, facing camera, plain light background, ${n.style}`,
  image_size: "portrait_16_9", num_images: 1,
}, FAL_USD_PAR_IMAGE, file, ctx);

// Image d'une scène. Avec le personnage : générée à partir de son image de référence, pour qu'il reste identique.
export async function imageScene(scene: Scene, n: Template, perso: Personnage | null | undefined, file: string, ctx: Ctx) {
  const prompt = `${scene.prompt_image}. ${n.style}. No text, no letters, no watermark.`;
  if (scene.avec_personnage && perso?.url) {
    try {
      return await imageFal("flux-pro/kontext", {
        prompt: `Keep this exact same character, same look and colors (${perso.description}). New scene: ${prompt}`,
        image_url: perso.url, aspect_ratio: "9:16",
      }, FAL_USD_PAR_IMAGE_REF, file, ctx);
    } catch (e) {
      // Paramètres refusés : on garde la vidéo, avec une image sans référence (personnage moins fidèle)
      if (!(e instanceof Definitive || (e instanceof HttpError && e.status < 500 && e.status !== 429))) throw e;
      log("warn", "image_reference_refusee", { erreur: e });
    }
  }
  const avec = scene.avec_personnage && perso ? `${perso.description}, ` : "";
  return imageFal("flux/schnell", { prompt: avec + prompt, image_size: "portrait_16_9", num_images: 1 }, FAL_USD_PAR_IMAGE, file, ctx);
}

export type Rendu = { textes: string[]; images: string[]; audio: string; alignment: Alignment; accroche: string; musique?: string | null };

// Monte la vidéo à partir des éléments déjà prêts (sert aussi à refaire une seule scène).
export async function monter(niche: NicheId, r: Rendu, ctx: Ctx) {
  await ctx.etape("Montage de la vidéo…");
  const n = NICHES[niche];
  const total = r.alignment.character_end_times_seconds.at(-1)! + 0.6;
  const video = path.join(ctx.dir, "video.mp4");
  await render(ctx.dir, r.images, sceneDurations(r.textes, r.alignment, total), r.audio,
    buildAss(wordsFrom(r.alignment), total, { surlignage: n.surlignage, accroche: r.accroche }), video,
    { musique: r.musique, zoom: n.zoom });
  return video;
}

// Produit la vidéo dans ctx.dir : script, voix, images, montage.
export async function produire(niche: string, ctx: Ctx, opts: { personnage?: Personnage | null; musique?: string | null } = {}) {
  if (!(niche in NICHES)) throw new Definitive(`Niche inconnue : ${niche}`);
  const n = NICHES[niche as NicheId];
  await ctx.etape("Claude écrit le script…");
  const script = await writeScript(niche as NicheId, ctx);
  const textes = script.scenes.map((s) => s.texte.trim());

  await ctx.etape("Voix off et images en cours…");
  const images = textes.map((_, i) => path.join(ctx.dir, `scene-${i}.jpg`));
  const [{ audio, alignment }] = await Promise.all([
    speak(textes.join(" "), ctx),
    ...script.scenes.map((s, i) => imageScene(s, n, opts.personnage, images[i], ctx)),
  ]);
  const rendu: Rendu = { textes, images, audio, alignment, accroche: script.accroche, musique: opts.musique };
  return { script, rendu, video: await monter(niche as NicheId, rendu, ctx) };
}
