import { hero } from '../content';
import { Ornament } from '../components/Ornament';
import { Arrow, Pin } from '../components/Icons';

export function Hero() {
  const [main, a, b] = hero.images;
  return (
    <section id="accueil" aria-labelledby="hero-title" className="relative overflow-hidden bg-creme">
      <div className="container-page grid items-center gap-6 pb-16 pt-8 sm:pt-14 lg:min-h-[calc(100svh-76px-40px)] lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:pb-20">
        <div className="rise contents lg:block">
          <p className="eyebrow order-1" lang="be">{hero.welcome} <span className="font-medium normal-case tracking-normal text-brun-soft" lang="fr">· Bienvenue</span></p>
          <h1 id="hero-title" className="order-2 font-serif text-[2.75rem] font-medium leading-[1.02] tracking-[-0.015em] sm:text-6xl lg:text-[4.6rem]">
            Un voyage gourmand <em className="italic text-olive-dark">au cœur de l’Europe de l’Est</em>
          </h1>
          <p className="lead order-4 lg:mt-6">{hero.lead}</p>
          <div className="order-5 flex flex-wrap gap-3 lg:mt-8">
            <a href="#specialites" className="btn-dark flex-1 sm:flex-none">Découvrir la boutique <Arrow /></a>
            <a href="#infos" className="btn-line flex-1 sm:flex-none"><Pin className="h-[18px] w-[18px]" /> Nous trouver</a>
          </div>
        </div>

        {/* Composition de trois photos : grande arche + deux vignettes décalées */}
        <div className="rise relative order-3 mx-auto mb-4 w-full max-w-[560px] [animation-delay:.15s] lg:mb-0">
          <div className="grid grid-cols-[1.15fr_1fr] gap-3 sm:gap-4">
            <figure className="row-span-2 overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-brun/10">
              <img src={main.src} alt={main.alt} width={main.w} height={main.h} {...{ fetchpriority: 'high' }} className="aspect-[2/3] h-full w-full object-cover" />
            </figure>
            <figure className="mt-10 overflow-hidden rounded-[24px] bg-brun/10">
              <img src={a.src} alt={a.alt} width={a.w} height={a.h} className="aspect-[4/5] h-full w-full object-cover" />
            </figure>
            <figure className="overflow-hidden rounded-[24px] bg-brun/10">
              <img src={b.src} alt={b.alt} width={b.w} height={b.h} className="aspect-square h-full w-full object-cover" />
            </figure>
          </div>
          <p className="absolute -bottom-4 left-6 rounded-full bg-lait px-4 py-2 font-serif text-lg italic shadow-[0_10px_30px_rgba(64,52,43,.12)] sm:left-10">Place Lemercier, Touques</p>
        </div>
      </div>
      <Ornament />
    </section>
  );
}
