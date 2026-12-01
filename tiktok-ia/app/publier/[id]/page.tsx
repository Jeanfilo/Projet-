"use client";
// Écran de validation avant publication, conforme aux exigences TikTok :
// pseudo du compte, aperçu, légende modifiable, visibilité sans valeur par défaut, interactions,
// déclaration de contenu commercial, consentement juste avant le bouton.
import { use, useCallback, useEffect, useState } from "react";
import type { Script } from "@/lib/pipeline";
import { supabase } from "@/lib/supabase";
import type { Createur } from "@/lib/tiktok";

type Video = { id: string; status: string; etape: string; erreur: string | null; fichier: string | null; script: Script | null;
  creneau: string | null; publication_status: string | null; publication_erreur: string | null;
  rendu: { images: string[] } | null; regenerations: number; scene_a_refaire: number | null };
const MAX_CHANGEMENTS = 5;
const VISIBILITES: Record<string, string> = {
  PUBLIC_TO_EVERYONE: "Tout le monde", MUTUAL_FOLLOW_FRIENDS: "Amis", FOLLOWER_OF_CREATOR: "Abonnés", SELF_ONLY: "Moi uniquement",
};
const heure = (d: string) => new Date(d).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" });

export default function Publier({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [video, setVideo] = useState<Video | null>(null);
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState<{ createur?: Createur; audite?: boolean; erreur?: string } | null>(null);
  const [titre, setTitre] = useState("");
  const [visibilite, setVisibilite] = useState("");
  const [inter, setInter] = useState({ commentaires: false, duo: false, stitch: false });
  const [commercial, setCommercial] = useState(false);
  const [maMarque, setMaMarque] = useState(false);
  const [marqueTierce, setMarqueTierce] = useState(false);
  const [consentement, setConsentement] = useState(false);
  const [msg, setMsg] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [vignettes, setVignettes] = useState<string[]>([]);

  // Recharge la vidéo, son lien de lecture et les vignettes des scènes (liens signés, privés).
  const charger = useCallback(async (premier = false) => {
    const db = supabase();
    const { data } = await db.from("videos")
      .select("id, status, etape, erreur, fichier, script, creneau, publication_status, publication_erreur, rendu, regenerations, scene_a_refaire")
      .eq("id", id).maybeSingle();
    const v = data as Video | null;
    setVideo(v);
    if (premier && v?.script) setTitre(`${v.script.description}\n\n${v.script.hashtags.join(" ")}`);
    if (v?.status !== "pret") return;
    if (v.fichier) setUrl((await db.storage.from("videos").createSignedUrl(v.fichier, 3600)).data?.signedUrl ?? "");
    if (v.rendu) setVignettes(((await db.storage.from("videos").createSignedUrls(v.rendu.images, 3600)).data ?? []).map((x) => x.signedUrl ?? ""));
  }, [id]);

  useEffect(() => {
    charger(true);
    fetch("/api/tiktok/createur").then((r) => r.json()).then(setInfo).catch(() => setInfo({ erreur: "Réseau indisponible." }));
  }, [charger]);

  // Pendant qu'une scène est refaite, on suit l'avancement.
  useEffect(() => {
    if (!video || video.status === "pret" || video.status === "erreur") return;
    const t = setInterval(() => charger(), 3000);
    return () => clearInterval(t);
  }, [video, charger]);

  async function refaire(scene: number) {
    setMsg("");
    const { error } = await supabase().rpc("refaire_scene", { p_video: id, p_scene: scene });
    if (error) return setMsg(error.message);
    charger();
  }

  if (!video) return <main><p className="hint">Chargement…</p></main>;
  const c = info?.createur;
  const options = c ? (info?.audite ? c.privacy_level_options : c.privacy_level_options.filter((p) => p === "SELF_ONLY")) : [];
  const deja = ["programmee", "en_publication", "brouillon_en_cours", "publiee", "brouillon_envoye"].includes(video.publication_status ?? "");
  const programmee = video.creneau && new Date(video.creneau) > new Date();
  const incomplet = !visibilite || !consentement || (commercial && !maMarque && !marqueTierce);

  async function valider() {
    setEnvoi(true);
    setMsg("");
    const r = await fetch("/api/tiktok/valider", {
      method: "POST",
      body: JSON.stringify({ video_id: id, titre, privacy_level: visibilite, ...inter, commercial, ma_marque: maMarque, marque_tierce: marqueTierce, consentement }),
    }).then((r) => r.json()).catch(() => ({ erreur: "Réseau indisponible." }));
    setEnvoi(false);
    if (r.erreur) return setMsg(r.erreur);
    setVideo({ ...video!, publication_status: "programmee" });
    setMsg(new Date(r.publier_le) > new Date(Date.now() + 60_000)
      ? `Validée ✓ Publication programmée à ${heure(r.publier_le)}.`
      : "Validée ✓ Publication en cours : elle peut mettre quelques minutes à apparaître sur TikTok.");
  }

  return (
    <main>
      <a href="/app" className="retour">← Mes vidéos</a>
      <h1>Publier sur TikTok</h1>
      {msg && <p className="hint" role="status">{msg}</p>}
      {video.publication_erreur && video.publication_status === "echec" && <p className="err">Dernier essai : {video.publication_erreur}</p>}
      {video.status !== "pret" && <p className="hint" role="status">⚙️ {video.etape}</p>}
      {video.status === "pret" && video.erreur && <p className="err">{video.erreur}</p>}
      {url && video.status === "pret" && <video key={url} src={url} controls playsInline />}

      {video.status === "pret" && video.rendu && video.script && !deja && (
        <details className="scenes">
          <summary>Modifier une image ({MAX_CHANGEMENTS - video.regenerations} changement{MAX_CHANGEMENTS - video.regenerations > 1 ? "s" : ""} restant{MAX_CHANGEMENTS - video.regenerations > 1 ? "s" : ""})</summary>
          {video.script.scenes.map((s, i) => (
            <div key={i} className="scene">
              {vignettes[i] && <img src={vignettes[i]} alt={`Scène ${i + 1}`} width={72} height={128} />}
              <p className="petit">{i + 1}. {s.texte}</p>
              <button disabled={video.regenerations >= MAX_CHANGEMENTS} onClick={() => refaire(i)} aria-label={`Nouvelle image pour la scène ${i + 1}`}>🔄</button>
            </div>
          ))}
        </details>
      )}

      {info?.erreur && (
        <div className="alerte">{info.erreur} <a className="go" href="/series">Aller à Séries</a></div>
      )}
      {deja && !msg && <p className="hint">Cette vidéo est déjà programmée ou envoyée sur TikTok.</p>}

      {c && video.status === "pret" && !deja && (
        <>
          <p className="petit">Publié sur le compte <strong>{c.creator_nickname}</strong> (@{c.creator_username})</p>

          <label className="champ">Légende
            <textarea value={titre} onChange={(e) => setTitre(e.target.value)} rows={5} maxLength={2200} />
          </label>

          <label className="champ">Qui peut voir cette vidéo ?
            <select value={visibilite} onChange={(e) => setVisibilite(e.target.value)} required>
              <option value="" disabled>Choisis…</option>
              {options.map((o) => <option key={o} value={o}>{VISIBILITES[o] ?? o}</option>)}
            </select>
          </label>
          {!info?.audite && <p className="petit">En attendant la validation de l'appli par TikTok, seule l'option « Moi uniquement » est possible.</p>}

          <fieldset className="champ">
            <legend>Autoriser</legend>
            {([["commentaires", "Commentaires", c.comment_disabled], ["duo", "Duo", c.duet_disabled], ["stitch", "Stitch", c.stitch_disabled]] as const)
              .map(([k, label, off]) => (
                <label key={k} className="case">
                  <input type="checkbox" disabled={off} checked={!off && inter[k]} onChange={(e) => setInter({ ...inter, [k]: e.target.checked })} />
                  {label}{off && " (désactivé dans tes réglages TikTok)"}
                </label>
              ))}
          </fieldset>

          <fieldset className="champ">
            <label className="case">
              <input type="checkbox" checked={commercial} onChange={(e) => setCommercial(e.target.checked)} />
              Cette vidéo fait la promotion d'une marque, d'un produit ou d'un service
            </label>
            {commercial && (
              <>
                <label className="case"><input type="checkbox" checked={maMarque} onChange={(e) => setMaMarque(e.target.checked)} /> Ma marque</label>
                <label className="case"><input type="checkbox" checked={marqueTierce} onChange={(e) => setMarqueTierce(e.target.checked)} /> Contenu de marque (partenariat)</label>
                {marqueTierce && <p className="petit">Un contenu de marque ne peut pas être privé.</p>}
              </>
            )}
          </fieldset>

          <p className="petit">Cette vidéo sera marquée comme contenu généré par IA.</p>
          <label className="case">
            <input type="checkbox" checked={consentement} onChange={(e) => setConsentement(e.target.checked)} />
            <span>
              J'accepte que cette vidéo soit publiée sur mon compte TikTok et j'accepte la{" "}
              <a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noreferrer">confirmation d'utilisation de la musique</a>
              {marqueTierce && <> et la <a href="https://www.tiktok.com/legal/page/global/bc-policy/en" target="_blank" rel="noreferrer">politique de contenu de marque</a></>} de TikTok.
            </span>
          </label>
          <button className="go" disabled={incomplet || envoi} onClick={valider}>
            {envoi ? "Envoi…" : programmee ? `Valider pour ${heure(video.creneau!)}` : "Publier maintenant"}
          </button>
        </>
      )}
    </main>
  );
}
