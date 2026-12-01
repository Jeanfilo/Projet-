"use client";
// Tableau de bord admin : utilisateurs, revenus, coûts, sur 30 jours glissants.
import { useEffect, useState } from "react";
import { PLANS, type PlanId } from "@/lib/plans";

type Jour = { jour: string; videos: number; cout_usd: number };
type Stats = {
  utilisateurs: number; nouveaux_7j: number; nouveaux_30j: number; abonnes: Record<string, number>; impayes: number;
  annulations_prevues: number; videos_30j: Record<string, number>; publications_30j: Record<string, number>;
  cout_30j_usd: number; vues_30j: number; par_jour: Jour[];
  top_couts: { email: string; plan: string | null; videos: number; cout_usd: number }[];
  mrr_ttc: number; encaisse_30j_ttc: number | null; cout_30j_eur: number; marge_30j_eur: number; marge_base: "mrr" | "encaisse";
};
const eur = (n: number) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const usd = (n: number) => `${Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
const jourCourt = (j: string) => new Date(j).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });

function Tuile({ titre, valeur, detail }: { titre: string; valeur: string; detail?: string }) {
  return (
    <div className="tuile">
      <span className="petit">{titre}</span>
      <strong>{valeur}</strong>
      {detail && <span className="petit">{detail}</span>}
    </div>
  );
}

export default function Admin() {
  const [s, setS] = useState<Stats | null>(null);
  const [erreur, setErreur] = useState("");
  const [survol, setSurvol] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats").then((r) => r.json()).then((d) => (d.erreur ? setErreur(d.erreur) : setS(d)))
      .catch(() => setErreur("Réseau indisponible."));
  }, []);

  if (erreur) return <main><a href="/app" className="retour">← Mes vidéos</a><p className="err" role="alert">{erreur}</p></main>;
  if (!s) return <main><p className="hint">Chargement…</p></main>;

  const abonnes = Object.values(s.abonnes).reduce((a, b) => a + b, 0);
  const videos = Object.values(s.videos_30j).reduce((a, b) => a + b, 0);
  const echecs = s.videos_30j.erreur ?? 0;
  const pretes = s.videos_30j.pret ?? 0;
  const max = Math.max(0.01, ...s.par_jour.map((j) => Number(j.cout_usd)));
  const actif = survol ?? s.par_jour.length - 1;
  const j = s.par_jour[actif];

  return (
    <main className="admin">
      <a href="/app" className="retour">← Mes vidéos</a>
      <h1>Tableau de bord</h1>
      <p className="petit">30 derniers jours. Revenus en € TTC, coûts API convertis à taux fixe.</p>

      <h2>Revenus</h2>
      <div className="tuiles">
        <Tuile titre="Revenu mensuel récurrent" valeur={eur(s.mrr_ttc)} detail={`${abonnes} abonné${abonnes > 1 ? "s" : ""} actif${abonnes > 1 ? "s" : ""}`} />
        <Tuile titre="Encaissé (Stripe)" valeur={s.encaisse_30j_ttc === null ? "Indisponible" : eur(s.encaisse_30j_ttc)} />
        <Tuile titre="Coûts API" valeur={eur(s.cout_30j_eur)} detail={usd(s.cout_30j_usd)} />
        <Tuile titre="Marge brute estimée" valeur={eur(s.marge_30j_eur)} detail={s.marge_base === "mrr" ? "sur le récurrent (Stripe indisponible)" : "encaissé HT − coûts"} />
      </div>
      <ul className="liste">
        {(Object.keys(PLANS) as PlanId[]).map((p) => <li key={p}>{PLANS[p].nom} : <strong>{s.abonnes[p] ?? 0}</strong></li>)}
        <li>⚠️ Paiements échoués : <strong>{s.impayes}</strong></li>
        <li>Annulations prévues : <strong>{s.annulations_prevues}</strong></li>
      </ul>

      <h2>Utilisateurs</h2>
      <div className="tuiles">
        <Tuile titre="Comptes" valeur={String(s.utilisateurs)} detail={`+${s.nouveaux_7j} en 7 j · +${s.nouveaux_30j} en 30 j`} />
        <Tuile titre="Conversion" valeur={s.utilisateurs ? `${Math.round((abonnes / s.utilisateurs) * 100)} %` : "–"} detail="comptes abonnés" />
      </div>

      <h2>Vidéos et coûts</h2>
      <div className="tuiles">
        <Tuile titre="Vidéos" valeur={String(videos)} detail={`${pretes} prêtes · ${echecs} en échec`} />
        <Tuile titre="Taux d'échec" valeur={videos ? `${Math.round((echecs / videos) * 100)} %` : "–"} />
        <Tuile titre="Coût moyen" valeur={videos ? usd(s.cout_30j_usd / videos) : "–"} detail="par vidéo, échecs compris" />
        <Tuile titre="Vues TikTok" valeur={Number(s.vues_30j).toLocaleString("fr-FR")} detail={`${s.publications_30j.publiee ?? 0} publiées`} />
      </div>

      <figure className="graphique">
        <figcaption><strong>Coûts API par jour</strong><br />
          <span className="petit" aria-live="polite">{jourCourt(j.jour)} · {j.videos} vidéo{j.videos > 1 ? "s" : ""} · {usd(j.cout_usd)}</span>
        </figcaption>
        <div className="barres" role="img" aria-label="Coûts API par jour sur 30 jours, détail dans le tableau ci-dessous">
          {s.par_jour.map((d, i) => (
            <button key={d.jour} className={`barre ${i === actif ? "active" : ""}`} onMouseEnter={() => setSurvol(i)} onFocus={() => setSurvol(i)}
              onClick={() => setSurvol(i)} aria-label={`${jourCourt(d.jour)} : ${usd(d.cout_usd)}`}>
              <span style={{ height: `${Math.max(Number(d.cout_usd) > 0 ? 3 : 0, (Number(d.cout_usd) / max) * 100)}%` }} />
            </button>
          ))}
        </div>
        <div className="axe petit"><span>{jourCourt(s.par_jour[0].jour)}</span><span>max {usd(max)}</span><span>{jourCourt(s.par_jour.at(-1)!.jour)}</span></div>
        <details>
          <summary className="petit">Voir le tableau</summary>
          <table className="tableau">
            <thead><tr><th>Jour</th><th>Vidéos</th><th>Coût</th></tr></thead>
            <tbody>{s.par_jour.filter((d) => d.videos > 0).map((d) => <tr key={d.jour}><td>{jourCourt(d.jour)}</td><td>{d.videos}</td><td>{usd(d.cout_usd)}</td></tr>)}</tbody>
          </table>
        </details>
      </figure>

      <h2>Plus gros consommateurs</h2>
      <p className="petit">À surveiller : un coût très supérieur à son abonnement signale un abus ou un bug.</p>
      <table className="tableau">
        <thead><tr><th>Email</th><th>Formule</th><th>Vidéos</th><th>Coût</th></tr></thead>
        <tbody>
          {s.top_couts.map((u) => (
            <tr key={u.email}><td className="coupe">{u.email}</td><td>{u.plan ? PLANS[u.plan as PlanId]?.nom ?? u.plan : "—"}</td><td>{u.videos}</td><td>{usd(u.cout_usd)}</td></tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
