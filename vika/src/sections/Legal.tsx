import type { ReactNode } from 'react';
import { legal, shop } from '../content';

export type LegalPage = 'mentions-legales' | 'confidentialite' | 'cookies';

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-brun/15 pt-6">
    <h2 className="font-serif text-[1.7rem] font-medium">{title}</h2>
    <div className="mt-3 grid gap-2 text-brun-soft">{children}</div>
  </section>
);

const PAGES: Record<LegalPage, { title: string; body: ReactNode }> = {
  'mentions-legales': {
    title: 'Mentions légales',
    body: (
      <>
        <Block title="Éditeur du site">
          <p>{legal.company} — {shop.name}</p>
          <p>{legal.form}</p>
          <p>{shop.street}, {shop.zip} {shop.city}</p>
          <p>Téléphone : {shop.phone} · E-mail : {legal.email}</p>
          <p>SIRET : {legal.siret} · RCS : {legal.rcs} · TVA : {legal.vat}</p>
          <p>Directeur de la publication : {legal.director}</p>
        </Block>
        <Block title="Hébergement"><p>{legal.host}</p></Block>
        <Block title="Conception du site"><p>{legal.designer}</p></Block>
        <Block title="Propriété intellectuelle">
          <p>Les textes, photographies et éléments graphiques de ce site sont protégés. Toute reproduction sans autorisation est interdite.</p>
        </Block>
      </>
    ),
  },
  confidentialite: {
    title: 'Politique de confidentialité',
    body: (
      <>
        <Block title="Responsable du traitement"><p>{legal.company}, {shop.street}, {shop.zip} {shop.city}. Contact : {legal.email}.</p></Block>
        <Block title="Données collectées">
          <p>Le formulaire de contact recueille votre nom, votre téléphone et/ou votre e-mail, ainsi que votre message.</p>
        </Block>
        <Block title="Finalité et base légale">
          <p>Ces données servent uniquement à répondre à votre message. Le traitement repose sur votre consentement, donné en cochant la case du formulaire.</p>
        </Block>
        <Block title="Destinataires et durée">
          <p>Les messages sont transmis à {shop.name} via le service de réception des formulaires [à confirmer]. Ils ne sont ni vendus ni cédés, et sont conservés [durée à compléter].</p>
        </Block>
        <Block title="Vos droits">
          <p>Vous pouvez accéder à vos données, les rectifier ou les faire supprimer en écrivant à {legal.email}. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
        </Block>
      </>
    ),
  },
  cookies: {
    title: 'Gestion des cookies',
    body: (
      <>
        <Block title="Ce site ne vous suit pas">
          <p>Aucun cookie publicitaire ni outil de mesure d’audience n’est utilisé.</p>
        </Block>
        <Block title="Carte Google Maps">
          <p>La carte de la section « Infos pratiques » n’est chargée que si vous cliquez sur « Afficher la carte ». Google peut alors déposer ses propres cookies, selon sa politique de confidentialité.</p>
        </Block>
        <Block title="Polices de caractères">
          <p>Les polices du site sont chargées depuis Google Fonts, sans cookie.</p>
        </Block>
      </>
    ),
  },
};

export function Legal({ page }: { page: LegalPage }) {
  const p = PAGES[page];
  return (
    <main id="contenu" className="pb-16 pt-32 sm:pb-24 sm:pt-40">
      <div className="container-page max-w-3xl">
        <a href="#accueil" className="text-[0.9rem] font-medium underline underline-offset-4">← Retour à l’accueil</a>
        <h1 className="mt-6 font-serif text-5xl font-medium">{p.title}</h1>
        <div className="mt-10 grid gap-8">{p.body}</div>
      </div>
    </main>
  );
}
export const isLegal = (h: string): h is LegalPage => h in PAGES;
