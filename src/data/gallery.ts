import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';

// Photography & travel gallery (About page). Edited in the admin panel (/admin),
// stored in src/content/gallery/. `order` sets the display order.
// `size` sets the tile shape in the grid: 'wide' (2 columns), 'tall' (2 rows), 'big' (2×2) or 'normal'.
export type Shot = {
  place: string;
  note: string;
  image?: ImageMetadata;
  size?: 'normal' | 'wide' | 'tall' | 'big';
};

export const gallery: Shot[] = (await getCollection('gallery'))
  .sort((a, b) => a.data.order - b.data.order)
  .map((e) => e.data as Shot);
