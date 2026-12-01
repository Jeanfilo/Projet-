// Teste le montage sans clé API : fausses images, faux son, faux minutage. Lancer : npm test
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildAss, ffmpeg, render, sceneDurations, wordsFrom, type Alignment } from "../lib/render.ts";

const scenes = ["Salut, je suis une fraise.", "Et j'ai un secret !"];
const text = scenes.join(" ");
// 0,1 s par caractère
const alignment: Alignment = {
  characters: [...text],
  character_start_times_seconds: [...text].map((_, i) => i * 0.1),
  character_end_times_seconds: [...text].map((_, i) => i * 0.1 + 0.1),
};
const total = text.length * 0.1 + 0.6;

test("mots et durées de scènes", () => {
  const words = wordsFrom(alignment);
  assert.deepEqual(words.map((w) => w.text), ["Salut,", "je", "suis", "une", "fraise.", "Et", "j'ai", "un", "secret", "!"]);
  const d = sceneDurations(scenes, alignment, total);
  assert.equal(d.length, 2);
  assert.ok(Math.abs(d[0] - 2.7) < 1e-9, `scène 1 = ${d[0]}`); // 26 caractères + 1 espace : la scène 2 commence au caractère 27
  assert.ok(Math.abs(d[0] + d[1] - total) < 1e-9);
  const ass = buildAss(words, total);
  assert.match(ass, /Dialogue: 0,0:00:00\.00,0:00:00\.70,Main,,0,0,0,,\{\\c&H[0-9A-F]+&[^}]*\}SALUT,\{\\r\}$/m);
  // Groupe « JE SUIS UNE » : une ligne par mot, le mot prononcé surligné, les autres affichés
  assert.match(ass, /0:00:00\.70,0:00:01\.00,Main,,0,0,0,,\{[^}]*\}JE\{\\r\} SUIS UNE$/m);
  assert.match(ass, /0:00:01\.00,0:00:01\.50,Main,,0,0,0,,JE \{[^}]*\}SUIS\{\\r\} UNE$/m);
});

test("montage FFmpeg en 1080x1920 avec son", { timeout: 180_000 }, async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "render-test-"));
  const imgs = ["a.jpg", "b.jpg"].map((f) => path.join(dir, f));
  await ffmpeg(["-f", "lavfi", "-i", "color=red:s=576x1024", "-frames:v", "1", imgs[0]], dir);
  await ffmpeg(["-f", "lavfi", "-i", "testsrc=s=576x1024", "-frames:v", "1", imgs[1]], dir);
  const audio = path.join(dir, "voix.mp3");
  await ffmpeg(["-f", "lavfi", "-i", `sine=f=440:d=${total}`, audio], dir);
  const out = path.join(dir, "video.mp4");
  await render(dir, imgs, sceneDurations(scenes, alignment, total), audio, buildAss(wordsFrom(alignment), total), out);

  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", out], { encoding: "utf8" }));
  const v = probe.streams.find((s: { codec_type: string }) => s.codec_type === "video");
  assert.equal(v.width, 1080);
  assert.equal(v.height, 1920);
  assert.ok(probe.streams.some((s: { codec_type: string }) => s.codec_type === "audio"));
  assert.ok(Math.abs(Number(probe.format.duration) - total) < 0.3, `durée ${probe.format.duration}`);
  // Une image du milieu pour vérifier les sous-titres à l'œil
  await ffmpeg(["-ss", "1", "-i", out, "-frames:v", "1", path.join(dir, "apercu.jpg")], dir);
  console.log("aperçu :", path.join(dir, "apercu.jpg"));
});
