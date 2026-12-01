type P = { className?: string };
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const Phone = ({ className = 'h-5 w-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" /></svg>
);
export const Pin = ({ className = 'h-5 w-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const Clock = ({ className = 'h-5 w-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const Arrow = ({ className = 'h-4 w-4' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Close = ({ className = 'h-5 w-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const Chevron = ({ className = 'h-6 w-6', dir = 'right' }: P & { dir?: 'left' | 'right' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d={dir === 'right' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} /></svg>
);
/* Pictos de l'expérience : loupe, bulle, tasse, auvent */
export const Discover = ({ className = 'h-9 w-9' }: P) => (
  <svg viewBox="0 0 32 32" className={className} {...base}><circle cx="14" cy="14" r="8" /><path d="m20 20 7 7M14 10v8M10 14h8" /></svg>
);
export const Advice = ({ className = 'h-9 w-9' }: P) => (
  <svg viewBox="0 0 32 32" className={className} {...base}><path d="M6 7h20v13H14l-6 5v-5H6z" /><path d="M11 12h10M11 16h6" /></svg>
);
export const Cup = ({ className = 'h-9 w-9' }: P) => (
  <svg viewBox="0 0 32 32" className={className} {...base}><path d="M6 12h17v6a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7z" /><path d="M23 14h2a3 3 0 0 1 0 6h-2M11 4c-1 2 1 3 0 5M16 4c-1 2 1 3 0 5" /></svg>
);
export const Terrace = ({ className = 'h-9 w-9' }: P) => (
  <svg viewBox="0 0 32 32" className={className} {...base}><path d="M4 10 16 4l12 6z" /><path d="M4 10q3 3 6 0 3 3 6 0 3 3 6 0 3 3 6 0" /><path d="M10 28v-9h12v9M16 19v9" /></svg>
);
