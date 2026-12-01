/*
 * Chronologie de la section « poupées gigognes », partagée entre la 3D et les textes.
 * t va de 0 à TOTAL : HOLD_START d'accueil, puis une unité par poupée ouverte (5), puis HOLD_END.
 */
export const DOLLS = 6; // la grande poupée « Chez Vika » + une par spécialité
export const STAGES = DOLLS - 1;
export const HOLD_START = 0.45;
export const HOLD_END = 0.6;
export const TOTAL = HOLD_START + STAGES + HOLD_END;
export const SHRINK = 0.8; // chaque poupée mesure 80 % de la précédente

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number, a: number, b: number) => {
  const x = clamp((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/** Ouverture de la poupée k (0 = fermée, 1 = grande ouverte). */
export const openAt = (t: number, k: number) => easeInOut(clamp(t - HOLD_START - k));
/** Poupée « au premier plan », en continu (0 à 5). */
export const focusAt = (t: number) => {
  const k = clamp(Math.floor(t - HOLD_START), 0, STAGES - 1);
  return Math.min(STAGES, k + openAt(t, k));
};
/** Visibilité du texte j (0 = accueil, 1..5 = spécialités). */
export const panelAt = (t: number, j: number) => {
  const shown = j === 0 ? 1 : smooth(openAt(t, j - 1), 0.5, 0.92);
  const gone = j < STAGES ? smooth(openAt(t, j), 0.06, 0.34) : 0;
  return { opacity: shown * (1 - gone), y: (1 - shown) * 36 - gone * 36 };
};
/** Valeur de t qui montre la poupée j bien en face (pour les liens de navigation). */
export const tFor = (j: number) => (j === 0 ? 0 : HOLD_START + j);

/* Teinte de fond douce associée à chaque poupée */
export const STAGE_BG = ['#F5F0E7', '#EEEDE3', '#F5EAE1', '#F1E9DF', '#EBEEE6', '#F4ECDC'];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const bgAt = (f: number) => {
  const i = Math.min(STAGE_BG.length - 2, Math.floor(f));
  const k = f - i;
  const [a, b] = [hex(STAGE_BG[i]), hex(STAGE_BG[i + 1])];
  return `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * k)).join(',')})`;
};
