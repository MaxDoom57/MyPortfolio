import type { ImageMetadata } from 'astro';

// Photography & travel gallery (About page).
// To add a real photo: put the file in src/assets/gallery/, import it here and set `image`.
//   import ella from '../assets/gallery/ella.jpg';  →  { place: 'Ella', ..., image: ella }
// `size` sets the tile shape in the grid: 'wide' (2 columns), 'tall' (2 rows), 'big' (2×2) or 'normal'.
export type Shot = {
  place: string;
  note: string;
  image?: ImageMetadata;
  size?: 'normal' | 'wide' | 'tall' | 'big';
};

export const gallery: Shot[] = [
  { place: 'Ella', note: 'Nine Arches Bridge, hill country', size: 'big' },
  { place: 'Sigiriya', note: 'Lion Rock at sunrise', size: 'tall' },
  { place: 'Galle', note: 'The old fort walls' },
  { place: 'Kandy', note: 'Home, by the lake' },
  { place: 'Nuwara Eliya', note: 'Tea estates in the mist', size: 'wide' },
  { place: 'Mirissa', note: 'South coast evenings' },
  { place: 'Knuckles Range', note: 'Above the clouds', size: 'tall' },
  { place: 'Trincomalee', note: 'East coast blues' },
  { place: 'Horton Plains', note: "World's End trail", size: 'wide' },
];
