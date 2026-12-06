import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';

// University study is edited in the admin panel (/admin) and stored in
// src/content/education/. Certificates and badges live in ./certifications.ts.
export type Study = {
  degree: string;
  short: string;
  school: string;
  schoolUrl: string;
  logo: ImageMetadata;
  faculty: string;
  dept: string;
  track: string;
  place: string;
  start: string; // ISO yyyy
  end: string;
  period: string;
  summary: string;
  highlights: { title: string; text: string; href?: string; cta?: string; external?: { href: string; cta: string } }[];
  tech?: string[];
};

export const education: Study[] = (await getCollection('education')).map((e) => e.data as Study);
