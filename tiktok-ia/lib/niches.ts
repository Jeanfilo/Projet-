// Chaque niche = un nom affiché + des consignes pour le script et le style des images.
export const NICHES = {
  fruits: {
    label: "🍓 Fruits IA qui parlent",
    brief: "Un fruit personnifié parle à la première personne, avec humour, et raconte un fait surprenant sur lui-même.",
    style: "cute 3D Pixar-style anthropomorphic fruit character with big expressive eyes and a mouth, vibrant colors, studio lighting",
  },
  faits: {
    label: "🤯 Faits insolites",
    brief: "Un fait insolite et vérifiable, raconté comme un mystère avec une révélation à la fin.",
    style: "cinematic photorealistic shot, dramatic lighting, high detail",
  },
  histoire: {
    label: "🏛️ Histoire",
    brief: "Une anecdote historique méconnue et vraie, racontée comme une histoire captivante.",
    style: "historical oil painting style, dramatic chiaroscuro lighting, rich detail",
  },
} as const;

export type NicheId = keyof typeof NICHES;
