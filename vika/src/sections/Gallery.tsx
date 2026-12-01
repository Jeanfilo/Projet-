import { useCallback, useEffect, useRef, useState } from 'react';
import { gallery } from '../content';
import { Chevron, Close } from '../components/Icons';

/*
 * Galerie : sur grand écran, le défilement vertical fait glisser les photos à l'horizontale (section épinglée).
 * Sur téléphone : défilement horizontal au doigt. Visionneuse plein écran au clic (flèches, clavier, glisser).
 */
export function Gallery() {
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + gallery.length) % gallery.length)), []);

  useEffect(() => {
    const el = pin.current!, tr = track.current!;
    const wide = matchMedia('(min-width: 1024px)');
    if (!document.documentElement.classList.contains('motion')) return;
    let raf = 0, x = 0, dist = 0;
    const size = () => {
      dist = wide.matches ? Math.max(0, tr.scrollWidth - innerWidth) : 0;
      el.style.height = wide.matches ? `${innerHeight + dist}px` : '';
      if (!wide.matches) tr.style.transform = '';
    };
    const tick = () => {
      if (dist) {
        const r = el.getBoundingClientRect();
        const target = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * dist;
        x += (target - x) * 0.12;
        tr.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    size();
    addEventListener('resize', size);
    wide.addEventListener('change', size);
    // les photos chargées changent la largeur de la bande
    tr.querySelectorAll('img').forEach((im) => im.addEventListener('load', size));
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); wide.removeEventListener('change', size); };
  }, []);

  useEffect(() => {
    const el = dlg.current;
    if (!el) return;
    if (index !== null && !el.open) el.showModal();
    if (index === null && el.open) el.close();
  }, [index]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (index !== null && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) go(e.key === 'ArrowRight' ? 1 : -1); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [index, go]);

  const cur = index === null ? null : gallery[index];
  return (
    <section id="galerie" aria-labelledby="gal-title" className="gal">
      <div ref={pin} className="gal__pin">
        <div className="gal__stage">
          <ul ref={track} className="gal__track" data-cursor="Glisser">
            <li className="gal__intro">
              <p className="eyebrow">Galerie</p>
              <h2 id="gal-title" className="title">Un avant-goût <em>de la boutique.</em></h2>
              <p className="lead mt-5">Des rayons, des saveurs et une terrasse : quelques images pour vous mettre en appétit.</p>
            </li>
            {gallery.map((g, i) => (
              <li key={g.src} className="gal__item" style={{ ['--ar' as string]: `${g.w} / ${g.h}` }}>
                <button type="button" onClick={() => setIndex(i)} className="group block h-full w-full overflow-hidden rounded-[22px] bg-brun/10" aria-label={`Agrandir : ${g.alt}`} data-cursor="Voir">
                  <img src={g.src} alt={g.alt} width={g.w} height={g.h} loading="lazy" className="card-img group-hover:scale-[1.04]" draggable={false} />
                </button>
                <p className="mt-3 text-[0.8rem] text-brun-soft"><span className="mr-2 font-semibold text-brique">{String(i + 1).padStart(2, '0')}</span>{g.alt}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <dialog
        ref={dlg}
        aria-label="Photo agrandie"
        onClose={() => setIndex(null)}
        onClick={(e) => { if (e.target === dlg.current) setIndex(null); }}
        className="m-auto max-h-[100svh] max-w-[100vw] bg-transparent p-0 backdrop:bg-[#1f1813]/90"
      >
        {cur && (
          <div
            className="relative flex max-h-[92svh] w-[min(1100px,94vw)] items-center justify-center"
            onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); touch.current = null; }}
          >
            <img src={cur.src} alt={cur.alt} className="max-h-[88svh] w-auto rounded-[16px] object-contain" />
            <button type="button" onClick={() => setIndex(null)} className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-lait text-brun" aria-label="Fermer"><Close /></button>
            <button type="button" onClick={() => go(-1)} className="absolute left-2 grid h-11 w-11 place-items-center rounded-full bg-lait/90 text-brun" aria-label="Photo précédente"><Chevron dir="left" /></button>
            <button type="button" onClick={() => go(1)} className="absolute right-2 grid h-11 w-11 place-items-center rounded-full bg-lait/90 text-brun" aria-label="Photo suivante"><Chevron /></button>
            <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-lait/90 px-3 py-1 text-[0.8rem]">{(index ?? 0) + 1} / {gallery.length}</p>
          </div>
        )}
      </dialog>
    </section>
  );
}
