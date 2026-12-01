"use client";
import { useCallback, useEffect, useState } from "react";
import { NICHES, type NicheId } from "@/lib/niches";
import { supabase } from "@/lib/supabase";

type Serie = { id: string; niche: NicheId; heure: string; active: boolean; derniere_erreur: string | null };
type Compte = { display_name: string | null; avatar_url: string | null };
const RETOURS: Record<string, string> = {
  ok: "Compte TikTok connecté ✓",
  refuse: "Connexion TikTok annulée ou expirée, réessaie.",
  erreur: "TikTok a refusé la connexion, réessaie dans un instant.",
};

export default function Series() {
  const [series, setSeries] = useState<Serie[]>([]);
  const [compte, setCompte] = useState<Compte | null | undefined>(undefined);
  const [niche, setNiche] = useState<NicheId>("faits");
  const [heure, setHeure] = useState("18:00");
  const [msg, setMsg] = useState("");

  const charger = useCallback(async () => {
    const db = supabase();
    const [s, c] = await Promise.all([
      db.from("series").select("id, niche, heure, active, derniere_erreur").order("created_at"),
      db.from("tiktok_comptes").select("display_name, avatar_url").maybeSingle(),
    ]);
    setSeries((s.data as Serie[]) ?? []);
    setCompte((c.data as Compte) ?? null);
  }, []);

  useEffect(() => {
    const r = new URLSearchParams(location.search).get("tiktok");
    if (r) setMsg(RETOURS[r] ?? "");
    charger();
  }, [charger]);

  const ecrire = async (p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    setMsg(error ? `Erreur : ${error.message}` : "");
    charger();
  };

  async function deconnecter() {
    await fetch("/api/tiktok/deconnexion", { method: "POST" });
    charger();
  }

  return (
    <main>
      <a href="/app" className="retour">← Mes vidéos</a>
      <h1>Séries</h1>
      {msg && <p className="hint">{msg}</p>}

      <section className="carte">
        <h2>Compte TikTok</h2>
        {compte === undefined ? <p className="petit">Chargement…</p> : compte ? (
          <>
            <div className="ligne"><strong>{compte.display_name ?? "Compte connecté"}</strong><span>✅ Connecté</span></div>
            <button className="discret" onClick={deconnecter}>Déconnecter TikTok</button>
          </>
        ) : (
          <a className="go" href="/api/tiktok/connexion">Connecter mon compte TikTok</a>
        )}
        <p className="petit">
          Tant que l'appli n'est pas validée par TikTok, les vidéos sont publiées en privé (« Moi uniquement »)
          et ton compte TikTok doit être en mode privé.
        </p>
      </section>

      <h2>Nouvelle série</h2>
      <p className="petit">Une vidéo par jour. Elle est créée 2 h avant l'heure choisie, tu reçois un email pour la valider,
        puis elle part à l'heure pile. Pas validée à temps : elle arrive en brouillon dans ton TikTok.</p>
      <label className="champ">Niche
        <select value={niche} onChange={(e) => setNiche(e.target.value as NicheId)}>
          {(Object.keys(NICHES) as NicheId[]).map((n) => <option key={n} value={n}>{NICHES[n].label}</option>)}
        </select>
      </label>
      <label className="champ">Heure de publication (heure de Paris)
        <input type="time" value={heure} onChange={(e) => setHeure(e.target.value)} required />
      </label>
      <button className="go" disabled={!heure} onClick={() => ecrire(supabase().from("series").insert({ niche, heure }))}>
        Créer la série
      </button>

      <h2>Mes séries</h2>
      {series.length === 0 && <p className="hint">Aucune série pour l'instant.</p>}
      {series.map((s) => (
        <article key={s.id} className="carte">
          <div className="ligne">
            <strong>{NICHES[s.niche]?.label ?? s.niche}</strong>
            <span>{s.active ? `▶︎ Tous les jours à ${s.heure.slice(0, 5)}` : "⏸ En pause"}</span>
          </div>
          {s.derniere_erreur && <p className="err">Dernier créneau sauté : {s.derniere_erreur}</p>}
          <button onClick={() => ecrire(supabase().from("series").update({ active: !s.active }).eq("id", s.id))}>
            {s.active ? "Mettre en pause" : "Reprendre"}
          </button>
          <button className="discret" onClick={() => confirm("Supprimer cette série ?") && ecrire(supabase().from("series").delete().eq("id", s.id))}>
            Supprimer
          </button>
        </article>
      ))}
    </main>
  );
}
