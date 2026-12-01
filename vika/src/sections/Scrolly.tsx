import { useEffect, useRef, useState } from 'react';
import { hero, specialties } from '../content';
import { TOTAL, bgAt, focusAt, panelAt, tFor, STAGES } from '../lib/timeline';
import { Arrow, Pin } from '../components/Icons';
import { Words } from '../components/Words';

const LABELS = ['Chez Vika', ...specialties.map((s) => s.short)];
const scrolly = () => document.documentElement.classList.contains('motion') && document.documentElement.classList.contains('webgl');

/*
 * Accueil + spécialités. Avec la 3D : scène épinglée, la poupée s'ouvre au défilement et chaque poupée révèle une spécialité.
 * Sans 3D (ou animations réduites) : la même page en mise en page classique.
 */
export function Scrolly() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const tRef = useRef(0);
  const [active, setActive] = useState(0);

  // défilement jusqu'à la poupée j
  const goTo = (j: number) => {
    const el = section.current;
    if (!el) return;
    if (!scrolly()) { document.getElementById(j ? 'specialites' : 'accueil')?.scrollIntoView({ behavior: 'smooth' }); return; }
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (tFor(j) / TOTAL) * (el.offsetHeight - innerHeight) + 2, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!scrolly()) return;
    const el = section.current!, st = stage.current!;
    const panels = [...st.querySelectorAll<HTMLElement>('[data-panel]')];
    let raf = 0, last = performance.now(), dispose: (() => void) | undefined, alive = true;
    const placeAnchor = () => { anchor.current!.style.top = `${(tFor(1) / TOTAL) * (el.offsetHeight - innerHeight)}px`; };
    placeAnchor();
    addEventListener('resize', placeAnchor);

    const loop = (now: number) => {
      const dt = Math.min(0.12, (now - last) / 1000);
      last = now;
      const r = el.getBoundingClientRect();
      const raw = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * TOTAL;
      tRef.current += (raw - tRef.current) * (1 - Math.exp(-dt * 7)); // défilement adouci
      if (Math.abs(raw - tRef.current) < 1e-4) tRef.current = raw;
      const t = tRef.current, f = focusAt(t);
      panels.forEach((p, j) => {
        const { opacity, y } = panelAt(t, j);
        p.style.opacity = opacity.toFixed(3);
        p.style.setProperty('--y', `${y.toFixed(1)}px`);
        p.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      });
      st.style.setProperty('--bg', bgAt(f));
      st.style.setProperty('--hint', String(Math.max(0, 1 - t * 4)));
      setActive((a) => (a === Math.round(f) ? a : Math.round(f)));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // la 3D est chargée à part : le texte s'affiche tout de suite
    import('../three/dolls')
      .then((m) => { if (alive) dispose = m.mountStory(canvas.current!, () => tRef.current); })
      .catch(() => document.documentElement.classList.remove('webgl'));

    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', placeAnchor); dispose?.(); };
  }, []);

  return (
    <section id="accueil" ref={section} className="story" aria-labelledby="hero-title">
      <span id="specialites" ref={anchor} className="story__anchor" aria-hidden="true" />
      <div ref={stage} className="story__stage">
        <canvas ref={canvas} className="story__canvas" data-cursor="Tourner" aria-label="Poupée russe en 3D : glissez pour la faire tourner, touchez pour la faire balancer" role="img" />

        {/* Accueil */}
        <div className="story__hero" data-panel>
          <div className="story__hero-text">
            <p className="eyebrow" lang="be">{hero.welcome} <span className="font-medium normal-case tracking-normal text-brun-soft" lang="fr">· Bienvenue</span></p>
            <h1 id="hero-title" className="font-serif text-[2.6rem] font-medium leading-[0.98] tracking-[-0.02em] sm:text-6xl xl:text-[5.2rem]">
              <Words text="Un voyage gourmand" /> <em className="italic text-olive-dark"><Words text="au cœur de l’Europe de l’Est" delay={3} /></em>
            </h1>
            <p className="story__lead lead mt-6">{hero.lead}</p>
            <div className="story__ctas mt-8 flex flex-wrap gap-3">
              <a href="#specialites" onClick={(e) => { e.preventDefault(); goTo(1); }} className="btn-dark flex-1 sm:flex-none" data-magnetic>Découvrir la boutique <Arrow /></a>
              <a href="#infos" className="btn-line flex-1 bg-lait/60 backdrop-blur sm:flex-none" data-magnetic><Pin className="h-[18px] w-[18px]" /> Nous trouver</a>
            </div>
          </div>
          <div className="story__hero-photos" aria-hidden="true">
            {hero.images.map((im) => <img key={im.src} src={im.src} alt="" width={im.w} height={im.h} loading="lazy" />)}
          </div>
          <p className="story__hint"><span className="story__hint-line" />Faites défiler : la poupée s’ouvre</p>
        </div>

        {/* Une spécialité par poupée */}
        <div className="story__cats">
          <div className="story__cats-head">
            <p className="eyebrow">Nos spécialités</p>
            <h2 className="title">Cinq rayons, <em>mille saveurs.</em></h2>
          </div>
          {specialties.map((s, i) => (
            <article key={s.title} className="story__cat" data-panel>
              <figure className="story__cat-photo">
                <img src={s.img.src} alt={s.img.alt} width={s.img.w} height={s.img.h} loading="lazy" />
              </figure>
              <div className="story__cat-text">
                <p className="story__num">{String(i + 1).padStart(2, '0')} <span>/ 0{STAGES}</span></p>
                <h3 className="font-serif text-[1.9rem] font-medium leading-[1.02] sm:text-[2.6rem] xl:text-[3.3rem]">{s.title}</h3>
                <p className="story__cat-desc mt-3 text-[0.98rem] leading-relaxed text-brun-soft sm:mt-4 sm:text-[1.05rem]">{s.text}</p>
              </div>
            </article>
          ))}
        </div>

        <nav className="story__nav" aria-label="Les poupées">
          {LABELS.map((l, j) => (
            <button key={l} type="button" onClick={() => goTo(j)} className={j === active ? 'is-active' : ''} aria-current={j === active || undefined}>
              <span className="story__nav-dot" />{l}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
