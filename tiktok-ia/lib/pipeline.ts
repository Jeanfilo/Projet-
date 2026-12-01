// La chaîne complète : script (Claude) -> voix (ElevenLabs) -> images (fal.ai) -> montage (FFmpeg).
import Anthropic from "@anthropic-ai/sdk";
import { mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NICHES, type NicheId } from "./niches";
import { buildAss, render, sceneDurations, wordsFrom, type Alignment } from "./render";

export type Script = {
  titre: string;
  scenes: { texte: string; prompt_image: string }[];
  description: string;
  hashtags: string[];
};

export type Job = {
  id: string;
  niche: NicheId;
  status: "en_cours" | "pret" | "erreur";
  etape: string;
  erreur?: string;
  script?: Script;
};

// shortcut: tâches gardées en mémoire et vidéos dans /tmp, perdues à chaque redéploiement ; passer à une base + stockage (S3/R2) pour le SaaS.
const g = globalThis as unknown as { jobs?: Map<string, Job> };
export const jobs = (g.jobs ??= new Map());
export const jobDir = (id: string) => path.join(os.tmpdir(), "tiktok-ia", id);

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

async function writeScript(niche: NicheId): Promise<Script> {
  const n = NICHES[niche];
  const client = new Anthropic(); // lit ANTHROPIC_API_KEY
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
  });
  if (res.stop_reason === "refusal") throw new Error("Claude a refusé ce sujet, relance une génération.");
  const text = res.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") throw new Error("Pas de script renvoyé par Claude.");
  return JSON.parse(text.text) as Script;
}

async function speak(text: string, dir: string): Promise<{ audio: string; alignment: Alignment }> {
  // Voix par défaut : « George » (voix prête à l'emploi d'ElevenLabs). Change ELEVENLABS_VOICE_ID pour une autre.
  const voice = process.env.ELEVENLABS_VOICE_ID || "JBFqnCBsd6RMkjVDRZzb";
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
  });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status} : ${(await r.text()).slice(0, 300)}`);
  const data = (await r.json()) as { audio_base64: string; alignment: Alignment };
  const audio = path.join(dir, "voix.mp3");
  await writeFile(audio, Buffer.from(data.audio_base64, "base64"));
  return { audio, alignment: data.alignment };
}

async function image(prompt: string, file: string) {
  const r = await fetch("https://fal.run/fal-ai/flux/schnell", {
    method: "POST",
    headers: { Authorization: `Key ${process.env.FAL_KEY ?? ""}`, "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, image_size: "portrait_16_9", num_images: 1 }),
  });
  if (!r.ok) throw new Error(`fal.ai ${r.status} : ${(await r.text()).slice(0, 300)}`);
  const { images } = (await r.json()) as { images: { url: string }[] };
  const img = await fetch(images[0].url);
  if (!img.ok) throw new Error(`Téléchargement d'image impossible (${img.status})`);
  await writeFile(file, Buffer.from(await img.arrayBuffer()));
}

export async function runJob(job: Job) {
  const dir = jobDir(job.id);
  await mkdir(dir, { recursive: true });
  try {
    job.etape = "Claude écrit le script…";
    const script = await writeScript(job.niche);
    job.script = script;
    const texts = script.scenes.map((s) => s.texte.trim());

    job.etape = "Voix off et images en cours…";
    const files = texts.map((_, i) => path.join(dir, `scene-${i}.jpg`));
    const [{ audio, alignment }] = await Promise.all([
      speak(texts.join(" "), dir),
      ...script.scenes.map((s, i) => image(s.prompt_image, files[i])),
    ]);

    job.etape = "Montage de la vidéo…";
    const total = alignment.character_end_times_seconds.at(-1)! + 0.6;
    await render(dir, files, sceneDurations(texts, alignment, total), audio,
      buildAss(wordsFrom(alignment), total), path.join(dir, "video.mp4"));

    job.status = "pret";
    job.etape = "Terminé";
  } catch (e) {
    job.status = "erreur";
    job.erreur = e instanceof Error ? e.message : String(e);
  }
}
