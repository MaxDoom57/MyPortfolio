import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Every collection below is edited in the admin panel at /admin (Decap CMS).
// The schemas validate each entry at build time: a broken entry stops the
// build, so bad content cannot reach the live site.

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const url = z.string().url();

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/projects' }),
  schema: z.object({
    slug: z.string(),
    order: z.number().default(999), // lower = earlier in the list before featured sorting
    title: z.string(),
    code: z.string(),
    kind: z.enum(['Independent', 'Research', 'Client work']),
    status: z.string().optional(),
    scope: z.enum(['End-to-end', 'Backend']),
    year: z.string(),
    summary: z.string(),
    stack: z.array(z.string()),
    categories: z.array(z.enum(['API & Backend', 'AI', 'Desktop', 'Web', 'Mobile', 'Research'])),
    dotnet: z.boolean(),
    accent: z.enum(['purple', 'magenta', 'cyan', 'blue']),
    website: z.object({ url, label: z.string() }).optional(),
    caseStudy: z
      .object({
        context: z.string(),
        challenge: z.string(),
        architecture: z.array(z.object({ name: z.string(), nodes: z.array(z.string()), link: z.string().optional() })),
        decisions: z.array(z.object({ title: z.string(), body: z.string() })),
        build: z.array(z.string()),
        outcome: z.array(z.string()),
        facts: z.array(z.object({ label: z.string(), value: z.string() })),
      })
      .optional(),
  }),
});

const experience = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/experience' }),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      order: z.number(),
      title: z.string(),
      org: z.string(),
      logo: image().optional(),
      place: z.string(),
      start: z.string().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM'),
      end: z.string().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM').optional(),
      period: z.string(),
      kind: z.enum(['work', 'research']),
      summary: z.string(),
      points: z.array(z.string()),
      tech: z.array(z.string()).optional(),
    }),
});

const education = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/education' }),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      degree: z.string(),
      short: z.string(),
      school: z.string(),
      schoolUrl: url,
      logo: image(),
      faculty: z.string(),
      dept: z.string(),
      track: z.string(),
      place: z.string(),
      start: z.string(),
      end: z.string(),
      period: z.string(),
      summary: z.string(),
      highlights: z.array(
        z.object({
          title: z.string(),
          text: z.string(),
          href: z.string().optional(),
          cta: z.string().optional(),
          external: z.object({ href: url, cta: z.string() }).optional(),
        }),
      ),
      tech: z.array(z.string()).optional(),
    }),
});

const credentials = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/credentials' }),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      title: z.string(),
      issuer: z.string(),
      via: z.string().optional(),
      type: z.enum(['certification', 'badge', 'course']),
      date: dateString.optional(),
      credentialId: z.string().optional(),
      url: url.optional(),
      badge: image().optional(),
      icon: z.string().optional(),
      accent: z.enum(['purple', 'magenta', 'cyan', 'blue']),
      skills: z.array(z.string()),
    }),
});

const gallery = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/gallery' }),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      order: z.number(),
      place: z.string(),
      note: z.string(),
      image: image().optional(),
      size: z.enum(['normal', 'wide', 'tall', 'big']).optional(),
    }),
});

export const collections = { blog, projects, experience, education, credentials, gallery };
