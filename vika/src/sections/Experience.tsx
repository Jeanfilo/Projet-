import { experience } from '../content';
import { Advice, Cup, Discover, Terrace } from '../components/Icons';

const ICONS = [Discover, Advice, Cup, Terrace];

export function Experience() {
  const img = experience.image;
  return (
    <section id="experience" aria-labelledby="exp-title" className="py-20 sm:py-28">
      <div className="container-page grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
        <div className="reveal">
          <p className="eyebrow">L’expérience Chez Vika</p>
          <h2 id="exp-title" className="title">{experience.title}, <em>un lieu où l’on prend le temps.</em></h2>
          <ul className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2">
            {experience.items.map((it, i) => {
              const Icon = ICONS[i];
              return (
                <li key={it.title} className="grid content-start gap-3 border-t border-brun/15 pt-6">
                  <Icon className="h-9 w-9 text-olive-dark" />
                  <h3 className="font-serif text-[1.6rem] font-medium leading-tight">{it.title}</h3>
                  <p className="text-[0.97rem] leading-relaxed text-brun-soft">{it.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
        <figure className="reveal relative">
          <img src={img.src} alt={img.alt} width={img.w} height={img.h} loading="lazy" className="aspect-[4/5] w-full rounded-[28px] object-cover lg:aspect-[3/4]" />
          <figcaption className="absolute left-5 top-5 rounded-full bg-lait/90 px-4 py-2 text-[0.85rem] font-medium backdrop-blur">Terrasse couverte</figcaption>
        </figure>
      </div>
    </section>
  );
}
