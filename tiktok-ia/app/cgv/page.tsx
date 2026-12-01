import { ENTREPRISE as E } from "@/lib/legal";
import { PLANS, type PlanId } from "@/lib/plans";
import Pied from "../pied";

export const metadata = { title: `Conditions générales · ${E.produit}` };

export default function CGV() {
  return (
    <main className="texte">
      <a href="/" className="retour">← Accueil</a>
      <h1>Conditions générales de vente et d'utilisation</h1>
      <p className="petit">En vigueur au {E.majLe}. Elles s'appliquent à toute utilisation du service et à tout abonnement.</p>

      <h2>1. Le service</h2>
      <p>{E.produit}, édité par {E.raisonSociale} (voir les <a href="/mentions-legales">mentions légales</a>), génère par intelligence
        artificielle des vidéos verticales courtes (script, voix off, images, sous-titres) et permet, à ta demande, de les
        publier sur ton compte TikTok. Le service est accessible en ligne, sur inscription.</p>

      <h2>2. Compte</h2>
      <p>Tu dois avoir au moins 18 ans, ou l'accord de tes parents. Tu es responsable de l'accès à ton adresse email et à ton
        compte Google, qui servent à te connecter. Un compte est personnel.</p>

      <h2>3. Abonnements et prix</h2>
      <ul>
        {(Object.keys(PLANS) as PlanId[]).map((p) => (
          <li key={p}>{PLANS[p].nom} : {PLANS[p].prix} € TTC par mois, {PLANS[p].quota} vidéos par période mensuelle.</li>
        ))}
      </ul>
      <p>Le paiement se fait par carte via Stripe, au début de chaque période mensuelle. L'abonnement se renouvelle
        automatiquement chaque mois. Les vidéos non utilisées ne sont pas reportées. Les vidéos dont la génération échoue ne sont
        pas décomptées. Pour éviter les abus, la génération est limitée à 5 vidéos par 24 heures. Les prix peuvent évoluer :
        tout changement te sera annoncé au moins 30 jours avant ton prochain renouvellement, et tu pourras résilier avant.</p>

      <h2>4. Résiliation</h2>
      <p>Tu peux résilier à tout moment depuis la page Facturation, sans frais. L'abonnement reste actif jusqu'à la fin de la
        période déjà payée, puis s'arrête. Aucun remboursement au prorata n'est dû pour la période en cours.
        En cas d'échec de paiement, la génération est suspendue jusqu'à la régularisation. Sans régularisation après les
        relances automatiques, l'abonnement est résilié.</p>

      <h2>5. Droit de rétractation</h2>
      <p>En tant que consommateur, tu disposes en principe de 14 jours pour te rétracter (art. L221-18 du Code de la consommation).
        Au moment du paiement, tu demandes expressément que le service commence immédiatement. Si tu te rétractes
        dans les 14 jours, tu paies le montant correspondant au service fourni jusque-là, c'est-à-dire aux vidéos générées
        (art. L221-25). Une fois le service pleinement exécuté (quota épuisé), tu reconnais perdre ton droit de rétractation
        (art. L221-28, 1°). Pour te rétracter : écris à {E.email}.</p>

      <h2>6. Contenus générés et publication</h2>
      <p>Les vidéos sont produites automatiquement par des modèles d'IA. Elles peuvent contenir des erreurs : vérifie-les avant
        de les publier. Tu restes seul responsable de ce que tu publies et du respect des règles de TikTok. Chaque publication
        passe par ta validation : tu choisis la légende et la visibilité, et tu donnes ton accord. Les vidéos publiées via le service sont
        signalées comme contenu généré par IA. Sans validation à temps, une vidéo de série est seulement envoyée en brouillon dans ton compte TikTok.
        Dans la limite des droits que nous détenons et de ceux des fournisseurs d'IA, tu peux utiliser les vidéos générées
        librement, y compris à titre commercial. Il t'est interdit d'utiliser le service pour produire des contenus illégaux,
        trompeurs, haineux ou portant atteinte aux droits d'autrui.</p>

      <h2>7. Disponibilité et responsabilité</h2>
      <p>Nous faisons notre possible pour que le service fonctionne en continu, sans pouvoir le garantir. Il dépend de
        prestataires tiers (IA, TikTok, Stripe). Les fichiers vidéo sont conservés 30 jours : télécharge ceux que tu veux garder.
        Notre responsabilité est limitée aux dommages directs et au montant payé sur les 12 derniers mois, sauf faute lourde
        ou dolosive.</p>

      <h2>8. Données personnelles</h2>
      <p>Voir la <a href="/confidentialite">politique de confidentialité</a>. Tu peux exporter tes données et supprimer ton
        compte à tout moment depuis la page Mon compte.</p>

      <h2>9. Litiges</h2>
      <p>Ces conditions sont soumises au droit français. En cas de litige, contacte-nous d'abord à {E.email}. Tu peux ensuite
        recourir gratuitement au médiateur de la consommation : {E.mediateur}. Tu peux aussi utiliser la plateforme
        européenne de règlement en ligne des litiges.</p>
      <Pied />
    </main>
  );
}
