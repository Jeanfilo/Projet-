import { useEffect, useState } from 'react';
import { hours, mapsUrl, shop } from '../content';
import { openStatus } from '../lib/hours';
import { Close, Phone, Pin } from './Icons';
import { Ornament } from './Ornament';
import { Matryoshkas } from './Matryoshka';

export const NAV = [
  ['#specialites', 'Spécialités'],
  ['#esprit', 'L’esprit'],
  ['#experience', 'L’expérience'],
  ['#galerie', 'Galerie'],
  ['#infos', 'Infos pratiques'],
  ['#contact', 'Contact'],
] as const;

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#accueil" className="group inline-flex flex-col leading-none" aria-label="Chez Vika, retour à l’accueil">
      <span className={`font-serif text-[1.85rem] font-semibold italic tracking-tight ${light ? 'text-lait' : 'text-brun'}`}>Chez Vika</span>
      <span className={`mt-1 whitespace-nowrap text-[0.62rem] font-semibold uppercase tracking-[0.32em] ${light ? 'text-lait/60' : 'text-olive-dark'}`}>Épicerie fine slave · Touques</span>
    </a>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [status, setStatus] = useState<{ open: boolean; label: string } | null>(null);
  useEffect(() => { const tick = () => setStatus(openStatus(hours)); tick(); const t = setInterval(tick, 60_000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={`absolute inset-0 -z-10 transition duration-500 ${scrolled ? 'bg-lait/75 shadow-[0_1px_0_rgba(64,52,43,.1)] backdrop-blur-xl' : ''}`} />
      <div className="container-page flex h-[76px] items-center gap-6">
        <Logo />
        <nav aria-label="Navigation principale" className="ml-auto hidden lg:block">
          <ul className="flex gap-1">
            {NAV.map(([href, label]) => (
              <li key={href}><a href={href} className="rounded-full px-3.5 py-2 text-[0.93rem] transition hover:bg-creme">{label}</a></li>
            ))}
          </ul>
        </nav>
        {status && (
          <span className="hidden items-center gap-2 rounded-full border border-brun/15 bg-lait/60 px-3.5 py-2 text-[0.8rem] font-medium backdrop-blur 2xl:inline-flex" role="status">
            <span className={`h-2 w-2 rounded-full ${status.open ? 'animate-pulse bg-olive' : 'bg-brun-soft'}`} aria-hidden="true" />{status.label}
          </span>
        )}
        <a href={`tel:${shop.phoneIntl}`} className="btn-dark ml-auto hidden !min-h-[46px] !px-5 sm:inline-flex lg:ml-0" data-magnetic>
          <Phone className="h-[18px] w-[18px]" /> {shop.phone}
        </a>
        <button
          type="button"
          className="ml-auto grid h-12 w-12 place-items-center rounded-full border border-brun/15 sm:ml-0 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <Close /> : <span className="grid gap-1.5"><span className="block h-[1.5px] w-5 bg-brun" /><span className="block h-[1.5px] w-5 bg-brun" /></span>}
        </button>
      </div>
      <div
        id="menu-mobile"
        className={`fixed inset-x-0 bottom-0 top-[76px] z-40 flex flex-col bg-lait px-4 pb-8 pt-4 transition duration-300 sm:px-8 lg:hidden ${open ? 'visible opacity-100' : 'invisible -translate-y-2 opacity-0'}`}
      >
        <nav aria-label="Menu mobile">
          <ul>
            {NAV.map(([href, label]) => (
              <li key={href} className="border-b border-brun/10">
                <a href={href} onClick={() => setOpen(false)} className="block py-4 font-serif text-[2rem] leading-tight">{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto grid gap-3">
          <a href={`tel:${shop.phoneIntl}`} className="btn-dark w-full"><Phone /> Appeler la boutique</a>
          <a href={mapsUrl} target="_blank" rel="noopener" className="btn-line w-full"><Pin /> Itinéraire</a>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="overflow-hidden bg-brun pb-28 pt-0 text-lait/75 sm:pb-12" data-dark>
      <Ornament color="#F5F0E7" opacity={0.35} />
      <p className="container-page select-none pt-12 font-serif text-[22vw] font-medium italic leading-[0.8] tracking-[-0.04em] text-lait/90 lg:text-[15.5rem]" aria-hidden="true">Chez Vika</p>
      <div className="container-page grid gap-10 pt-14 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="grid content-start gap-5">
          <p className="max-w-[34ch] text-[0.95rem]">Un voyage gourmand au cœur de l’Europe de l’Est, place Lemercier.</p>
          <Matryoshkas className="mt-2 opacity-90 [&_button]:!w-[46px] [&_button:nth-child(2)]:!w-[36px] [&_button:nth-child(3)]:!w-[27px]" />
        </div>
        <div className="grid content-start gap-2 text-[0.95rem]">
          <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-lait">Nous trouver</p>
          <p>{shop.street}<br />{shop.zip} {shop.city}</p>
          <a href={`tel:${shop.phoneIntl}`} className="hover:text-lait">{shop.phone}</a>
          <a href={shop.facebook} target="_blank" rel="noopener" className="hover:text-lait">Facebook</a>
        </div>
        <nav aria-label="Pied de page" className="grid content-start gap-2 text-[0.95rem]">
          <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-lait">Informations</p>
          <a href="#/mentions-legales" className="hover:text-lait">Mentions légales</a>
          <a href="#/confidentialite" className="hover:text-lait">Politique de confidentialité</a>
          <a href="#/cookies" className="hover:text-lait">Gestion des cookies</a>
        </nav>
      </div>
      <div className="container-page mt-12 flex flex-wrap justify-between gap-3 border-t border-lait/10 pt-6 text-[0.8rem] text-lait/50">
        <p>© {new Date().getFullYear()} Chez Vika · Touques</p>
        <p>Site réalisé par KL STUDIO</p>
      </div>
    </footer>
  );
}

/* Barre d'action en bas d'écran sur mobile : appeler ou venir */
export function MobileBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 420);
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className={`fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 flex gap-2 rounded-full bg-lait/95 p-1.5 shadow-[0_14px_40px_rgba(64,52,43,.22)] backdrop-blur transition duration-500 sm:hidden ${show ? 'translate-y-0' : 'translate-y-[140%]'}`}>
      <a href={`tel:${shop.phoneIntl}`} className="btn-dark !min-h-[46px] flex-1 !px-3"><Phone className="h-[18px] w-[18px]" /> Appeler</a>
      <a href={mapsUrl} target="_blank" rel="noopener" className="btn-line !min-h-[46px] flex-1 !px-3"><Pin className="h-[18px] w-[18px]" /> Itinéraire</a>
    </div>
  );
}
