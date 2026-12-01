"use client";
import { useState } from "react";
import { NICHES, type NicheId } from "@/lib/niches";
import type { Job } from "@/lib/pipeline";

export default function Home() {
  const [niche, setNiche] = useState<NicheId>("fruits");
  const [job, setJob] = useState<Job | null>(null);
  const [copie, setCopie] = useState(false);
  const busy = job?.status === "en_cours";

  async function generer() {
    setCopie(false);
    setJob({ id: "", niche, status: "en_cours", etape: "Démarrage…" });
    const r = await fetch("/api/jobs", { method: "POST", body: JSON.stringify({ niche }) });
    const { id, erreur } = await r.json();
    if (!id) return setJob({ id: "", niche, status: "erreur", etape: "", erreur });
    const tick = async () => {
      const j: Job = await fetch(`/api/jobs/${id}`).then((r) => r.json());
      setJob(j);
      if (j.status === "en_cours") setTimeout(tick, 2000);
    };
    tick();
  }

  const legende = job?.script ? `${job.script.description}\n\n${job.script.hashtags.join(" ")}` : "";

  return (
    <main>
      <h1>Vidéos TikTok IA</h1>
      <div className="niches">
        {(Object.keys(NICHES) as NicheId[]).map((id) => (
          <button key={id} className={id === niche ? "on" : ""} onClick={() => setNiche(id)} disabled={busy}>
            {NICHES[id].label}
          </button>
        ))}
      </div>
      <button className="go" onClick={generer} disabled={busy}>
        {busy ? job.etape : "Générer une vidéo"}
      </button>
      {busy && <p className="hint">Compte 1 à 3 minutes. Garde la page ouverte.</p>}
      {job?.status === "erreur" && <p className="err">Erreur : {job.erreur}</p>}

      {job?.status === "pret" && (
        <section>
          <h2>{job.script?.titre}</h2>
          <video src={`/api/jobs/${job.id}/video`} controls playsInline />
          <a className="go" href={`/api/jobs/${job.id}/video?dl=1`} download="tiktok.mp4">Télécharger la vidéo</a>
          <textarea readOnly value={legende} rows={6} />
          <button onClick={() => navigator.clipboard.writeText(legende).then(() => setCopie(true))}>
            {copie ? "Copié ✓" : "Copier description + hashtags"}
          </button>
        </section>
      )}
    </main>
  );
}
