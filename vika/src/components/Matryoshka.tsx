import { useState } from 'react';

type Palette = { scarf: string; body: string; apron: string; flower: string; leaf: string };

/* Une matriochka stylisée, aux couleurs de la maison. */
function Doll({ p, size, label }: { p: Palette; size: number; label: string }) {
  const [wobble, setWobble] = useState(false);
  return (
    <button
      type="button"
      className={`doll shrink-0 ${wobble ? 'is-wobbling' : ''}`}
      style={{ width: size }}
      aria-label={label}
      onClick={() => setWobble(true)}
      onAnimationEnd={() => setWobble(false)}
    >
      <svg viewBox="0 0 100 160" aria-hidden="true">
        <ellipse cx="50" cy="157" rx="34" ry="3" fill="#40342B" opacity=".12" />
        {/* silhouette : tête et corps */}
        <path d="M50 10C69 10 79 25 79 42c0 9-3 15-6 19 14 15 18 38 16 60-2 21-17 35-39 35S13 142 11 121c-2-22 2-45 16-60-3-4-6-10-6-19 0-17 10-32 29-32Z" fill={p.body} />
        {/* foulard */}
        <path d="M50 10C69 10 79 25 79 42c0 7-2 12-4 16-7 5-15 7-25 7s-18-2-25-7c-2-4-4-9-4-16 0-17 10-32 29-32Z" fill={p.scarf} />
        {/* visage */}
        <ellipse cx="50" cy="42" rx="15.5" ry="16.5" fill="#F7EBDD" />
        <path d="M35.5 36c3-9 9-13 14.5-13s11.5 4 14.5 13c-4-3-9-5-14.5-5s-10.5 2-14.5 5Z" fill="#6b4a33" />
        <circle cx="44" cy="43" r="1.6" fill="#40342B" />
        <circle cx="56" cy="43" r="1.6" fill="#40342B" />
        <circle cx="40.5" cy="50" r="3.2" fill="#C9704F" opacity=".45" />
        <circle cx="59.5" cy="50" r="3.2" fill="#C9704F" opacity=".45" />
        <path d="M47 52.5q3 2.2 6 0" stroke="#9C3D2E" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        {/* tablier fleuri */}
        <ellipse cx="50" cy="112" rx="25" ry="31" fill={p.apron} />
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="50" cy="101" rx="5" ry="8.5" fill={p.flower} transform={`rotate(${a} 50 110)`} />
        ))}
        <circle cx="50" cy="110" r="4.2" fill="#E8C27A" />
        <path d="M38 128c4-6 8-8 12-8s8 2 12 8" stroke={p.leaf} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M12 125c10 7 24 10 38 10s28-3 38-10" stroke={p.scarf} strokeWidth="2.4" fill="none" opacity=".55" />
      </svg>
    </button>
  );
}

const SET: [Palette, number, string][] = [
  [{ scarf: '#9C3D2E', body: '#9C3D2E', apron: '#F5F0E7', flower: '#9C3D2E', leaf: '#73765B' }, 112, 'Grande matriochka'],
  [{ scarf: '#73765B', body: '#73765B', apron: '#F5F0E7', flower: '#9C3D2E', leaf: '#5c5f47' }, 86, 'Matriochka moyenne'],
  [{ scarf: '#40342B', body: '#40342B', apron: '#F5F0E7', flower: '#73765B', leaf: '#9C3D2E' }, 64, 'Petite matriochka'],
];

/* Trio de poupées gigognes : elles se balancent quand on les touche. */
export function Matryoshkas({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-end gap-3 ${className}`} role="group" aria-label="Matriochkas décoratives, touchez-les">
      {SET.map(([p, s, l]) => <Doll key={l} p={p} size={s} label={l} />)}
    </div>
  );
}
