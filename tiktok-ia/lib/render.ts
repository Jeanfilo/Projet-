// Montage vidéo : images + voix + sous-titres -> MP4 vertical 1080x1920, via FFmpeg.
import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import path from "node:path";

// Format renvoyé par ElevenLabs « with-timestamps » : un temps par caractère.
export type Alignment = {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
};

type Word = { text: string; start: number; end: number };

export function wordsFrom(a: Alignment): Word[] {
  const words: Word[] = [];
  let cur: Word | null = null;
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) words.push(cur);
      cur = null;
    } else if (cur) {
      cur.text += ch;
      cur.end = a.character_end_times_seconds[i];
    } else {
      cur = { text: ch, start: a.character_start_times_seconds[i], end: a.character_end_times_seconds[i] };
    }
  });
  if (cur) words.push(cur);
  return words;
}

// Durée de chaque scène = du début de son premier mot au début de la scène suivante.
export function sceneDurations(sceneTexts: string[], a: Alignment, total: number): number[] {
  const starts: number[] = [];
  let offset = 0;
  for (const t of sceneTexts) {
    const i = Math.min(offset, a.character_start_times_seconds.length - 1);
    starts.push(starts.length === 0 ? 0 : a.character_start_times_seconds[i]);
    offset += t.length + 1; // +1 pour l'espace qui joint les scènes
  }
  return starts.map((s, i) => Math.max(0.5, (i + 1 < starts.length ? starts[i + 1] : total) - s));
}

const assTime = (t: number) => {
  const cs = Math.round(t * 100);
  const h = Math.floor(cs / 360000), m = Math.floor(cs / 6000) % 60, s = Math.floor(cs / 100) % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs % 100).padStart(2, "0")}`;
};

const nettoyer = (t: string) => t.toUpperCase().replace(/[{}\\]/g, "");

// Sous-titres façon TikTok : 3 mots max, en majuscules. Le mot prononcé s'allume (couleur du template) avec un petit
// « pop ». L'accroche s'affiche en grand en haut pendant les 2 premières secondes.
export function buildAss(words: Word[], total: number, opts: { surlignage?: string; accroche?: string } = {}): string {
  const couleur = opts.surlignage ?? "&H0000E5FF&";
  const groups: Word[][] = [];
  for (const w of words) {
    const last = groups[groups.length - 1];
    if (!last || last.length >= 3 || /[.!?,;:]$/.test(last[last.length - 1].text)) groups.push([w]);
    else last.push(w);
  }
  const lines = groups.flatMap((g, i) => {
    const finGroupe = i + 1 < groups.length ? groups[i + 1][0].start : total;
    // Une ligne par mot : tout le groupe est affiché, seul le mot en cours est surligné
    return g.map((w, k) => {
      const debut = k === 0 ? g[0].start : w.start;
      const fin = k + 1 < g.length ? g[k + 1].start : finGroupe;
      const texte = g.map((x, j) => j === k
        ? `{\\c${couleur}\\t(0,90,\\fscx118\\fscy118)\\t(90,180,\\fscx100\\fscy100)}${nettoyer(x.text)}{\\r}`
        : nettoyer(x.text)).join(" ");
      return `Dialogue: 0,${assTime(debut)},${assTime(fin)},Main,,0,0,0,,${texte}`;
    });
  });
  if (opts.accroche) {
    const fin = Math.min(2.2, total);
    lines.unshift(`Dialogue: 1,${assTime(0)},${assTime(fin)},Accroche,,0,0,0,,{\\fad(0,250)\\fscx60\\fscy60\\t(0,160,\\fscx108\\fscy108)\\t(160,260,\\fscx100\\fscy100)}${nettoyer(opts.accroche)}`);
  }
  return `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,DejaVu Sans,86,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,2,80,80,520,1
Style: Accroche,DejaVu Sans,112,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,9,3,8,70,70,260,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${lines.join("\n")}
`;
}

export function ffmpeg(args: string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-y", "-loglevel", "error", ...args], { cwd });
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`FFmpeg a échoué : ${err.slice(-500)}`))));
  });
}

// images[i] est montrée pendant durations[i] secondes, avec un zoom lent (effet Ken Burns), plus rapide sur la
// 1re scène pour accrocher. Musique de fond optionnelle : bouclée, baissée automatiquement quand la voix parle.
export async function render(dir: string, images: string[], durations: number[], audio: string, ass: string, out: string,
  opts: { musique?: string | null; zoom?: number } = {}) {
  await writeFile(path.join(dir, "subs.ass"), ass);
  const fps = 30;
  const zoom = opts.zoom ?? 0.0007;
  const total = durations.reduce((a, b) => a + b, 0);
  const filters = images.map((_, i) => {
    const frames = Math.round(durations[i] * fps);
    const vitesse = i === 0 ? zoom * 2.5 : zoom;
    // Agrandir avant le zoom évite l'effet de tremblement de zoompan.
    return `[${i}:v]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,` +
      `zoompan=z='min(zoom+${vitesse},1.3)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1080x1920:fps=${fps},setsar=1[v${i}]`;
  });
  const n = images.length;
  const video = images.map((_, i) => `[v${i}]`).join("") + `concat=n=${n}:v=1:a=0[vc];[vc]subtitles=subs.ass[v]`;
  const son = opts.musique
    ? [`[${n}:a]asplit=2[voix][cle]`, `[${n + 1}:a]volume=0.22[mus]`,
       `[mus][cle]sidechaincompress=threshold=0.02:ratio=12:attack=15:release=350[fond]`,
       `[voix][fond]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=${Math.max(0, total - 1).toFixed(2)}:d=1[a]`]
    : [];
  await ffmpeg([
    ...images.flatMap((img) => ["-i", img]),
    "-i", audio,
    ...(opts.musique ? ["-stream_loop", "-1", "-i", opts.musique] : []),
    "-filter_complex", [...filters, video, ...son].join(";"),
    "-map", "[v]", "-map", opts.musique ? "[a]" : `${n}:a`,
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", out,
  ], dir);
}
