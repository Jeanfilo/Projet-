import { ENTREPRISE as E } from "@/lib/legal";
import Pied from "../pied";

export const metadata = { title: `Mentions légales · ${E.produit}` };

export default function MentionsLegales() {
  return (
    <main className="texte">
      <a href="/" className="retour">← Accueil</a>
      <h1>Mentions légales</h1>
      <h2>Éditeur</h2>
      <p>{E.raisonSociale}, {E.statut}<br />SIRET : {E.siret}<br />Adresse : {E.adresse}<br />
        Email : {E.email}<br />TVA : {E.tva}<br />Directeur de la publication : {E.directeurPublication}</p>
      <h2>Hébergement</h2>
      <p>Site et traitements : Railway Corp. (railway.com), {E.adresseRailway}.<br />
        Données et fichiers : Supabase Inc. (supabase.com), {E.adresseSupabase}. Serveurs situés dans l'Union européenne.</p>
      <h2>Propriété intellectuelle</h2>
      <p>Le site, sa marque et ses contenus (hors vidéos générées pour les clients) appartiennent à l'éditeur.
        Les droits sur les vidéos générées sont décrits dans les <a href="/cgv">conditions générales</a>.</p>
      <h2>Contact</h2>
      <p>Pour toute question : {E.email}. Pour tes données personnelles : voir la <a href="/confidentialite">politique de confidentialité</a>.</p>
      <p className="petit">Mise à jour : {E.majLe}</p>
      <Pied />
    </main>
  );
}
