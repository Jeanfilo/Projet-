import { useRef } from 'react';
import { experience } from '../content';
import { Advice, Cup, Discover, Terrace } from '../components/Icons';
import { usePinProgress } from '../components/Fx';

const ICONS = [Discover, Advice, Cup, Terrace];

/* La photo de la terrasse s'ouvre : d'une arche au plein écran, puis les quatre promesses apparaissent dessus. */
export function Experience() {
  const pin = useRef<HTMLDivElement>(null);
  usePinProgress(pin);
  const img = experience.image;
  return (
    <section id="experience" aria-labelledby="exp-title" className="xp">
      <div className="container-page reveal pb-10 pt-24 sm:pb-14 sm:pt-32">
        <p className="eyebrow">L’expérience Chez Vika</p>
        <h2 id="exp-title" className="title max-w-3xl">{experience.title}, <em>un lieu où l’on prend le temps.</em></h2>
      </div>
      <div ref={pin} className="xp__pin">
        <div className="xp__stage" data-dark>
          <figure className="xp__media">
            <img src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" />
            <figcaption className="xp__tag">Terrasse couverte · place Lemercier</figcaption>
          </figure>
          <ul className="xp__items">
            {experience.items.map((it, i) => {
              const Icon = ICONS[i];
              return (
                <li key={it.title} className="xp__item" style={{ ['--i' as string]: i }}>
                  <Icon className="h-8 w-8 text-[#E8C27A]" />
                  <h3 className="mt-3 font-serif text-[1.65rem] font-medium leading-tight">{it.title}</h3>
                  <p className="mt-2 text-[0.93rem] leading-relaxed text-lait/80">{it.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
