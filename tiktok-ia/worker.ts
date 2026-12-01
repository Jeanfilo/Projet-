// Worker : tourne en continu sur Railway. Deux boucles en parallèle :
// - fabrication des vidéos en attente ;
// - séries (création 2 h avant le créneau) et publications TikTok à l'heure, avec secours en brouillon.
// L'utilisateur peut fermer la page : tout se passe ici. Lancer : npm run worker
import { createClient } from "@supabase/supabase-js";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { prevenir } from "./lib/email.ts";
import { log } from "./lib/log.ts";
import { Definitive, produire, type Cout } from "./lib/pipeline.ts";
import { envoyer, jeton, statut, type PostInfo } from "./lib/tiktok.ts";

const MAX_TENTATIVES = 3;
const RELANCE_MIN = [1, 5]; // délai avant la 2e puis la 3e tentative
const GARDER_JOURS = 30;

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const total = (c: Cout[]) => Math.round(c.reduce((s, x) => s + x.usd, 0) * 1e4) / 1e4;

type Video = {
  id: string; user_id: string; niche: string; tentatives: number; couts: Cout[];
  serie_id: string | null; creneau: string | null; fichier: string | null;
  publication_status: string | null; publication: PostInfo | null;
};
const heure = (d: string) => new Date(d).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });

async function traiter(v: Video) {
  const maj = async (champs: Record<string, unknown>) => {
    const { error } = await db.from("videos").update({ ...champs, updated_at: new Date().toISOString() }).eq("id", v.id);
    if (error) log("error", "maj_video", { id: v.id, erreur: error.message });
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
    // Vidéo de série : elle attend la validation de l'utilisateur avant son créneau.
    await maj({ status: "pret", etape: "Terminé", fichier, couts, cout_total_usd: total(couts), ...(v.serie_id ? { publication_status: "a_valider" } : {}) });
    log("info", "video_prete", { id: v.id, user: v.user_id, usd: total(couts) });
    if (v.serie_id && v.creneau && new Date(v.creneau) > new Date()) {
      await prevenir(db, v.user_id, `Ta vidéo de ${heure(v.creneau)} est prête : valide-la`,
        `« ${script.titre} » est prête. Valide-la avant ${heure(v.creneau)} pour qu'elle soit publiée à l'heure. Sinon, elle sera envoyée en brouillon dans ton TikTok.`,
        `/publier/${v.id}`);
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const fin = e instanceof Definitive || v.tentatives >= MAX_TENTATIVES;
    const delai = RELANCE_MIN[v.tentatives - 1] ?? 5;
    log(fin ? "error" : "warn", "video_echec", { id: v.id, tentative: v.tentatives, definitif: fin, erreur: msg });
    await maj({
      status: fin ? "erreur" : "en_attente",
      etape: fin ? "Échec" : `Nouvel essai dans ${delai} min`,
      erreur: msg,
      prochain_essai: new Date(Date.now() + delai * 60_000).toISOString(),
      couts,
      cout_total_usd: total(couts),
    });
    if (fin) await prevenir(db, v.user_id, "Échec de génération d'une vidéo", `La vidéo n'a pas pu être créée : ${msg}`, "/app");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// Publie une vidéo validée, ou l'envoie en brouillon si elle n'a pas été validée à temps.
async function publier(v: Video) {
  const brouillon = v.publication_status === "brouillon_en_cours";
  const maj = (champs: Record<string, unknown>) =>
    db.from("videos").update({ ...champs, updated_at: new Date().toISOString() }).eq("id", v.id);
  try {
    if (!v.fichier) throw new Definitive("Le fichier vidéo a été supprimé (plus de 30 jours).");
    const token = await jeton(db, v.user_id);
    const { data, error } = await db.storage.from("videos").download(v.fichier);
    if (error || !data) throw new Error(`Stockage : ${error?.message}`);
    const publishId = await envoyer(token, Buffer.from(await data.arrayBuffer()), brouillon ? null : v.publication);
    await maj({ tiktok_publish_id: publishId });
    // shortcut: suivi de 2 min au plus, bloquant pour les autres publications ; à paralléliser au-delà de quelques dizaines par minute.
    let s = { status: "" } as { status: string; fail_reason?: string };
    for (let i = 0; i < 12; i++) {
      s = await statut(token, publishId);
      if (["PUBLISH_COMPLETE", "SEND_TO_USER_INBOX", "FAILED"].includes(s.status)) break;
      await sleep(10_000);
    }
    if (s.status === "FAILED") throw new Error(`TikTok a refusé la vidéo : ${s.fail_reason ?? "raison inconnue"}`);
    await maj({ publication_status: brouillon ? "brouillon_envoye" : "publiee", publication_erreur: null });
    log("info", brouillon ? "brouillon_envoye" : "publiee", { id: v.id, statut_tiktok: s.status });
    if (brouillon) {
      await prevenir(db, v.user_id, "Vidéo envoyée en brouillon dans ton TikTok",
        "Elle n'a pas été validée à temps. Elle t'attend dans ta boîte de réception TikTok : touche la notification pour la publier.");
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    log("error", "publication_echec", { id: v.id, erreur: msg });
    await maj({ publication_status: "echec", publication_erreur: msg });
    await prevenir(db, v.user_id, "Échec de publication sur TikTok", `La vidéo n'a pas pu être publiée : ${msg}`, `/publier/${v.id}`);
  }
}

// Séries + publications, toutes les 20 s. Signale aussi que le worker est vivant (vu par /api/sante).
async function boucleSeriesEtPublications() {
  for (;;) {
    try {
      const { error: e0 } = await db.from("sante").upsert({ id: 1, worker_vu_le: new Date().toISOString() });
      if (e0) log("error", "battement", { erreur: e0.message });
      const { data: erreurs, error } = await db.rpc("creer_videos_series");
      if (error) log("error", "series", { erreur: error.message });
      for (const e of (erreurs ?? []) as { r_user_id: string; r_erreur: string }[]) {
        await prevenir(db, e.r_user_id, "Vidéo de ta série non créée", `Le créneau de ta série a été sauté : ${e.r_erreur}`, "/facturation");
      }
      // Publication restée « en cours » 15 min (worker arrêté) : on ne relance pas, pour ne jamais publier 2 fois.
      const { data: bloquees } = await db.from("videos")
        .update({ publication_status: "echec", publication_erreur: "Interrompue : vérifie sur TikTok avant de republier." })
        .in("publication_status", ["en_publication", "brouillon_en_cours"])
        .lt("updated_at", new Date(Date.now() - 15 * 60_000).toISOString())
        .select("id, user_id");
      for (const b of bloquees ?? []) {
        await prevenir(db, b.user_id, "Publication TikTok interrompue", "Vérifie sur TikTok si la vidéo est partie avant de la republier.", `/publier/${b.id}`);
      }
      for (;;) {
        const { data, error: e2 } = await db.rpc("prendre_publication");
        if (e2) { log("error", "publications", { erreur: e2.message }); break; }
        if (!data?.length) break;
        await publier(data[0] as Video);
      }
    } catch (e) {
      log("error", "boucle_series", { erreur: e });
    }
    await sleep(20_000);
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

// Une erreur imprévue est journalisée sans arrêter le worker ; un vrai plantage est relancé par Railway.
process.on("unhandledRejection", (e) => log("error", "promesse_non_geree", { erreur: e }));

let dernierNettoyage = 0;
log("info", "worker_demarre");
void boucleSeriesEtPublications();
for (;;) {
  if (Date.now() - dernierNettoyage > 3_600_000) {
    dernierNettoyage = Date.now();
    await nettoyer().catch((e) => log("error", "nettoyage", { erreur: e }));
  }
  const { data, error } = await db.rpc("prendre_video");
  if (error) {
    log("error", "file_attente", { erreur: error.message });
    await sleep(10_000);
  } else if (data?.length) {
    await traiter(data[0] as Video).catch((e) => log("error", "traiter", { id: (data[0] as Video).id, erreur: e }));
  } else {
    await sleep(3_000);
  }
}
