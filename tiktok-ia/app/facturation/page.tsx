"use client";
import { useEffect, useState } from "react";
import { PLANS, type PlanId } from "@/lib/plans";
import { chargerAbonnement, type Abonnement } from "@/lib/supabase";

const date = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

export default function Facturation() {
  const [etat, setEtat] = useState<{ ab: Abonnement | null; utilisees: number } | null>(null);
  const [msg, setMsg] = useState("");
  const [attente, setAttente] = useState(false);
  const [choisi, setChoisi] = useState<string | null>(null);

  useEffect(() => {
    // Formule choisie sur la page d'accueil : mise en avant ici
    setChoisi(new URLSearchParams(location.search).get("plan"));
    if (location.search.includes("ok=1")) setMsg("Paiement reçu, merci ! Ton abonnement s'active dans quelques secondes.");
    chargerAbonnement().then(setEtat);
    // Après le paiement, le webhook peut arriver quelques secondes après le retour sur la page.
    const t = setInterval(() => chargerAbonnement().then(setEtat), 4000);
    setTimeout(() => clearInterval(t), 30_000);
    return () => clearInterval(t);
  }, []);

  async function aller(route: string, body?: object) {
    setAttente(true);
    const r = await fetch(route, { method: "POST", body: JSON.stringify(body ?? {}) }).then((r) => r.json()).catch(() => ({ erreur: "Réseau indisponible." }));
    if (r.url) location.href = r.url;
    else { setMsg(r.erreur ?? "Erreur inattendue."); setAttente(false); }
  }

  const ab = etat?.ab;
  const actif = ab && ["active", "trialing"].includes(ab.status);
  const impaye = ab && ["past_due", "unpaid"].includes(ab.status);
  const aUnAbonnement = ab && !["canceled", "incomplete_expired"].includes(ab.status);

  return (
    <main>
      <a href="/app" className="retour">← Mes vidéos</a>
      <h1>Facturation</h1>
      {msg && <p className="hint">{msg}</p>}

      {impaye && (
        <div className="alerte">
          <strong>Paiement échoué.</strong> La génération est en pause. Mets à jour ta carte : Stripe réessaiera automatiquement.
          <button className="go" disabled={attente} onClick={() => aller("/api/stripe/portail")}>Mettre à jour ma carte</button>
        </div>
      )}

      {ab && actif && (
        <section className="carte">
          <div className="ligne"><strong>Formule {ab.plan ? PLANS[ab.plan].nom : "?"}</strong><span>✅ Active</span></div>
          <p className="petit">{etat!.utilisees} / {ab.quota} vidéos utilisées · jusqu'au {date(ab.periode_fin)}</p>
          <div className="jauge" role="progressbar" aria-valuenow={etat!.utilisees} aria-valuemax={ab.quota}>
            <div style={{ width: `${Math.min(100, (etat!.utilisees / Math.max(1, ab.quota)) * 100)}%` }} />
          </div>
          {ab.annulation_le && <p className="err">Annulé : l'abonnement s'arrête le {date(ab.annulation_le)}.</p>}
        </section>
      )}

      {aUnAbonnement ? (
        <button disabled={attente} onClick={() => aller("/api/stripe/portail")}>
          Gérer mon abonnement (formule, carte, factures, annulation)
        </button>
      ) : (
        <>
          <p className="hint">{etat ? "Choisis une formule pour générer des vidéos. Sans engagement, annulable à tout moment." : "Chargement…"}</p>
          {(Object.keys(PLANS) as PlanId[]).map((id) => (
            <section key={id} className={`carte ${id === choisi ? "vedette" : ""}`} aria-current={id === choisi || undefined}>
              <div className="ligne"><strong>{PLANS[id].nom}</strong><strong>{PLANS[id].prix} €/mois</strong></div>
              <p className="petit">{PLANS[id].quota} vidéos par mois · {PLANS[id].pitch}</p>
              <button className="go" disabled={attente || !etat} onClick={() => aller("/api/stripe/checkout", { plan: id })}>
                Choisir {PLANS[id].nom}
              </button>
            </section>
          ))}
        </>
      )}
    </main>
  );
}
