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

// Sous-titres façon TikTok : 3 mots max, en majuscules, centrés en bas.
export function buildAss(words: Word[], total: number): string {
  const groups: Word[][] = [];
  for (const w of words) {
    const last = groups[groups.length - 1];
    if (!last || last.length >= 3 || /[.!?,;:]$/.test(last[last.length - 1].text)) groups.push([w]);
    else last.push(w);
  }
  const lines = groups.map((g, i) => {
    const end = i + 1 < groups.length ? groups[i + 1][0].start : total;
    const text = g.map((w) => w.text).join(" ").toUpperCase().replace(/[{}\\]/g, "");
    return `Dialogue: 0,${assTime(g[0].start)},${assTime(end)},Main,,0,0,0,,${text}`;
  });
  return `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,DejaVu Sans,86,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,2,80,80,520,1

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

// images[i] est montrée pendant durations[i] secondes, avec un zoom lent (effet Ken Burns).
export async function render(dir: string, images: string[], durations: number[], audio: string, ass: string, out: string) {
  await writeFile(path.join(dir, "subs.ass"), ass);
  const fps = 30;
  const filters = images.map((_, i) => {
    const frames = Math.round(durations[i] * fps);
    // Agrandir avant le zoom évite l'effet de tremblement de zoompan.
    return `[${i}:v]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,` +
      `zoompan=z='min(zoom+0.0007,1.25)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1080x1920:fps=${fps},setsar=1[v${i}]`;
  });
  const concat = images.map((_, i) => `[v${i}]`).join("") + `concat=n=${images.length}:v=1:a=0[vc];[vc]subtitles=subs.ass[v]`;
  await ffmpeg([
    ...images.flatMap((img) => ["-i", img]),
    "-i", audio,
    "-filter_complex", [...filters, concat].join(";"),
    "-map", "[v]", "-map", `${images.length}:a`,
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", out,
  ], dir);
}
