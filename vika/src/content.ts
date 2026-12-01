/*
 * Chez Vika — tout le contenu modifiable du site est ici.
 * Infos vérifiées : nom, adresse, téléphone, catégories, terrasse (site chezvika.fr et page Facebook).
 * À FAIRE VALIDER par la commerçante avant mise en ligne : les horaires, le texte « L'esprit Chez Vika »,
 * et les photos (photos libres de droits Pexels, à remplacer par les vraies photos de la boutique).
 */
import heroSamovar from './assets/img/hero-samovar.webp';
import heroCornichons from './assets/img/hero-cornichons.webp';
import heroPain from './assets/img/hero-pain.webp';
import specSalee from './assets/img/spec-salee.webp';
import specSucree from './assets/img/spec-sucree.webp';
import specFromages from './assets/img/spec-fromages.webp';
import specConserves from './assets/img/spec-conserves.webp';
import specBoissons from './assets/img/spec-boissons.webp';
import histoire from './assets/img/histoire-matriochka.webp';
import terrasse from './assets/img/terrasse.webp';
import g1 from './assets/img/galerie-1.webp';
import g2 from './assets/img/galerie-2.webp';
import g3 from './assets/img/galerie-3.webp';
import g4 from './assets/img/galerie-4.webp';
import g5 from './assets/img/galerie-5.webp';
import g6 from './assets/img/galerie-6.webp';
import g7 from './assets/img/galerie-7.webp';
import g8 from './assets/img/galerie-8.webp';

export type Img = { src: string; alt: string; w: number; h: number };

export const shop = {
  name: 'Chez Vika',
  tagline: 'Épicerie fine slave',
  street: '16 place Lemercier',
  zip: '14800',
  city: 'Touques',
  region: 'Normandie',
  phone: '06 28 50 20 28',
  phoneIntl: '+33628502028',
  facebook: 'https://www.facebook.com/chezvika/',
  mapsQuery: '16 place Lemercier, 14800 Touques',
};
export const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(shop.mapsQuery)}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(shop.mapsQuery)}&output=embed`;

export const hero = {
  welcome: 'Сардэчна запрашаем', // « Bienvenue » en biélorusse
  title: 'Un voyage gourmand au cœur de l’Europe de l’Est',
  lead: 'Au cœur de Touques, Chez Vika réunit les saveurs slaves : conserves, charcuteries, fromages, épices, douceurs et boissons venues de l’Est, à emporter ou à déguster sur la terrasse.',
  images: [
    { src: heroSamovar, alt: 'Samovar en laiton fumant, symbole du thé à la russe', w: 1000, h: 1500 },
    { src: heroCornichons, alt: 'Bocaux de cornichons à l’aneth et aux herbes', w: 1000, h: 779 },
    { src: heroPain, alt: 'Pain de seigle noir tranché sur une planche en bois', w: 1000, h: 667 },
  ] satisfies Img[],
};

/* Texte à valider : il présente l'esprit du lieu sans raconter l'histoire personnelle de la commerçante. */
export const story = {
  title: 'Les saveurs de l’Est, à deux pas de Deauville',
  paragraphs: [
    'Chez Vika est une épicerie fine dédiée aux produits slaves et d’Europe de l’Est. On y vient pour retrouver un goût familier, ou pour découvrir des spécialités que l’on ne trouve nulle part ailleurs dans la région.',
    'Produits traditionnels, spécialités importées, sucré comme salé : chaque rayon invite au voyage, des fameux cornichons Malossol aux sprats, en passant par les charcuteries, les fromages et les épices.',
  ],
  image: { src: histoire, alt: 'Poupée russe peinte à la main posée près de livres en cyrillique', w: 1000, h: 1500 } satisfies Img,
};

export const specialties: { title: string; short: string; text: string; img: Img }[] = [
  { title: 'Épicerie salée', short: 'Salé', text: 'Épices, plats traditionnels et incontournables du quotidien venus de l’Est.', img: { src: specSalee, alt: 'Assiette de pelmeni, raviolis russes, parsemés d’aneth', w: 820, h: 547 } },
  { title: 'Spécialités sucrées', short: 'Sucré', text: 'Douceurs, gâteaux et confiseries pour les amateurs de saveurs d’ailleurs.', img: { src: specSucree, alt: 'Part de gâteau à étages au miel', w: 820, h: 1230 } },
  { title: 'Fromages et charcuteries', short: 'Fromages', text: 'Charcuteries, fromages et tartinables d’Europe de l’Est.', img: { src: specFromages, alt: 'Saucisson sec tranché sur une planche en bois', w: 820, h: 547 } },
  { title: 'Conserves et produits traditionnels', short: 'Conserves', text: 'Les fameux cornichons Malossol, les sprats et bien d’autres conserves.', img: { src: specConserves, alt: 'Boîte de sprats ouverte garnie de ciboulette', w: 820, h: 820 } },
  { title: 'Thés, cafés et boissons', short: 'Boissons', text: 'Thés, cafés, limonades et bières, à emporter ou à savourer sur place.', img: { src: specBoissons, alt: 'Thé versé dans un verre depuis une théière en cuivre', w: 820, h: 1230 } },
];

export const experience = {
  title: 'Bien plus qu’une épicerie',
  items: [
    { title: 'La découverte', text: 'Des saveurs nouvelles à chaque visite, des classiques de l’Est aux spécialités plus rares.' },
    { title: 'Les conseils', text: 'Une recette, une envie, un cadeau : on vous guide pour trouver le bon produit.' },
    { title: 'La dégustation', text: 'Un thé, un café, une limonade ou une bière, à savourer sur place.' },
    { title: 'La terrasse', text: 'Une terrasse couverte et conviviale, pour prendre le temps au cœur de Touques.' },
  ],
  image: { src: terrasse, alt: 'Tables de terrasse baignées de soleil devant une façade', w: 1100, h: 1649 } satisfies Img,
};

/* Galerie : remplacer ces photos par celles de la boutique (même format conseillé : 3:2 ou 2:3). */
export const gallery: Img[] = [
  { src: g1, alt: 'Poupées russes alignées derrière une vitrine', w: 1100, h: 715 },
  { src: g5, alt: 'Table de terrasse avec un café, à l’ombre des arbres', w: 1100, h: 1650 },
  { src: g2, alt: 'Gâteau au miel et café préparé dans une cezve', w: 1100, h: 733 },
  { src: g3, alt: 'Fromages et charcuterie séchée sur une planche', w: 1100, h: 709 },
  { src: g8, alt: 'Théière en porcelaine sur un petit samovar, en clair-obscur', w: 1100, h: 1650 },
  { src: g4, alt: 'Pain de seigle tranché dans une corbeille', w: 1100, h: 733 },
  { src: g6, alt: 'Deux bocaux de cornichons sur un plateau', w: 1100, h: 733 },
  { src: g7, alt: 'Saucisses fumées tranchées sur une planche', w: 1100, h: 1648 },
];

/* Horaires indicatifs (site de la boutique), à confirmer. Créneaux au format "HH:MM-HH:MM". 0 = dimanche. */
export const hours: { day: string; slots: string[] }[] = [
  { day: 'Lundi', slots: ['16:00-20:00'] },
  { day: 'Mardi', slots: ['10:00-13:00', '16:00-20:00'] },
  { day: 'Mercredi', slots: ['10:00-13:00', '16:00-20:00'] },
  { day: 'Jeudi', slots: ['10:00-13:00', '16:00-20:00'] },
  { day: 'Vendredi', slots: ['10:00-13:00', '16:00-20:30'] },
  { day: 'Samedi', slots: ['10:00-13:00', '16:00-20:30'] },
  { day: 'Dimanche', slots: [] },
];
export const hoursNote = 'Horaires susceptibles d’évoluer : en cas de doute, un petit appel suffit.';

/*
 * Formulaire de contact : 'netlify' = Netlify Forms (aucun réglage côté code),
 * une adresse https://… = autre service (Formspree, Web3Forms…), '' = démonstration (aucun envoi).
 * En local ou en fichier ouvert par double-clic, le formulaire reste en démonstration.
 */
export const formEndpoint: 'netlify' | string = 'netlify';

/* Mentions légales : champs à compléter avec la commerçante (ne rien inventer). */
export const legal = {
  company: '[Raison sociale à compléter]',
  form: '[Forme juridique et capital à compléter]',
  siret: '[SIRET à compléter]',
  rcs: '[RCS à compléter]',
  vat: '[N° de TVA intracommunautaire à compléter]',
  director: '[Nom du directeur de la publication à compléter]',
  email: '[E-mail de contact à compléter]',
  host: 'Netlify, Inc., 512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis [hébergeur à confirmer]',
  designer: 'KL STUDIO',
};
