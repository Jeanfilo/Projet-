import { useCallback, useEffect, useRef, useState } from 'react';
import { gallery } from '../content';
import { Chevron, Close } from '../components/Icons';

/* Galerie en colonnes + visionneuse plein écran (clavier, flèches, glisser au doigt). */
export function Gallery() {
  const [index, setIndex] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + gallery.length) % gallery.length)), []);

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
    <section id="galerie" aria-labelledby="gal-title" className="bg-creme py-20 sm:py-28">
      <div className="container-page">
        <div className="reveal mb-12 max-w-2xl">
          <p className="eyebrow">Galerie</p>
          <h2 id="gal-title" className="title">Un avant-goût <em>de la boutique.</em></h2>
        </div>
        <ul className="columns-2 gap-3 sm:gap-4 lg:columns-4 [&>li]:mb-3 sm:[&>li]:mb-4">
          {gallery.map((g, i) => (
            <li key={g.src} className="reveal break-inside-avoid">
              <button type="button" onClick={() => setIndex(i)} className="group block w-full overflow-hidden rounded-[20px] bg-brun/10" aria-label={`Agrandir : ${g.alt}`}>
                <img src={g.src} alt={g.alt} width={g.w} height={g.h} loading="lazy" className="card-img group-hover:scale-[1.04]" />
              </button>
            </li>
          ))}
        </ul>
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
