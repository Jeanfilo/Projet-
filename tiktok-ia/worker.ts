// Worker : tourne en continu sur Railway, prend les vidéos en attente dans Supabase et les fabrique.
// L'utilisateur peut fermer la page : tout se passe ici. Lancer : npm run worker
import { createClient } from "@supabase/supabase-js";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Definitive, produire, type Cout } from "./lib/pipeline.ts";

const MAX_TENTATIVES = 3;
const RELANCE_MIN = [1, 5]; // délai avant la 2e puis la 3e tentative
const GARDER_JOURS = 30;

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const total = (c: Cout[]) => Math.round(c.reduce((s, x) => s + x.usd, 0) * 1e4) / 1e4;

type Video = { id: string; user_id: string; niche: string; tentatives: number; couts: Cout[] };

async function traiter(v: Video) {
  const maj = async (champs: Record<string, unknown>) => {
    const { error } = await db.from("videos").update({ ...champs, updated_at: new Date().toISOString() }).eq("id", v.id);
    if (error) console.error("mise à jour", v.id, error.message);
  };
  // Les coûts des tentatives précédentes sont gardés : ils ont été payés.
  const couts = [...v.couts];
  if (v.tentatives > MAX_TENTATIVES) return maj({ status: "erreur", etape: "Échec", erreur: `Abandon après ${MAX_TENTATIVES} tentatives` });

  const dir = await mkdtemp(path.join(os.tmpdir(), "video-"));
  try {
    const { script, video } = await produire(v.niche, {
      dir,
      etape: (etape) => maj({ etape }),
      cout: (c) => couts.push(c),
    });
    await maj({ etape: "Envoi de la vidéo…", script });
    const fichier = `${v.user_id}/${v.id}.mp4`;
    const { error } = await db.storage.from("videos").upload(fichier, await readFile(video), { contentType: "video/mp4", upsert: true });
    if (error) throw new Error(`Stockage : ${error.message}`);
    await maj({ status: "pret", etape: "Terminé", fichier, couts, cout_total_usd: total(couts) });
    console.log("prête", v.id, `${total(couts)} $`);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const fin = e instanceof Definitive || v.tentatives >= MAX_TENTATIVES;
    const delai = RELANCE_MIN[v.tentatives - 1] ?? 5;
    console.error("échec", v.id, `tentative ${v.tentatives}`, msg);
    await maj({
      status: fin ? "erreur" : "en_attente",
      etape: fin ? "Échec" : `Nouvel essai dans ${delai} min`,
      erreur: msg,
      prochain_essai: new Date(Date.now() + delai * 60_000).toISOString(),
      couts,
      cout_total_usd: total(couts),
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// Supprime les fichiers de plus de 30 jours (l'historique et les coûts restent).
async function nettoyer() {
  const avant = new Date(Date.now() - GARDER_JOURS * 86_400_000).toISOString();
  const { data } = await db.from("videos").select("id, fichier").not("fichier", "is", null).lt("created_at", avant).limit(100);
  if (!data?.length) return;
  const { error } = await db.storage.from("videos").remove(data.map((d) => d.fichier as string));
  if (!error) await db.from("videos").update({ fichier: null }).in("id", data.map((d) => d.id));
}

let dernierNettoyage = 0;
console.log("Worker démarré");
for (;;) {
  if (Date.now() - dernierNettoyage > 3_600_000) {
    dernierNettoyage = Date.now();
    await nettoyer().catch((e) => console.error("nettoyage", e));
  }
  const { data, error } = await db.rpc("prendre_video");
  if (error) {
    console.error("file d'attente", error.message);
    await sleep(10_000);
  } else if (data?.length) {
    await traiter(data[0] as Video);
  } else {
    await sleep(3_000);
  }
}
