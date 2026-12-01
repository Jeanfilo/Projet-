// Un template par niche : ton du script, style des images, personnage récurrent, couleur des sous-titres, rythme.
// Couleurs au format ASS : &HBBGGRR& (bleu, vert, rouge à l'envers).
export type Template = {
  label: string;
  brief: string;          // consignes de ton et de contenu pour Claude
  style: string;          // style visuel commun à toutes les images (anglais)
  personnage: string;     // personnage récurrent, le même d'une vidéo à l'autre (anglais, pour l'image)
  nomPersonnage: string;  // son nom, pour le script
  surlignage: string;     // couleur du mot prononcé dans les sous-titres
  zoom: number;           // vitesse du zoom lent par image
};

export const NICHES = {
  fruits: {
    label: "🍓 Fruits IA qui parlent",
    brief: "Fraisy, une fraise malicieuse, présente chaque vidéo un fruit différent : elle parle à la première personne, avec humour, et révèle un fait surprenant et vrai.",
    style: "cute 3D Pixar-style render, vibrant saturated colors, soft studio lighting, shallow depth of field",
    personnage: "Fraisy, an anthropomorphic strawberry with big expressive green eyes, tiny leaf hat, cheeky smile, small cartoon arms",
    nomPersonnage: "Fraisy",
    surlignage: "&H0050E6FF&",
    zoom: 0.0009,
  },
  faits: {
    label: "🤯 Faits insolites",
    brief: "Professeur Hibou dévoile un fait insolite et vérifiable, raconté comme un mystère avec une révélation à la fin.",
    style: "cinematic photorealistic shot, dramatic lighting, high detail, moody color grading",
    personnage: "Professor Owl, a wise great horned owl wearing round brass glasses and a small tweed bow tie",
    nomPersonnage: "Professeur Hibou",
    surlignage: "&H0000D7FF&",
    zoom: 0.0007,
  },
  histoire: {
    label: "🏛️ Histoire",
    brief: "Clio, une conteuse passionnée, raconte une anecdote historique méconnue et vraie comme une histoire captivante.",
    style: "historical oil painting style, dramatic chiaroscuro lighting, rich detail, warm palette",
    personnage: "Clio, a young woman storyteller with dark curly hair, a simple ochre linen tunic and a leather satchel of scrolls",
    nomPersonnage: "Clio",
    surlignage: "&H004FC4FF&",
    zoom: 0.0006,
  },
} satisfies Record<string, Template>;

export type NicheId = keyof typeof NICHES;
