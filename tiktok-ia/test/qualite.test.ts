// Qualité vidéo : personnage récurrent, accroche, sous-titres animés, musique, scène refaite.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fakes } from "./fake-apis.ts";
import { worker } from "./outils-worker.ts";
import { NICHES } from "../lib/niches.ts";
import { produire } from "../lib/pipeline.ts";
import { buildAss, ffmpeg, render, wordsFrom } from "../lib/render.ts";

Object.assign(process.env, { ANTHROPIC_API_KEY: "t", ELEVENLABS_API_KEY: "t", FAL_KEY: "t" });
const U = "00000000-0000-0000-0000-0000000000b1";
const sonde = (f: string) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", f], { encoding: "utf8" }));
const majs = (out: string) => out.split("\n").filter((l) => l.startsWith("MAJ ")).map((l) => JSON.parse(l.slice(4)));
const falAppels = () => fakes.appels.filter((a) => a.url.includes("fal.run"));

test("script : accroche et personnage demandés à Claude, avec un schéma strict", async () => {
  fakes.appels.length = 0;
  const dir = mkdtempSync(path.join(os.tmpdir(), "q-"));
  const { script } = await produire("fruits", { dir, etape: () => {}, cout: () => {} });
  const req = JSON.parse(fakes.appels.find((a) => a.url.includes("anthropic"))!.body!);
  const consigne = req.messages[0].content as string;
  assert.match(consigne, /Fraisy/);
  assert.match(consigne, /2 premières secondes/);
  assert.match(consigne, /Jamais « Bonjour »/);
  const schema = req.output_config.format.schema;
  assert.ok(schema.required.includes("accroche"));
  assert.ok(schema.properties.scenes.items.required.includes("avec_personnage"));
  assert.equal(script.accroche, "Pas une baie !");
});

test("images : la référence du personnage sert pour ses scènes, pas pour les autres", async () => {
  fakes.appels.length = 0;
  const dir = mkdtempSync(path.join(os.tmpdir(), "q-"));
  await produire("fruits", { dir, etape: () => {}, cout: () => {} }, { personnage: { description: "Fraisy la fraise", url: "https://ref.test/fraisy.jpg" } });
  const fal = falAppels().map((a) => ({ modele: new URL(a.url).pathname, corps: JSON.parse(a.body!) }));
  const kontext = fal.filter((f) => f.modele === "/fal-ai/flux-pro/kontext");
  assert.equal(kontext.length, 2, "scènes 1 et 3 avec le personnage");
  assert.ok(kontext.every((k) => k.corps.image_url === "https://ref.test/fraisy.jpg" && /Fraisy la fraise/.test(k.corps.prompt)));
  assert.equal(fal.filter((f) => f.modele === "/fal-ai/flux/schnell").length, 1);
  assert.ok(fal.every((f) => f.corps.prompt.includes(NICHES.fruits.style)), "style du template partout");
});

test("images : si l'image de référence est refusée, la vidéo se fait quand même", async () => {
  process.env.FAKE_KONTEXT_REFUSE = "1";
  try {
    fakes.appels.length = 0;
    const dir = mkdtempSync(path.join(os.tmpdir(), "q-"));
    const { video } = await produire("fruits", { dir, etape: () => {}, cout: () => {} }, { personnage: { description: "Fraisy la fraise", url: "https://ref.test/f.jpg" } });
    const schnell = falAppels().filter((a) => a.url.endsWith("/flux/schnell")).map((a) => JSON.parse(a.body!).prompt);
    assert.equal(schnell.length, 3);
    assert.equal(schnell.filter((p: string) => p.startsWith("Fraisy la fraise")).length, 2, "personnage décrit en texte à la place");
    assert.ok(sonde(video).format.duration > 1);
  } finally {
    delete process.env.FAKE_KONTEXT_REFUSE;
  }
});

test("sous-titres : mot prononcé surligné à la couleur de la niche, accroche 2 premières secondes", () => {
  const ass = buildAss([{ text: "Tu", start: 0, end: 0.2 }, { text: "crois", start: 0.3, end: 0.6 }], 3, { surlignage: NICHES.faits.surlignage, accroche: "Le poulpe a 3 cœurs" });
  assert.match(ass, /Dialogue: 1,0:00:00\.00,0:00:02\.20,Accroche,.*LE POULPE A 3 CŒURS/);
  assert.match(ass, new RegExp(`0:00:00\\.00,0:00:00\\.30,Main.*\\\\c${NICHES.faits.surlignage.replace(/&/g, "&")}.*TU\\{\\\\r\\} CROIS`));
  assert.match(ass, /0:00:00\.30,0:00:03\.00,Main,,0,0,0,,TU \{\\c.*\}CROIS/);
});

test("musique : mélangée sous la voix, coupée à la fin de la voix", { timeout: 120_000 }, async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "q-"));
  const img = path.join(dir, "a.jpg"), voix = path.join(dir, "voix.mp3"), mus = path.join(dir, "mus.mp3"), out = path.join(dir, "v.mp4");
  await ffmpeg(["-f", "lavfi", "-i", "testsrc=s=576x1024", "-frames:v", "1", img], dir);
  await ffmpeg(["-f", "lavfi", "-i", "sine=f=440:d=3", voix], dir);
  await ffmpeg(["-f", "lavfi", "-i", "sine=f=220:d=1.3", mus], dir); // plus courte que la voix : doit boucler
  const al = { characters: [..."ab"], character_start_times_seconds: [0, 1], character_end_times_seconds: [1, 2.4] };
  await render(dir, [img], [3], voix, buildAss(wordsFrom(al), 3), out, { musique: mus, zoom: 0.001 });
  const p = sonde(out);
  assert.ok(Math.abs(Number(p.format.duration) - 3) < 0.3, `durée ${p.format.duration}`);
  assert.ok(p.streams.some((s: { codec_type: string }) => s.codec_type === "audio"));
});

test("worker : personnage créé une fois, musique piochée, éléments de montage gardés", { timeout: 120_000 }, async () => {
  const out = await worker({ FAKE_MUSIQUE: "1",
    FAKE_VIDEO: JSON.stringify({ id: "q1", user_id: U, niche: "fruits", tentatives: 1, couts: [], scene_a_refaire: null, rendu: null }),
  }, /"evt":"video_prete"/);
  assert.match(out, /PERSONNAGE .*"niche":"fruits".*"fichier":"[^"]+\/personnages\/fruits\.jpg"/);
  assert.match(out, new RegExp(`UPLOAD ${U}/personnages/fruits.jpg`));
  assert.match(out, /DOWNLOAD \/storage\/v1\/object\/musique\/commun\/theme\.mp3/);
  assert.match(out, /FAL \/fal-ai\/flux-pro\/kontext/);
  for (const f of ["q1/scene-0.jpg", "q1/scene-2.jpg", "q1/voix.mp3", "q1.mp4"]) assert.match(out, new RegExp(`UPLOAD ${U}/${f}`));
  const fin = majs(out).find((m) => m.status === "pret")!;
  assert.equal(fin.rendu.musique, "commun/theme.mp3");
  assert.equal(fin.rendu.images.length, 3);
  assert.equal(fin.rendu.accroche, "Pas une baie !");
  assert.ok(fin.rendu.alignment.characters.length > 10);
});

const RENDU = { textes: ["a", "b", "c"], images: [`${U}/q2/scene-0.jpg`, `${U}/q2/scene-1.jpg`, `${U}/q2/scene-2.jpg`], voix: `${U}/q2/voix.mp3`,
  accroche: "Pas une baie !", musique: "commun/theme.mp3",
  alignment: { characters: [..."a b c"], character_start_times_seconds: [0, 0.5, 1, 1.5, 2], character_end_times_seconds: [0.5, 1, 1.5, 2, 2.5] } };

test("worker : refaire une scène = 1 nouvelle image + remontage, sans script ni voix", { timeout: 120_000 }, async () => {
  const { SCRIPT } = await import("./fake-apis.ts");
  const out = await worker({ FAKE_PERSONNAGE: "1",
    FAKE_VIDEO: JSON.stringify({ id: "q2", user_id: U, niche: "fruits", tentatives: 1, couts: [{ api: "x", detail: "avant", usd: 0.3 }], script: SCRIPT,
      rendu: RENDU, scene_a_refaire: 1, fichier: `${U}/q2.mp4`, publication_status: "a_valider", serie_id: "s1" }),
  }, /MAJ .*"status"/);
  assert.equal((out.match(/^FAL /gm) ?? []).length, 1, "une seule image");
  assert.match(out, /FAL \/fal-ai\/flux\/schnell/); // la scène 2 n'a pas le personnage
  assert.doesNotMatch(out, /Claude écrit le script/);
  for (const f of ["q2/scene-0.jpg", "q2/scene-2.jpg", "q2/voix.mp3"]) assert.match(out, new RegExp(`DOWNLOAD /storage/v1/object/videos/${U}/${f}`));
  assert.doesNotMatch(out, /DOWNLOAD .*scene-1\.jpg/);
  assert.match(out, new RegExp(`UPLOAD ${U}/q2/scene-1.jpg`));
  assert.match(out, new RegExp(`UPLOAD ${U}/q2.mp4`));
  const fin = majs(out).at(-1)!;
  assert.equal(fin.status, "pret");
  assert.equal(fin.scene_a_refaire, null);
  assert.equal(fin.publication_status, undefined, "la validation en attente n'est pas touchée");
  assert.ok(Math.abs(fin.cout_total_usd - 0.303) < 1e-9, "coût de l'image ajouté");
  assert.doesNotMatch(out, /EMAIL/);
});

test("worker : si la nouvelle image échoue, la vidéo d'avant est gardée", { timeout: 60_000 }, async () => {
  const { SCRIPT } = await import("./fake-apis.ts");
  const out = await worker({ FAKE_FAL_401: "1",
    FAKE_VIDEO: JSON.stringify({ id: "q3", user_id: U, niche: "fruits", tentatives: 1, couts: [], script: SCRIPT, rendu: RENDU, scene_a_refaire: 0, fichier: `${U}/q3.mp4` }),
  }, /MAJ .*"status"/);
  const fin = majs(out).at(-1)!;
  assert.equal(fin.status, "pret");
  assert.equal(fin.scene_a_refaire, null);
  assert.match(fin.erreur, /la vidéo d'avant est gardée/);
  assert.doesNotMatch(out, new RegExp(`UPLOAD ${U}/q3.mp4`));
});
