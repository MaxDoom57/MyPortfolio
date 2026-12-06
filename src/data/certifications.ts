import type { ImageMetadata } from 'astro';
import oracleBadge from '../assets/certs/oracle-oci-ai-foundations.png';
import githubBadge from '../assets/certs/github-foundations.png';
import cyfrinBadge from '../assets/certs/cyfrin-blockchain-basics.png';

// Add new certificates, badges and courses here; the home page, /education,
// the Person schema and llms.txt all read from this list.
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

export const credentials: Credential[] = [
  {
    slug: 'oci-ai-foundations-associate',
    title: 'Oracle Cloud Infrastructure 2023 AI Certified Foundations Associate',
    issuer: 'Oracle',
    via: 'Oracle University',
    type: 'certification',
    date: '2024-07-15',
    credentialId: '312680678OCI23AIFCA',
    badge: oracleBadge,
    accent: 'magenta',
    skills: ['Artificial intelligence', 'Machine learning', 'Generative AI', 'Oracle Cloud Infrastructure'],
  },
  {
    slug: 'github-foundations',
    title: 'GitHub Foundations',
    issuer: 'GitHub',
    via: 'GitHub Certification Program',
    type: 'certification',
    date: '2025-01-14',
    badge: githubBadge,
    accent: 'purple',
    skills: ['Git', 'GitHub', 'Collaboration', 'Repositories & pull requests'],
  },
  {
    slug: 'intro-ux-design-georgia-tech',
    title: 'Introduction to User Experience Design',
    issuer: 'Georgia Institute of Technology',
    via: 'Coursera',
    type: 'course',
    date: '2024-05-16',
    credentialId: 'KAQ7FRTV9V3J',
    url: 'https://coursera.org/verify/KAQ7FRTV9V3J',
    icon: 'graduation',
    accent: 'cyan',
    skills: ['User experience design', 'User research', 'Prototyping', 'Usability evaluation'],
  },
  {
    slug: 'cyfrin-blockchain-basics',
    title: 'Blockchain Basics',
    issuer: 'Cyfrin Updraft',
    type: 'badge',
    badge: cyfrinBadge,
    accent: 'blue',
    skills: ['Blockchain fundamentals', 'Ethereum', 'Smart contracts', 'Wallets & transactions'],
  },
];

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
