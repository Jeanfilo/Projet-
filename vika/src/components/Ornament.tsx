import { useId } from 'react';

/*
 * Bande de broderie biélorusse (рушнік), dessinée point par point comme un point de croix :
 * losange à crochets et croix centrale, répété sur toute la largeur.
 */
const MOTIF = [
  '......X......',
  '.....X.X.....',
  '....X.X.X....',
  '...X.XXX.X...',
  'XXX.XX.XX.XXX',
  '...X.XXX.X...',
  '....X.X.X....',
  '.....X.X.....',
  '......X......',
];
const S = 2; // taille d'un point

export function Ornament({ className = '', color = '#9C3D2E', opacity = 0.85 }: { className?: string; color?: string; opacity?: number }) {
  const id = useId().replace(/:/g, '');
  const w = MOTIF[0].length * S + S * 3;
  const h = MOTIF.length * S;
  return (
    <svg className={className} width="100%" height={h} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`orn${id}`} width={w} height={h} patternUnits="userSpaceOnUse">
          {MOTIF.flatMap((row, y) => [...row].map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x * S} y={y * S} width={S - 0.4} height={S - 0.4} fill={color} /> : null)))}
          <rect x={MOTIF[0].length * S + S} y={(MOTIF.length >> 1) * S} width={S - 0.4} height={S - 0.4} fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height={h} fill={`url(#orn${id})`} opacity={opacity} />
    </svg>
  );
}
