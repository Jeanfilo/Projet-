import { NICHES, type NicheId } from "@/lib/niches";
import { PLANS, type PlanId } from "@/lib/plans";
import Pied from "./pied";

export const metadata = {
  title: "Vidéos TikTok IA · Des vidéos TikTok qui se font toutes seules",
  description: "Choisis une niche, l'IA écrit, fait la voix, les images et les sous-titres. Tu valides, la vidéo part sur TikTok à l'heure prévue.",
};

const INSCRIPTION = "/login?suivant=%2Ffacturation";
// shortcut: aperçus illustratifs en CSS ; à remplacer par de vraies vidéos générées dès qu'il y en a.
const EXEMPLES: { niche: NicheId; fond: string; emoji: string; accroche: string; legende: string }[] = [
  { niche: "fruits", fond: "linear-gradient(160deg,#ff5f6d,#ffc371)", emoji: "🍓", accroche: "JE NE SUIS PAS UNE BAIE", legende: "La fraise balance son secret" },
  { niche: "faits", fond: "linear-gradient(160deg,#1f5bff,#7c3aed)", emoji: "🐙", accroche: "3 CŒURS, SANG BLEU", legende: "Le poulpe est un alien" },
  { niche: "histoire", fond: "linear-gradient(160deg,#3a2a1a,#b07d3c)", emoji: "🏛️", accroche: "IL A RÉGNÉ 20 MINUTES", legende: "Le roi le plus bref de France" },
];
const FAQ: [string, string][] = [
  ["Je dois savoir monter des vidéos ?", "Non. Tu choisis une niche, l'appli écrit le script, fait la voix off, les images, les sous-titres et le montage vertical 9:16."],
  ["Combien de temps pour une vidéo ?", "En général 1 à 3 minutes. Tu peux fermer la page : tu retrouves la vidéo dans ton historique."],
  ["Les vidéos partent toutes seules sur TikTok ?", "Avec une série, la vidéo est prête 2 h avant l'heure choisie et tu reçois un email. Tu la regardes, tu ajustes la légende, tu valides : elle part à l'heure pile. Si tu n'as pas validé à temps, elle arrive en brouillon dans ton TikTok, pour que tu gardes toujours la main."],
  ["Les vidéos sont-elles signalées comme générées par IA ?", "Oui, toujours, comme TikTok le demande. C'est aussi plus honnête avec ton audience."],
  ["Je peux annuler quand je veux ?", "Oui, en un clic depuis la page Facturation. Pas d'engagement : l'abonnement s'arrête à la fin du mois payé."],
  ["Les vidéos m'appartiennent ?", "Tu peux les utiliser librement, y compris pour ton activité. Détails dans les conditions générales."],
  ["Et mes données ?", "Hébergées dans l'Union européenne, jamais revendues. Tu peux tout exporter ou supprimer ton compte en un clic."],
  ["Une vidéo a raté, elle compte dans mon quota ?", "Non. Les vidéos en échec ne sont pas décomptées."],
];

export default function Accueil() {
  return (
    <main className="vitrine">
      <header className="entete">
        <strong>🎬 Vidéos TikTok IA</strong>
        <a href="/login">Se connecter</a>
      </header>

      <section className="hero">
        <h1>Des vidéos TikTok qui se font toutes seules</h1>
        <p>Choisis une niche. L'IA écrit, fait la voix, les images et les sous-titres. Tu valides, la vidéo part sur TikTok à l'heure que tu veux.</p>
        <a className="go" href={INSCRIPTION}>Créer mes vidéos</a>
        <a className="secondaire" href="#prix">Voir les prix</a>
      </section>

      <section aria-labelledby="exemples">
        <h2 id="exemples">À quoi ça ressemble</h2>
        <div className="exemples">
          {EXEMPLES.map((e) => (
            <figure key={e.niche} className="telephone" style={{ background: e.fond }}>
              <span className="emoji" aria-hidden="true">{e.emoji}</span>
              <span className="sous-titre">{e.accroche}</span>
              <figcaption>{NICHES[e.niche].label}<br /><small>{e.legende}</small></figcaption>
            </figure>
          ))}
        </div>
        <p className="petit">Aperçus illustratifs. Format 9:16, 30 à 60 s, voix off française, sous-titres incrustés.</p>
      </section>

      <section aria-labelledby="comment">
        <h2 id="comment">Comment ça marche</h2>
        <ol className="etapes">
          <li><strong>Choisis une niche</strong> et un rythme : par exemple une vidéo par jour à 18 h.</li>
          <li><strong>L'IA prépare la vidéo</strong> : script accrocheur, voix off, images, sous-titres, description et hashtags.</li>
          <li><strong>Tu valides</strong> depuis ton téléphone, elle part sur TikTok à l'heure prévue.</li>
        </ol>
      </section>

      <section id="prix" aria-labelledby="titre-prix">
        <h2 id="titre-prix">Prix</h2>
        <p className="petit">Sans engagement. Annulable en un clic.</p>
        {(Object.keys(PLANS) as PlanId[]).map((id) => (
          <article key={id} className={`carte ${id === "createur" ? "vedette" : ""}`}>
            {id === "createur" && <span className="badge">Le plus choisi pour démarrer</span>}
            <div className="ligne"><strong>{PLANS[id].nom}</strong><strong>{PLANS[id].prix} €/mois</strong></div>
            <p className="petit">{PLANS[id].quota} vidéos par mois · {PLANS[id].pitch}</p>
            <a className="go" href={`/login?suivant=${encodeURIComponent(`/facturation?plan=${id}`)}`}>Choisir {PLANS[id].nom}</a>
          </article>
        ))}
      </section>

      <section aria-labelledby="faq">
        <h2 id="faq">Questions fréquentes</h2>
        {FAQ.map(([q, r]) => (
          <details key={q} className="faq">
            <summary>{q}</summary>
            <p>{r}</p>
          </details>
        ))}
      </section>

      <section className="hero">
        <h2>Prêt à publier sans y passer tes soirées ?</h2>
        <a className="go" href={INSCRIPTION}>Créer mon compte</a>
      </section>
      <Pied />
    </main>
  );
}
