import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';

// Certificates, badges and courses are edited in the admin panel (/admin) and
// stored in src/content/credentials/. The home page, /education, the Person
// schema and llms.txt all read from this list.
// type: 'certification' (proctored exam) · 'badge' · 'course'
export type Credential = {
  slug: string;
  title: string;
  issuer: string;
  via?: string;
  type: 'certification' | 'badge' | 'course';
  date?: string; // ISO yyyy-mm-dd; leave out when unknown (undated items sort last)
  credentialId?: string;
  url?: string; // public verification link
  badge?: ImageMetadata;
  icon?: string; // used when there is no badge image
  accent: 'purple' | 'magenta' | 'cyan' | 'blue';
  skills: string[];
};

export const credentials: Credential[] = (await getCollection('credentials')).map((e) => e.data as Credential);

export const typeLabel: Record<Credential['type'], string> = {
  certification: 'Certification',
  badge: 'Badge',
  course: 'Course certificate',
};

export const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '';

// " (July 2024)", or nothing when undated, for one-line listings.
export const dateSuffix = (iso?: string) => (iso ? ` (${formatDate(iso)})` : '');

export const sortedCredentials = [...credentials].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
