import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';

// Work and research roles are edited in the admin panel (/admin) and stored in
// src/content/experience/. University study lives in ./education.ts.
export type Role = {
  title: string;
  org: string;
  logo?: ImageMetadata;
  place: string;
  start: string; // ISO yyyy-mm
  end?: string;
  period: string;
  kind: 'work' | 'research';
  summary: string;
  points: string[];
  tech?: string[];
};

export const roles: Role[] = (await getCollection('experience'))
  .sort((a, b) => a.data.order - b.data.order)
  .map((e) => e.data as Role);
