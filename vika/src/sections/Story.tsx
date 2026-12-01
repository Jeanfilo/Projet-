import { useRef } from 'react';
import { story } from '../content';
import { Matryoshkas } from '../components/Matryoshka';
import { Ornament } from '../components/Ornament';
import { usePinProgress } from '../components/Fx';

/* L'esprit Chez Vika : grande phrase d'accroche, photo en arche avec léger effet de profondeur au défilement. */
export function Story() {
  const sec = useRef<HTMLElement>(null);
  usePinProgress(sec);
  const img = story.image;
  return (
    <section id="esprit" ref={sec} aria-labelledby="esprit-title" className="esprit py-24 sm:py-36">
      <div className="container-page">
        <div className="stitch reveal mb-14 sm:mb-20"><Ornament /></div>
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
          <figure className="reveal relative mx-auto w-full max-w-[460px]">
            <div className="overflow-hidden rounded-t-[999px] rounded-b-[28px]">
              <img src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" className="esprit__img aspect-[4/5] w-full object-cover" />
            </div>
            <div className="absolute -bottom-8 right-3 rounded-[24px] bg-lait p-3 shadow-[0_18px_50px_rgba(64,52,43,.14)] sm:-right-10 sm:p-4">
              <Matryoshkas className="[&_button:nth-child(1)]:!w-[84px] [&_button:nth-child(2)]:!w-[64px] [&_button:nth-child(3)]:!w-[48px] sm:[&_button:nth-child(1)]:!w-[112px] sm:[&_button:nth-child(2)]:!w-[86px] sm:[&_button:nth-child(3)]:!w-[64px]" />
            </div>
          </figure>
          <div className="reveal">
            <p className="eyebrow">L’esprit Chez Vika</p>
            <h2 id="esprit-title" className="title">{story.title}</h2>
            {story.paragraphs.map((p) => <p key={p} className="lead mt-5">{p}</p>)}
            <ul className="mt-9 grid gap-3 text-[0.98rem] sm:grid-cols-2">
              {['Produits traditionnels', 'Spécialités importées', 'Sucré et salé', 'Dégustation sur place'].map((t) => (
                <li key={t} className="flex items-center gap-3"><span className="h-2 w-2 rotate-45 bg-brique" aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
