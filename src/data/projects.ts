import { getCollection } from 'astro:content';

// Projects are edited in the admin panel (/admin) and stored as one YAML file
// per project in src/content/projects/. This module keeps the same exports the
// pages already use.

export type Layer = { name: string; nodes: string[]; link?: string };

export type CaseStudy = {
  context: string;
  challenge: string;
  architecture: Layer[];
  decisions: { title: string; body: string }[];
  build: string[];
  outcome: string[];
  facts: { label: string; value: string }[];
};

export type Category = 'API & Backend' | 'AI' | 'Desktop' | 'Web' | 'Mobile' | 'Research';

export type Project = {
  order?: number; // list order before the featured sort below; lower = earlier
  categories: Category[];
  dotnet: boolean;
  accent: 'purple' | 'magenta' | 'cyan' | 'blue';
  slug: string;
  title: string;
  code: string; // drawing number, e.g. SR-01
  kind: 'Independent' | 'Research' | 'Client work';
  status?: string;
  scope: 'End-to-end' | 'Backend';
  year: string;
  summary: string;
  stack: string[];
  // Public website for the project; shown as a button, never as a raw URL.
  website?: { url: string; label: string };
  caseStudy?: CaseStudy;
};

const raw = (await getCollection('projects'))
  .map((e) => e.data as Project)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

// .NET work leads: featured order is ERP → ShiftDotNet (AI) → FindTeachers → Digital ID.
const featuredOrder = ['multi-tenant-erp-api', 'shiftdotnet-vb6-to-dotnet', 'findteachers-lk', 'sl-digital-identity'];

export const projects: Project[] = [...raw].sort((a, b) => {
  const fa = featuredOrder.indexOf(a.slug);
  const fb = featuredOrder.indexOf(b.slug);
  if (fa !== -1 || fb !== -1) return (fa === -1 ? 99 : fa) - (fb === -1 ? 99 : fb);
  return Number(b.dotnet) - Number(a.dotnet);
});

export const categories: Category[] = ['API & Backend', 'AI', 'Desktop', 'Web', 'Mobile', 'Research'];
export const caseStudies = projects.filter((p) => p.caseStudy);
export const register = projects.filter((p) => !p.caseStudy);
export const endToEndCount = projects.filter((p) => p.scope === 'End-to-end').length;
export const dotnetCount = projects.filter((p) => p.dotnet).length;
