// Worker : tourne en continu sur Railway. Deux boucles en parallèle :
// - fabrication des vidéos en attente ;
// - séries (création 2 h avant le créneau) et publications TikTok à l'heure, avec secours en brouillon.
// L'utilisateur peut fermer la page : tout se passe ici. Lancer : npm run worker
import { createClient } from "@supabase/supabase-js";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { prevenir } from "./lib/email.ts";
import { log } from "./lib/log.ts";
import { NICHES, type NicheId } from "./lib/niches.ts";
import { creerPersonnage, Definitive, imageScene, monter, produire, type Cout, type Personnage, type Script } from "./lib/pipeline.ts";
import type { Alignment } from "./lib/render.ts";
import { envoyer, jeton, statsVideos, statut, type PostInfo } from "./lib/tiktok.ts";

const MAX_TENTATIVES = 3;
const RELANCE_MIN = [1, 5]; // délai avant la 2e puis la 3e tentative
const GARDER_JOURS = 30;

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const total = (c: Cout[]) => Math.round(c.reduce((s, x) => s + x.usd, 0) * 1e4) / 1e4;

// Éléments du montage gardés dans le stockage, pour pouvoir refaire une seule scène.
type RenduStocke = { textes: string[]; images: string[]; voix: string; alignment: Alignment; accroche: string; musique: string | null };
type Video = {
  id: string; user_id: string; niche: string; tentatives: number; couts: Cout[];
  serie_id: string | null; creneau: string | null; fichier: string | null;
  publication_status: string | null; publication: PostInfo | null;
  script: Script | null; rendu: RenduStocke | null; scene_a_refaire: number | null;
};
type Ctx = { dir: string; etape: (e: string) => unknown; cout: (c: Cout) => void };

async function deposer(chemin: string, local: string, type: string) {
  const { error } = await db.storage.from("videos").upload(chemin, await readFile(local), { contentType: type, upsert: true });
  if (error) throw new Error(`Stockage : ${error.message}`);
}
async function recuperer(bucket: string, chemin: string, local: string) {
  const { data, error } = await db.storage.from(bucket).download(chemin);
  if (error || !data) throw new Error(`Stockage (${chemin}) : ${error?.message}`);
  await writeFile(local, Buffer.from(await data.arrayBuffer()));
}

// Personnage récurrent : créé une fois par utilisateur et par niche, puis réutilisé dans toutes ses vidéos.
// En cas de souci, la vidéo se fait quand même (personnage décrit en texte, moins fidèle).
async function personnage(v: Video, ctx: Ctx): Promise<Personnage | null> {
  const n = NICHES[v.niche as NicheId];
  if (!n) return null;
  try {
    let { data: p } = await db.from("personnages").select("description, fichier").eq("user_id", v.user_id).eq("niche", v.niche).maybeSingle();
    if (!p) {
      await ctx.etape("Création de ton personnage…");
      const local = path.join(ctx.dir, "personnage.jpg");
      await creerPersonnage(n, local, ctx);
      p = { description: n.personnage, fichier: `${v.user_id}/personnages/${v.niche}.jpg` };
      await deposer(p.fichier, local, "image/jpeg");
      const { error } = await db.from("personnages").upsert({ user_id: v.user_id, niche: v.niche, ...p });
      if (error) throw new Error(error.message);
    }
    const { data } = await db.storage.from("videos").createSignedUrl(p.fichier, 3600);
    return { description: p.description, url: data?.signedUrl ?? null };
  } catch (e) {
    log("warn", "personnage", { id: v.id, erreur: e });
    return { description: n.personnage, url: null };
  }
}

// Musique libre de droits déposée dans le bucket « musique » : dossier de la niche, sinon « commun ». Facultative.
async function musique(niche: string, dir: string): Promise<{ local: string; chemin: string } | null> {
  try {
    for (const dossier of [niche, "commun"]) {
      const { data } = await db.storage.from("musique").list(dossier, { limit: 100 });
      const mp3 = (data ?? []).filter((f) => /\.mp3$/i.test(f.name));
      if (!mp3.length) continue;
      const chemin = `${dossier}/${mp3[Math.floor(Math.random() * mp3.length)].name}`;
      const local = path.join(dir, "musique.mp3");
      await recuperer("musique", chemin, local);
      return { local, chemin };
    }
  } catch (e) {
    log("warn", "musique", { niche, erreur: e });
  }
  return null;
}

// Nouvelle image pour une scène, puis remontage avec les autres éléments inchangés (voix, minutage, musique).
async function refaireScene(v: Video, ctx: Ctx) {
  const r = v.rendu!, i = v.scene_a_refaire!, niche = v.niche as NicheId;
  if (!v.script?.scenes[i] || !NICHES[niche]) throw new Definitive("Scène introuvable.");
  await ctx.etape("Nouvelle image…");
  const images = r.images.map((_, k) => path.join(ctx.dir, `scene-${k}.jpg`));
  const voix = path.join(ctx.dir, "voix.mp3");
  const mus = path.join(ctx.dir, "musique.mp3");
  const [, , avecMusique] = await Promise.all([
    Promise.all(r.images.map((c, k) => (k === i ? null : recuperer("videos", c, images[k])))),
    recuperer("videos", r.voix, voix),
    r.musique ? recuperer("musique", r.musique, mus).then(() => true, () => false) : false,
  ]);
  await imageScene(v.script.scenes[i], NICHES[niche], await personnage(v, ctx), images[i], ctx);
  const video = await monter(niche, { textes: r.textes, images, audio: voix, alignment: r.alignment, accroche: r.accroche, musique: avecMusique ? mus : null }, ctx);
  await deposer(r.images[i], images[i], "image/jpeg");
  await deposer(v.fichier!, video, "video/mp4");
}
const heure = (d: string) => new Date(d).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });

async function traiter(v: Video) {
  const maj = async (champs: Record<string, unknown>) => {
    const { error } = await db.from("videos").update({ ...champs, updated_at: new Date().toISOString() }).eq("id", v.id);
    if (error) log("error", "maj_video", { id: v.id, erreur: error.message });
  };
  // Les coûts des tentatives précédentes sont gardés : ils ont été payés.
  const couts = [...v.couts];
  if (v.tentatives > MAX_TENTATIVES) {
    return v.scene_a_refaire !== null && v.scene_a_refaire !== undefined && v.fichier
      ? maj({ status: "pret", etape: "Terminé", scene_a_refaire: null, erreur: "La nouvelle image a échoué, la vidéo d'avant est gardée." })
      : maj({ status: "erreur", etape: "Échec", erreur: `Abandon après ${MAX_TENTATIVES} tentatives` });
  }

  const dir = await mkdtemp(path.join(os.tmpdir(), "video-"));
  const ctx: Ctx = { dir, etape: (etape) => maj({ etape }), cout: (c) => couts.push(c) };
  const scene = v.scene_a_refaire !== null && v.scene_a_refaire !== undefined && v.rendu && v.fichier;
  try {
    if (scene) {
      await refaireScene(v, ctx);
      await maj({ status: "pret", etape: "Terminé", scene_a_refaire: null, erreur: null, couts, cout_total_usd: total(couts) });
      log("info", "scene_refaite", { id: v.id, scene: v.scene_a_refaire, usd: total(couts) });
      return;
    }
    const mus = await musique(v.niche, dir);
    const perso = await personnage(v, ctx);
    const { script, video, rendu } = await produire(v.niche, ctx, { personnage: perso, musique: mus?.local });
    await maj({ etape: "Envoi de la vidéo…", script });
    const base = `${v.user_id}/${v.id}`;
    const stocke: RenduStocke = {
      textes: rendu.textes, images: rendu.images.map((_, i) => `${base}/scene-${i}.jpg`), voix: `${base}/voix.mp3`,
      alignment: rendu.alignment, accroche: rendu.accroche, musique: mus?.chemin ?? null,
    };
    await Promise.all([
      ...rendu.images.map((f, i) => deposer(stocke.images[i], f, "image/jpeg")),
      deposer(stocke.voix, rendu.audio, "audio/mpeg"),
    ]);
    const fichier = `${base}.mp4`;
    await deposer(fichier, video, "video/mp4");
    // Vidéo de série : elle attend la validation de l'utilisateur avant son créneau.
    await maj({ status: "pret", etape: "Terminé", fichier, rendu: stocke, couts, cout_total_usd: total(couts), ...(v.serie_id ? { publication_status: "a_valider" } : {}) });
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
    log(fin ? "error" : "warn", "video_echec", { id: v.id, tentative: v.tentatives, definitif: fin, scene: scene ? v.scene_a_refaire : undefined, erreur: msg });
    // Nouvelle image ratée : on garde la vidéo d'avant, intacte.
    if (scene && fin) return maj({ status: "pret", etape: "Terminé", scene_a_refaire: null, erreur: `La nouvelle image a échoué, la vidéo d'avant est gardée : ${msg}`, couts, cout_total_usd: total(couts) });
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
    let s = { status: "" } as Awaited<ReturnType<typeof statut>>;
    for (let i = 0; i < 12; i++) {
      s = await statut(token, publishId);
      if (["PUBLISH_COMPLETE", "SEND_TO_USER_INBOX", "FAILED"].includes(s.status)) break;
      await sleep(10_000);
    }
    if (s.status === "FAILED") throw new Error(`TikTok a refusé la vidéo : ${s.fail_reason ?? "raison inconnue"}`);
    const postPublic = s.publicaly_available_post_id?.[0];
    await maj({ publication_status: brouillon ? "brouillon_envoye" : "publiee", publication_erreur: null,
      ...(postPublic ? { tiktok_video_id: String(postPublic) } : {}) });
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

// Supprime les fichiers de plus de 30 jours : vidéo et éléments de montage (l'historique et les coûts restent).
async function nettoyer() {
  const avant = new Date(Date.now() - GARDER_JOURS * 86_400_000).toISOString();
  const { data } = await db.from("videos").select("id, fichier, rendu").not("fichier", "is", null).lt("created_at", avant).limit(100);
  if (!data?.length) return;
  const chemins = data.flatMap((d) => [d.fichier as string, ...((d.rendu as RenduStocke | null)?.images ?? []), ...((d.rendu as RenduStocke | null)?.voix ? [(d.rendu as RenduStocke).voix] : [])]);
  const { error } = await db.storage.from("videos").remove(chemins);
  if (!error) await db.from("videos").update({ fichier: null, rendu: null }).in("id", data.map((d) => d.id));
}

// Statistiques TikTok des vidéos publiques des 30 derniers jours, une fois par heure.
async function releverStats() {
  const depuis = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data, error } = await db.from("videos").select("id, user_id, tiktok_video_id")
    .not("tiktok_video_id", "is", null).gt("created_at", depuis).limit(2000);
  if (error) return log("error", "stats", { erreur: error.message });
  const parUtilisateur = new Map<string, { id: string; tiktok_video_id: string }[]>();
  for (const v of data ?? []) parUtilisateur.set(v.user_id, [...(parUtilisateur.get(v.user_id) ?? []), v]);
  for (const [userId, videos] of parUtilisateur) {
    try {
      const stats = await statsVideos(await jeton(db, userId), videos.map((v) => v.tiktok_video_id));
      for (const st of stats) {
        const v = videos.find((x) => x.tiktok_video_id === String(st.id));
        if (!v) continue;
        await db.from("videos").update({ vues: st.view_count ?? null, likes: st.like_count ?? null, commentaires: st.comment_count ?? null,
          partages: st.share_count ?? null, stats_le: new Date().toISOString() }).eq("id", v.id);
      }
      log("info", "stats_relevees", { user: userId, videos: stats.length });
    } catch (e) {
      // Ex. compte déconnecté ou autorisation video.list pas encore donnée : on réessaiera dans une heure
      log("warn", "stats", { user: userId, erreur: e });
    }
  }
}

// Une erreur imprévue est journalisée sans arrêter le worker ; un vrai plantage est relancé par Railway.
process.on("unhandledRejection", (e) => log("error", "promesse_non_geree", { erreur: e }));

let dernierNettoyage = 0;
let dernieresStats = 0;
log("info", "worker_demarre");
void boucleSeriesEtPublications();
for (;;) {
  if (Date.now() - dernierNettoyage > 3_600_000) {
    dernierNettoyage = Date.now();
    await nettoyer().catch((e) => log("error", "nettoyage", { erreur: e }));
  }
  if (Date.now() - dernieresStats > 3_600_000) {
    dernieresStats = Date.now();
    void releverStats().catch((e) => log("error", "stats", { erreur: e })); // en parallèle : ne retarde pas les vidéos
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
