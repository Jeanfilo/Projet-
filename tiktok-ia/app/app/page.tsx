"use client";
import { useCallback, useEffect, useState } from "react";
import { NICHES, type NicheId } from "@/lib/niches";
import type { Script } from "@/lib/pipeline";
import { PLANS } from "@/lib/plans";
import { chargerAbonnement, supabase, type Abonnement } from "@/lib/supabase";

type Video = {
  id: string; niche: NicheId; status: "en_attente" | "en_cours" | "pret" | "erreur"; etape: string;
  erreur: string | null; script: Script | null; cout_total_usd: number; fichier: string | null; created_at: string;
  creneau: string | null; publication_status: string | null; publication_erreur: string | null;
  vues: number | null; likes: number | null; commentaires: number | null; partages: number | null;
};
const nb = (n: number | null) => (n ?? 0).toLocaleString("fr-FR");
const LIBELLE = { en_attente: "⏳ En attente", en_cours: "⚙️ En cours", pret: "✅ Prête", erreur: "❌ Échec" };
const PUBLICATION: Record<string, string> = {
  a_valider: "🕒 À valider", programmee: "📅 Programmée", en_publication: "📤 Envoi à TikTok…", brouillon_en_cours: "📤 Envoi en brouillon…",
  publiee: "🎉 Publiée sur TikTok", brouillon_envoye: "📥 En brouillon dans ton TikTok", echec: "⚠️ Publication échouée",
};
const heure = (d: string) => new Date(d).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });

export default function Home() {
  const [mesNiches, setMesNiches] = useState<NicheId[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [ouverte, setOuverte] = useState<{ id: string; url: string; dl: string } | null>(null);
  const [msg, setMsg] = useState("");
  const [abo, setAbo] = useState<{ ab: Abonnement | null; utilisees: number } | null>(null);

  const charger = useCallback(async () => {
    const { data } = await supabase().from("videos")
      .select("id, niche, status, etape, erreur, script, cout_total_usd, fichier, created_at, creneau, publication_status, publication_erreur, vues, likes, commentaires, partages")
      .order("created_at", { ascending: false }).limit(30);
    setVideos((data as Video[]) ?? []);
    chargerAbonnement().then(setAbo);
  }, []);

  useEffect(() => {
    supabase().from("niches_choisies").select("niche").then(({ data }) => setMesNiches((data ?? []).map((d) => d.niche)));
    charger();
  }, [charger]);

  // Rafraîchit toutes les 3 s tant qu'une vidéo est en préparation.
  const enCours = videos.some((v) => v.status === "en_attente" || v.status === "en_cours");
  useEffect(() => {
    if (!enCours) return;
    const t = setInterval(charger, 3000);
    return () => clearInterval(t);
  }, [enCours, charger]);

  async function basculer(n: NicheId) {
    const on = mesNiches.includes(n);
    setMesNiches(on ? mesNiches.filter((x) => x !== n) : [...mesNiches, n]);
    const t = supabase().from("niches_choisies");
    const { error } = on ? await t.delete().eq("niche", n) : await t.insert({ niche: n });
    if (error) setMsg(`Erreur : ${error.message}`);
  }

  async function generer(niche: NicheId) {
    setMsg("");
    const { error } = await supabase().from("videos").insert({ niche });
    if (error) return setMsg(error.message);
    setMsg("Ajoutée à la file. Tu peux fermer la page, elle continue.");
    charger();
  }

  async function ouvrir(v: Video) {
    const s = supabase().storage.from("videos");
    const [lecture, dl] = await Promise.all([
      s.createSignedUrl(v.fichier!, 3600),
      s.createSignedUrl(v.fichier!, 3600, { download: "tiktok.mp4" }),
    ]);
    if (lecture.data && dl.data) setOuverte({ id: v.id, url: lecture.data.signedUrl, dl: dl.data.signedUrl });
    else setMsg("Vidéo introuvable.");
  }

  async function deconnexion() {
    await supabase().auth.signOut();
    location.href = "/";
  }

  return (
    <main>
      <h1>Vidéos TikTok IA</h1>
      <nav className="chips"><a className="lien" href="/series">📅 Séries</a><a className="lien" href="/facturation">💳 Facturation</a><a className="lien" href="/compte">👤 Compte</a></nav>
      <a href="/facturation" className="bandeau">
        {!abo ? "…" : abo.ab && ["active", "trialing"].includes(abo.ab.status)
          ? `${abo.utilisees} / ${abo.ab.quota} vidéos ce mois-ci · ${abo.ab.plan ? PLANS[abo.ab.plan].nom : ""}`
          : abo.ab && ["past_due", "unpaid"].includes(abo.ab.status) ? "⚠️ Paiement échoué : mets à jour ta carte"
          : "Choisis une formule pour générer des vidéos"}
        <span>Facturation →</span>
      </a>

      <h2>Mes niches</h2>
      <div className="chips">
        {(Object.keys(NICHES) as NicheId[]).map((n) => (
          <button key={n} className={mesNiches.includes(n) ? "on" : ""} onClick={() => basculer(n)} aria-pressed={mesNiches.includes(n)}>
            {NICHES[n].label}
          </button>
        ))}
      </div>

      {mesNiches.length === 0 && <p className="hint">Choisis au moins une niche ci-dessus.</p>}
      {mesNiches.map((n) => (
        <button key={n} className="go" onClick={() => generer(n)}>Générer : {NICHES[n].label}</button>
      ))}
      {msg && <p className="hint">{msg}</p>}

      <h2>Historique</h2>
      {videos.length === 0 && <p className="hint">Aucune vidéo pour l'instant.</p>}
      {videos.map((v) => (
        <article key={v.id} className="carte">
          <div className="ligne">
            <strong>{v.script?.titre ?? NICHES[v.niche]?.label ?? v.niche}</strong>
            <span>{LIBELLE[v.status]}</span>
          </div>
          <div className="petit">
            {new Date(v.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
            {" · "}{Number(v.cout_total_usd).toFixed(2).replace(".", ",")} $
            {(v.status === "en_attente" || v.status === "en_cours") && ` · ${v.etape}`}
          </div>
          {v.erreur && <p className="err">{v.status === "erreur" ? "Erreur" : "Dernière erreur"} : {v.erreur}</p>}
          {v.publication_status && (
            <p className="petit">
              {PUBLICATION[v.publication_status]}
              {v.creneau && ["a_valider", "programmee"].includes(v.publication_status) && ` · ${heure(v.creneau)}`}
              {v.publication_status === "echec" && v.publication_erreur && ` : ${v.publication_erreur}`}
            </p>
          )}
          {v.vues != null && (
            <p className="stats" aria-label={`${nb(v.vues)} vues, ${nb(v.likes)} j'aime, ${nb(v.commentaires)} commentaires, ${nb(v.partages)} partages`}>
              👁 {nb(v.vues)} · ❤️ {nb(v.likes)} · 💬 {nb(v.commentaires)} · 🔁 {nb(v.partages)}
            </p>
          )}
          {v.status === "pret" && v.fichier && [null, "a_valider", "echec"].includes(v.publication_status) && (
            <a className="go" href={`/publier/${v.id}`}>{v.publication_status === "a_valider" ? "Valider pour TikTok" : "Publier sur TikTok"}</a>
          )}
          {v.status === "pret" && v.fichier && ouverte?.id !== v.id && <button onClick={() => ouvrir(v)}>Voir la vidéo</button>}
          {v.status === "pret" && !v.fichier && <p className="petit">Fichier supprimé après 30 jours.</p>}
          {ouverte?.id === v.id && v.script && <Lecteur video={ouverte} script={v.script} />}
        </article>
      ))}

      <button className="discret" onClick={deconnexion}>Se déconnecter</button>
    </main>
  );
}

function Lecteur({ video, script }: { video: { url: string; dl: string }; script: Script }) {
  const [copie, setCopie] = useState(false);
  const legende = `${script.description}\n\n${script.hashtags.join(" ")}`;
  return (
    <>
      <video src={video.url} controls playsInline />
      <a className="go" href={video.dl}>Télécharger la vidéo</a>
      <textarea readOnly value={legende} rows={5} aria-label="Description et hashtags" />
      <button onClick={() => navigator.clipboard.writeText(legende).then(() => setCopie(true))}>
        {copie ? "Copié ✓" : "Copier description + hashtags"}
      </button>
    </>
  );
}
