import { useEffect, useState } from 'react';
import { Footer, Header, MobileBar } from './components/Layout';
import { Scrolly } from './sections/Scrolly';
import { Story } from './sections/Story';
import { Cursor, Marquee, useMagnetic } from './components/Fx';
import { Experience } from './sections/Experience';
import { Gallery } from './sections/Gallery';
import { Info } from './sections/Info';
import { Contact } from './sections/Contact';
import { Legal, isLegal, type LegalPage } from './sections/Legal';

/* Pages légales en « #/page » : fonctionne en ligne comme en fichier ouvert par double-clic. */
const route = (h: string): LegalPage | null => {
  const p = h.replace(/^#\//, '');
  return h.startsWith('#/') && isLegal(p) ? p : null;
};

export function App({ initialHash = '' }: { initialHash?: string }) {
  const [page, setPage] = useState<LegalPage | null>(route(initialHash));
  useMagnetic();

  useEffect(() => {
    const onHash = () => {
      const p = route(location.hash);
      setPage(p);
      if (p) scrollTo(0, 0);
      else if (location.hash) requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
    };
    onHash();
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // apparitions au défilement, relancées à chaque changement de page
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el, i) => { (el as HTMLElement).style.transitionDelay = `${(i % 3) * 80}ms`; io.observe(el); });
    return () => io.disconnect();
  }, [page]);

  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brun focus:px-4 focus:py-2 focus:text-lait">Aller au contenu</a>
      <Header />
      {page ? <Legal page={page} /> : (
        <main id="contenu">
          <Scrolly />
          <Marquee />
          <Story />
          <Experience />
          <Gallery />
          <Info />
          <Contact />
        </main>
      )}
      <Footer />
      <MobileBar />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
