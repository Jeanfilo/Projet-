// Le vrai worker, avec les fausses API : séries, validation, publication à l'heure, secours brouillon, emails.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const U = "00000000-0000-0000-0000-0000000000a1"; // Supabase exige un UUID
const POST = { title: "Légende #fraise", privacy_level: "SELF_ONLY", disable_comment: false, disable_duet: true, disable_stitch: true,
  brand_content_toggle: false, brand_organic_toggle: false, is_aigc: true };

// Lance le worker jusqu'à ce que la sortie contienne `fin`, puis l'arrête et renvoie la sortie.
function worker(env: Record<string, string>, fin: RegExp, delai = 60_000): Promise<string> {
  return new Promise((resolve, reject) => {
    const p = spawn("node", ["--import", "./test/fake-apis.ts", "worker.ts"], {
      cwd: root,
      env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "https://projet.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service",
        ANTHROPIC_API_KEY: "t", ELEVENLABS_API_KEY: "t", FAL_KEY: "t", RESEND_API_KEY: "re_test", SITE_URL: "https://site.fr", TOKENS_KEY: Buffer.alloc(32, 1).toString("base64"), ...env },
    });
    let out = "";
    const t = setTimeout(() => { p.kill(); reject(new Error(`Délai dépassé :\n${out}`)); }, delai);
    const lire = (d: Buffer) => {
      out += d;
      if (fin.test(out)) { clearTimeout(t); p.kill(); resolve(out); }
    };
    p.stdout.on("data", lire);
    p.stderr.on("data", lire);
  });
}
const emails = (out: string) => out.split("\n").filter((l) => l.startsWith("EMAIL ")).map((l) => JSON.parse(l.slice(6)));
const majs = (out: string) => out.split("\n").filter((l) => l.startsWith("MAJ ")).map((l) => JSON.parse(l.slice(4)));

test("série : vidéo prête → à valider + email avec le lien de validation", { timeout: 120_000 }, async () => {
  const creneau = new Date(Date.now() + 2 * 3600_000).toISOString();
  const out = await worker({
    FAKE_VIDEO: JSON.stringify({ id: "v1", user_id: U, niche: "faits", tentatives: 1, couts: [], serie_id: "s1", creneau }),
  }, /EMAIL .*est prête/);
  const fin = majs(out).find((m) => m.status === "pret")!;
  assert.equal(fin.publication_status, "a_valider");
  const [e] = emails(out);
  assert.deepEqual(e.to, ["moi@test.fr"]);
  assert.match(e.subject, /Ta vidéo de \d\d:\d\d est prête : valide-la/);
  assert.match(e.text, /https:\/\/site\.fr\/publier\/v1/);
  assert.match(e.text, /brouillon/);
});

test("vidéo hors série : prête, sans validation demandée ni email", { timeout: 120_000 }, async () => {
  const out = await worker({
    FAKE_VIDEO: JSON.stringify({ id: "v2", user_id: U, niche: "faits", tentatives: 1, couts: [], serie_id: null, creneau: null }),
  }, /"evt":"video_prete","id":"v2"/);
  assert.equal(majs(out).find((m) => m.status === "pret")!.publication_status, undefined);
  assert.equal(emails(out).length, 0);
});

test("publication validée : envoi direct avec les choix de l'utilisateur, puis publiée", { timeout: 60_000 }, async () => {
  const out = await worker({
    FAKE_PUBLICATION: JSON.stringify({ id: "v3", user_id: U, fichier: "u1/v3.mp4", publication_status: "en_publication", publication: POST }),
  }, /"evt":"publiee","id":"v3"/);
  const init = out.split("\n").find((l) => l.startsWith("TIKTOK /v2/post/publish/video/init/"))!;
  assert.deepEqual(JSON.parse(init.split(" ").slice(2).join(" ")).post_info, POST);
  assert.match(out, /PUT bytes 0-\d+\/\d+/);
  assert.match(out, /BATTEMENT/); // le worker se signale vivant
  assert.equal(majs(out).at(-1)!.publication_status, "publiee");
  assert.equal(emails(out).length, 0);
});

test("pas validée à temps : envoyée en brouillon + email", { timeout: 60_000 }, async () => {
  const out = await worker({
    FAKE_TIKTOK_STATUT: "SEND_TO_USER_INBOX",
    FAKE_PUBLICATION: JSON.stringify({ id: "v4", user_id: U, fichier: "u1/v4.mp4", publication_status: "brouillon_en_cours", publication: null }),
  }, /EMAIL .*brouillon/);
  assert.match(out, /TIKTOK \/v2\/post\/publish\/inbox\/video\/init\//);
  assert.doesNotMatch(out, /TIKTOK \/v2\/post\/publish\/video\/init\//);
  assert.equal(majs(out).at(-1)!.publication_status, "brouillon_envoye");
});

test("TikTok refuse la vidéo : échec + email avec le lien pour réessayer", { timeout: 60_000 }, async () => {
  const out = await worker({
    FAKE_TIKTOK_STATUT: "FAILED",
    FAKE_PUBLICATION: JSON.stringify({ id: "v5", user_id: U, fichier: "u1/v5.mp4", publication_status: "en_publication", publication: POST }),
  }, /EMAIL .*publication/i);
  const m = majs(out).at(-1)!;
  assert.equal(m.publication_status, "echec");
  assert.match(m.publication_erreur, /picture_size_check_failed/);
  assert.match(emails(out)[0].text, /\/publier\/v5/);
});

test("créneau de série bloqué (quota, abonnement) : email", { timeout: 60_000 }, async () => {
  const out = await worker({ FAKE_SERIE_ERREUR: "Quota atteint : 10 vidéos sur cette période." }, /EMAIL/);
  const [e] = emails(out);
  assert.match(e.subject, /non créée/);
  assert.match(e.text, /Quota atteint/);
});

test("échec définitif de génération : email", { timeout: 60_000 }, async () => {
  const out = await worker({ FAKE_VIDEO: JSON.stringify({ id: "v6", user_id: U, niche: "zzz", tentatives: 1, couts: [] }) }, /EMAIL/);
  assert.match(emails(out)[0].subject, /Échec de génération/);
});
