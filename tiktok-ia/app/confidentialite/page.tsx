import { ENTREPRISE as E, SOUS_TRAITANTS } from "@/lib/legal";
import Pied from "../pied";

export const metadata = { title: `Politique de confidentialité · ${E.produit}` };

export default function Confidentialite() {
  return (
    <main className="texte">
      <a href="/" className="retour">← Accueil</a>
      <h1>Politique de confidentialité</h1>
      <p className="petit">Mise à jour : {E.majLe}. Responsable du traitement : {E.raisonSociale}, {E.adresse}, {E.email}.</p>

      <h2>Les données que nous traitons</h2>
      <ul>
        <li><strong>Compte</strong> : adresse email ; nom et photo si tu te connectes avec Google.</li>
        <li><strong>Utilisation</strong> : niches choisies, séries, vidéos générées (scripts, fichiers, coûts), historique de publication.</li>
        <li><strong>Abonnement</strong> : formule, statut, dates, identifiant client Stripe. Ta carte bancaire est traitée par Stripe ; nous ne la voyons jamais.</li>
        <li><strong>TikTok</strong>, si tu connectes ton compte : identifiant TikTok, pseudo, photo de profil, et jetons d'accès (chiffrés).</li>
        <li><strong>Technique</strong> : journaux de fonctionnement (identifiants internes, erreurs), sans contenu de tes emails.</li>
      </ul>

      <h2>Pourquoi, et sur quelle base</h2>
      <ul>
        <li>Fournir le service (génération, publication, emails de service) : exécution du contrat.</li>
        <li>Facturation et comptabilité : obligation légale.</li>
        <li>Sécurité, prévention des abus, journaux : intérêt légitime.</li>
      </ul>
      <p>Pas de publicité, pas de revente de données, pas de cookies de suivi. Seuls des cookies indispensables à la connexion
        sont utilisés, ce qui ne demande pas de consentement.</p>

      <h2>Utilisation des données TikTok</h2>
      <p>Nous utilisons ton profil TikTok (pseudo, photo) uniquement pour te montrer sur quel compte une vidéo sera publiée.
        Nous utilisons l'accès à ton compte uniquement pour publier les vidéos que tu as validées, ou pour les déposer en brouillon dans ta boîte TikTok
        quand tu l'as prévu dans une série. Nous ne lisons pas tes vidéos, tes messages ni tes statistiques TikTok. Tu peux
        déconnecter TikTok à tout moment (page Séries) : les jetons sont alors effacés. Tu peux aussi retirer l'accès depuis
        les réglages de TikTok.</p>

      <h2>Durées de conservation</h2>
      <ul>
        <li>Fichiers vidéo : 30 jours.</li>
        <li>Compte, historique, séries : jusqu'à la suppression de ton compte.</li>
        <li>Factures : 10 ans chez Stripe (obligation comptable), même après suppression du compte.</li>
        <li>Journaux techniques : 30 jours au plus chez notre hébergeur.</li>
      </ul>

      <h2>Qui reçoit les données</h2>
      <p>Uniquement nos sous-traitants, pour faire fonctionner le service :</p>
      <ul>
        {SOUS_TRAITANTS.map((s) => <li key={s.nom}><strong>{s.nom}</strong> : {s.role} ({s.lieu}).</li>)}
      </ul>
      <p>Les transferts hors de l'Union européenne sont encadrés par les clauses contractuelles types de la Commission européenne
        ou le cadre de protection des données UE–États-Unis.</p>

      <h2>Tes droits</h2>
      <p>Tu peux accéder à tes données, les corriger, les effacer, les récupérer (portabilité), t'opposer à un traitement ou en
        demander la limitation. Depuis la page <a href="/compte">Mon compte</a>, tu peux en un clic <strong>exporter toutes tes données</strong>
        et <strong>supprimer ton compte</strong> : l'abonnement est arrêté, l'accès TikTok révoqué, les vidéos et données effacées.
        Pour le reste, écris à {E.email} : réponse sous un mois. Tu peux aussi saisir la CNIL (cnil.fr).</p>

      <h2>Sécurité</h2>
      <p>Connexion chiffrée (HTTPS), accès aux données limité à chaque utilisateur, jetons TikTok chiffrés, clés secrètes
        conservées uniquement sur nos serveurs.</p>
      <Pied />
    </main>
  );
}
