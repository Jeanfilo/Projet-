import { useEffect, useRef, type RefObject } from 'react';

/* Curseur maison (souris uniquement) : point + anneau qui suit avec douceur, libellé selon la zone survolée (data-cursor). */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    if (!matchMedia('(pointer: fine)').matches || !root.classList.contains('motion')) return;
    root.classList.add('has-cursor');
    const el = ref.current!, label = el.querySelector('em')!;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      el.classList.add('is-on');
      const t = (e.target as Element).closest<HTMLElement>('[data-cursor]');
      el.classList.toggle('is-label', !!t);
      if (t) label.textContent = t.dataset.cursor!;
      el.classList.toggle('is-hover', !t && !!(e.target as Element).closest('a, button, input, textarea, label'));
      el.classList.toggle('is-dark', !!(e.target as Element).closest('[data-dark]'));
    };
    const down = () => el.classList.add('is-down');
    const up = () => el.classList.remove('is-down');
    const leave = () => el.classList.remove('is-on');
    const loop = () => {
      rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
      el.style.setProperty('--x', `${x}px`); el.style.setProperty('--y', `${y}px`);
      el.style.setProperty('--rx', `${rx}px`); el.style.setProperty('--ry', `${ry}px`);
      raf = requestAnimationFrame(loop);
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    document.addEventListener('mouseleave', leave);
    loop();
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('has-cursor');
      removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('pointerup', up);
      document.removeEventListener('mouseleave', leave);
    };
  }, []);
  return <div ref={ref} className="cursor" aria-hidden="true"><span className="cursor__dot" /><span className="cursor__ring"><em /></span></div>;
}

/* Boutons aimantés : attirés légèrement par la souris (attribut data-magnetic). */
export function useMagnetic() {
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || !document.documentElement.classList.contains('motion')) return;
    let cur: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-magnetic]');
      if (cur && cur !== el) { cur.style.transform = ''; cur = null; }
      if (!el) return;
      cur = el;
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
}

/* Progression (0 → 1) d'un élément épinglé : utile pour les sections « scroll ». Écrit --p sur l'élément ciblé. */
export function usePinProgress(ref: RefObject<HTMLElement>, onProgress?: (p: number) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains('motion')) return;
    let raf = 0;
    const tick = () => {
      const r = el.getBoundingClientRect();
      const span = r.height - innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      el.style.setProperty('--p', p.toFixed(4));
      onProgress?.(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ref, onProgress]);
}

/* Bandeau défilant (grand texte en serif), mots slaves et français. */
const WORDS: [string, string?][] = [['Сардэчна запрашаем', 'be'], ['Épicerie fine'], ['Чай', 'be'], ['Conserves'], ['Мёд', 'be'], ['Douceurs'], ['Хлеб', 'be'], ['Terrasse']];
export function Marquee() {
  const run = [...WORDS, ...WORDS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {run.map(([w, lang], i) => <span key={i} lang={lang} className={lang ? 'italic' : ''}>{w}</span>)}
      </div>
    </div>
  );
}
