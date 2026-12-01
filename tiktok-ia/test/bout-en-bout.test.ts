// Bout en bout sans clé : pipeline complet puis worker complet, avec les fausses API de fake-apis.ts.
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fakes } from "./fake-apis.ts";
import { Definitive, produire, type Cout } from "../lib/pipeline.ts";

process.env.ANTHROPIC_API_KEY = "test";
process.env.ELEVENLABS_API_KEY = "cle-eleven";
process.env.FAL_KEY = "cle-fal";
const root = path.resolve(import.meta.dirname, "..");

test("pipeline : script, voix, images, montage et coûts", { timeout: 120_000 }, async () => {
  fakes.appels.length = 0;
  fakes.elevenlabsEchecs = 2; // 2 pannes passagères : doit réussir au 3e essai
  fakes.elevenlabsStatus = 503;
  const couts: Cout[] = [];
  const etapes: string[] = [];
  const dir = mkdtempSync(path.join(os.tmpdir(), "e2e-"));
  const { script, video } = await produire("fruits", { dir, etape: (e) => etapes.push(e), cout: (c) => couts.push(c) });

  assert.equal(script.scenes.length, 3);
  assert.deepEqual(etapes, ["Claude écrit le script…", "Voix off et images en cours…", "Montage de la vidéo…"]);

  const claude = fakes.appels.find((a) => a.url.includes("anthropic"))!;
  const req = JSON.parse(claude.body!);
  assert.equal(req.model, "claude-opus-5-5");
  assert.equal(req.fallbacks, "default");
  assert.equal(req.output_config.format.type, "json_schema");
  assert.match(claude.headers["anthropic-beta"], /server-side-fallback-2026-07-01/);

  const eleven = fakes.appels.filter((a) => a.url.includes("elevenlabs"));
  assert.equal(eleven.length, 3);
  assert.equal(eleven[0].headers["xi-api-key"], "cle-eleven");
  assert.match(eleven[0].url, /\/v1\/text-to-speech\/[^/]+\/with-timestamps$/);
  const fal = fakes.appels.filter((a) => a.url.includes("fal.run"));
  assert.equal(fal.length, 3);
  assert.equal(fal[0].headers.authorization, "Key cle-fal");

  // Coûts : 1 ligne Claude, 1 ElevenLabs (seul l'appel réussi est facturé), 3 images
  assert.deepEqual(couts.map((c) => c.api).sort(), ["claude", "elevenlabs", "fal", "fal", "fal"]);
  assert.ok(Math.abs(couts.find((c) => c.api === "claude")!.usd - (500 * 4 + 1500 * 20) / 1e6) < 1e-12);

  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", video], { encoding: "utf8" }));
  assert.equal(probe.streams[0].width, 1080);
  assert.equal(probe.streams[0].height, 1920);
  assert.ok(Number(probe.format.duration) > 3);
});

test("pipeline : une clé refusée échoue tout de suite, sans relance", { timeout: 60_000 }, async () => {
  fakes.appels.length = 0;
  fakes.elevenlabsEchecs = 1;
  fakes.elevenlabsStatus = 401;
  const dir = mkdtempSync(path.join(os.tmpdir(), "e2e-"));
  await assert.rejects(produire("faits", { dir, etape: () => {}, cout: () => {} }), Definitive);
  assert.equal(fakes.appels.filter((a) => a.url.includes("elevenlabs")).length, 1);
  await assert.rejects(produire("inconnue", { dir, etape: () => {}, cout: () => {} }), /Niche inconnue/);
});

test("worker : prend la vidéo, la fabrique, l'envoie et enregistre le coût", { timeout: 180_000 }, async () => {
  const video = { id: "v1", user_id: "u1", niche: "histoire", tentatives: 1, couts: [{ api: "claude", detail: "essai précédent", usd: 0.05 }] };
  const p = spawn("node", ["--import", "./test/fake-apis.ts", "worker.ts"], {
    cwd: root,
    env: { ...process.env, FAKE_VIDEO: JSON.stringify(video), NEXT_PUBLIC_SUPABASE_URL: "https://projet.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service", TOKENS_KEY: Buffer.alloc(32, 1).toString("base64") },
  });
  let out = "";
  const fini = await new Promise<string>((resolve, reject) => {
    p.stdout.on("data", (d) => {
      out += d;
      const final = out.split("\n").find((l) => l.startsWith("MAJ") && l.includes('"status"'));
      if (final) resolve(final);
    });
    p.stderr.on("data", (d) => (out += d));
    p.on("close", () => reject(new Error(`Le worker s'est arrêté :\n${out}`)));
  });
  p.kill();
  const maj = JSON.parse(fini.slice(4));
  assert.equal(maj.status, "pret", out);
  assert.equal(maj.fichier, "u1/v1.mp4");
  assert.match(out, /UPLOAD u1\/v1\.mp4 \d{5,}/); // fichier envoyé, plus de 10 ko
  assert.equal(maj.couts[0].detail, "essai précédent"); // coût de la tentative précédente gardé
  assert.ok(maj.cout_total_usd > 0.05);
  assert.match(out, /"etape":"Claude écrit le script…"/);
});

test("worker : une erreur passagère remet la vidéo en file, la 3e tentative abandonne", { timeout: 60_000 }, async () => {
  const lancer = (tentatives: number, niche = "zzz", echecs = "0") => new Promise<Record<string, unknown>>((resolve, reject) => {
    const p = spawn("node", ["--import", "./test/fake-apis.ts", "worker.ts"], {
      cwd: root,
      env: {
        ...process.env, NEXT_PUBLIC_SUPABASE_URL: "https://projet.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service",
        FAKE_ELEVENLABS_ECHECS: echecs,
        FAKE_VIDEO: JSON.stringify({ id: "v2", user_id: "u1", niche, tentatives, couts: [] }),
      },
    });
    let out = "";
    p.stdout.on("data", (d) => {
      out += d;
      const l = out.split("\n").find((x) => x.startsWith("MAJ") && x.includes('"status"'));
      if (l) { p.kill(); resolve(JSON.parse(l.slice(4))); }
    });
    p.on("close", () => reject(new Error(out)));
  });
  // ElevenLabs en panne (503) même après 3 essais : la vidéo repart en file pour dans 1 min, coût Claude gardé
  const r = await lancer(1, "faits", "99");
  assert.equal(r.status, "en_attente");
  assert.equal(r.etape, "Nouvel essai dans 1 min");
  assert.ok(new Date(String(r.prochain_essai)).getTime() > Date.now() + 30_000);
  assert.ok((r.couts as { api: string }[]).some((c) => c.api === "claude"));
  // À la 3e tentative, la même panne devient un échec définitif
  assert.equal((await lancer(3, "faits", "99")).status, "erreur");
  // Niche inconnue = erreur définitive : échec direct même à la 1re tentative
  assert.equal((await lancer(1)).status, "erreur");
  // Au-delà de 3 tentatives (vidéo bloquée reprise trop souvent) : abandon
  const m = await lancer(4);
  assert.equal(m.status, "erreur");
  assert.match(String(m.erreur), /Abandon après 3 tentatives/);
});
