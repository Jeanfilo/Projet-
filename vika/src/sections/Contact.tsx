import { useState, type FormEvent } from 'react';
import { formEndpoint, shop } from '../content';
import { Phone } from '../components/Icons';

type Errors = Partial<Record<'nom' | 'contact' | 'message' | 'rgpd', string>>;

export function Contact() {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    const d = Object.fromEntries(new FormData(f)) as Record<string, string>;
    if (d['bot-field']) return; // robot
    const errs: Errors = {};
    if (!d.nom?.trim()) errs.nom = 'Indiquez votre nom.';
    const tel = (d.telephone || '').replace(/[\s.\-()]/g, '');
    const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '');
    if (!(tel && /^\+?\d{10,15}$/.test(tel)) && !mailOk) errs.contact = 'Laissez un téléphone ou un e-mail valide pour qu’on puisse vous répondre.';
    if ((d.message || '').trim().length < 5) errs.message = 'Écrivez votre message.';
    if (!d.rgpd) errs.rgpd = 'Votre accord est nécessaire pour vous répondre.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => f.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); // après l'affichage des erreurs
      return;
    }
    // démonstration : fichier ouvert en double-clic, test local, ou aucun service configuré
    const demo = !formEndpoint || location.protocol === 'file:' || /^(localhost|127\.)/.test(location.hostname);
    if (demo) { setState('sent'); f.reset(); return; }
    setState('sending');
    try {
      const body = new URLSearchParams({ 'form-name': 'contact', nom: d.nom, telephone: d.telephone, email: d.email, message: d.message });
      const res = formEndpoint === 'netlify'
        ? await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body })
        : await fetch(formEndpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(f) });
      if (!res.ok) throw new Error(String(res.status));
      setState('sent');
      f.reset();
    } catch {
      setState('error');
    }
  };

  const field = 'w-full rounded-[14px] border bg-lait px-4 py-3.5 text-base outline-none transition focus:border-brun focus:bg-white';
  const border = (k: keyof Errors) => (errors[k] ? 'border-brique' : 'border-brun/15');
  const err = (k: keyof Errors) => errors[k] && <p id={`err-${k}`} className="mt-1.5 text-[0.85rem] text-brique">{errors[k]}</p>;

  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-creme py-20 sm:py-28">
      <div className="container-page grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="reveal">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title" className="title">Une question, <em>une envie ?</em></h2>
          <p className="lead mt-5">Un produit que vous cherchez, une commande à préparer, une question sur la terrasse : le plus simple reste de nous appeler.</p>
          <a href={`tel:${shop.phoneIntl}`} className="btn-dark mt-8"><Phone /> {shop.phone}</a>
          <p className="mt-8 text-[0.95rem] text-brun-soft">{shop.street}, {shop.zip} {shop.city}</p>
        </div>

        <form onSubmit={submit} noValidate className="reveal grid gap-4 rounded-[28px] bg-lait p-6 shadow-[0_30px_80px_rgba(64,52,43,.08)] sm:grid-cols-2 sm:p-9" aria-describedby="form-help">
          {state === 'sent' ? (
            <div className="grid content-start gap-3 sm:col-span-2" role="status">
              <p className="font-serif text-[2rem] leading-tight">Merci, votre message est bien envoyé.</p>
              <p className="text-brun-soft">Nous vous répondons au plus vite.</p>
              <button type="button" onClick={() => setState('idle')} className="btn-line mt-2 justify-self-start">Écrire un autre message</button>
            </div>
          ) : (
            <>
              <p id="form-help" className="text-[0.88rem] text-brun-soft sm:col-span-2">Tous les champs sont nécessaires, sauf téléphone ou e-mail : l’un des deux suffit.</p>
              <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <div className="sm:col-span-2">
                <label htmlFor="nom" className="mb-1.5 block text-[0.9rem] font-medium">Nom</label>
                <input id="nom" name="nom" autoComplete="name" className={`${field} ${border('nom')}`} aria-invalid={!!errors.nom} aria-describedby={errors.nom ? 'err-nom' : undefined} />
                {err('nom')}
              </div>
              <div>
                <label htmlFor="telephone" className="mb-1.5 block text-[0.9rem] font-medium">Téléphone</label>
                <input id="telephone" name="telephone" type="tel" inputMode="tel" autoComplete="tel" className={`${field} ${border('contact')}`} aria-invalid={!!errors.contact} aria-describedby={errors.contact ? 'err-contact' : undefined} />
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-[0.9rem] font-medium">E-mail</label>
                <input id="email" name="email" type="email" autoComplete="email" className={`${field} ${border('contact')}`} aria-invalid={!!errors.contact} aria-describedby={errors.contact ? 'err-contact' : undefined} />
              </div>
              <div className="sm:col-span-2 -mt-2">{err('contact')}</div>
              <div className="sm:col-span-2">
                <label htmlFor="message" className="mb-1.5 block text-[0.9rem] font-medium">Message</label>
                <textarea id="message" name="message" rows={4} className={`${field} ${border('message')} resize-y`} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'err-message' : undefined} />
                {err('message')}
              </div>
              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-start gap-3 text-[0.9rem] text-brun-soft">
                  <input type="checkbox" name="rgpd" value="oui" className="mt-0.5 h-5 w-5 shrink-0 accent-brun" aria-invalid={!!errors.rgpd} aria-describedby={errors.rgpd ? 'err-rgpd' : undefined} />
                  <span>J’accepte que mes coordonnées soient utilisées pour répondre à mon message (<a href="#/confidentialite" className="underline">politique de confidentialité</a>).</span>
                </label>
                {err('rgpd')}
              </div>
              <button type="submit" disabled={state === 'sending'} className="btn-dark sm:col-span-2 disabled:opacity-60">{state === 'sending' ? 'Envoi en cours…' : 'Envoyer le message'}</button>
              {state === 'error' && <p className="text-[0.9rem] text-brique sm:col-span-2" role="alert">L’envoi n’a pas abouti. Réessayez ou appelez-nous au {shop.phone}.</p>}
            </>
          )}
        </form>
      </div>
    </section>
  );
}
