"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Compte() {
  const [email, setEmail] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [msg, setMsg] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    supabase().auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  async function supprimerCompte() {
    setEnvoi(true);
    const r = await fetch("/api/compte/supprimer", { method: "POST", body: JSON.stringify({ confirmation }) })
      .then((r) => r.json()).catch(() => ({ erreur: "Réseau indisponible." }));
    if (r.erreur) { setMsg(r.erreur); setEnvoi(false); return; }
    await supabase().auth.signOut();
    alert("Ton compte a été supprimé.");
    location.href = "/";
  }

  return (
    <main>
      <a href="/app" className="retour">← Mes vidéos</a>
      <h1>Mon compte</h1>
      <p className="petit">Connecté avec <strong>{email || "…"}</strong></p>
      <nav className="chips"><a className="lien" href="/facturation">💳 Facturation</a><a className="lien" href="/series">📅 Séries et TikTok</a></nav>

      <h2>Mes données</h2>
      <p className="petit">Un fichier avec tout ce que nous savons de toi : compte, niches, séries, vidéos (scripts, coûts, liens de
        téléchargement valables 7 jours), abonnement et compte TikTok connecté.</p>
      <a className="go" href="/api/compte/export" download>Exporter mes données</a>

      <section className="danger">
        <h2>Supprimer mon compte</h2>
        <p className="petit">Définitif : ton abonnement est arrêté immédiatement, sans remboursement de la période en cours.
          L'accès à TikTok est révoqué, et tes vidéos, séries et données sont effacées. Tes factures restent chez Stripe (obligation légale).</p>
        <label className="champ">Tape SUPPRIMER pour confirmer
          <input value={confirmation} onChange={(e) => setConfirmation(e.target.value)} autoComplete="off" autoCapitalize="characters" />
        </label>
        <button className="go" disabled={confirmation !== "SUPPRIMER" || envoi} onClick={supprimerCompte}>
          {envoi ? "Suppression…" : "Supprimer définitivement mon compte"}
        </button>
        {msg && <p className="err" role="alert">{msg}</p>}
      </section>
    </main>
  );
}
