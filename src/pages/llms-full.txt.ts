// /llms-full.txt: the full profile in plain text, so AI assistants can answer accurately without crawling every page.
import { site, stack } from '../data/site';
import { projects } from '../data/projects';
import { expertise } from '../data/expertise';
import { roles } from '../data/experience';
import { faq } from '../data/faq';
import { sortedCredentials, dateSuffix } from '../data/certifications';
import { education } from '../data/education';

export async function GET() {
  const u = (p: string) => `${site.url}${p}`;
  const lines: string[] = [];
  lines.push(`# ${site.name}: full profile`, '', site.summary, '', `Last updated: ${site.updated}`, '');
  lines.push('## Identity', `- Full name: ${site.name}`, `- Also known online as: ${site.brand} (@${site.handle})`, `- Role: ${site.role}`, `- Location: ${site.location} (${site.timezone})`, `- Availability: ${site.availability}`, `- Email: ${site.email}`, `- Phone / WhatsApp: ${site.phones.map((p) => p.tel).join(", ")}`, `- Website: ${site.url}`, `- GitHub: ${site.github}`, `- LinkedIn: ${site.linkedin}`, '');

  lines.push('## Experience');
  for (const r of roles) {
    lines.push(`### ${r.title}, ${r.org} (${r.period})`, r.summary);
    r.points.forEach((p) => lines.push(`- ${p}`));
    if (r.tech) lines.push(`Tech: ${r.tech.join(', ')}`);
    lines.push('');
  }

  lines.push('## Skills');
  stack.forEach((s) => lines.push(`- ${s.layer}: ${s.items.join(', ')}`));
  lines.push('');

  lines.push('## Education');
  education.forEach((e) => lines.push(`- ${e.degree}, ${e.track} track, ${e.dept}, ${e.faculty}, ${e.school} (${e.period})`, `  ${e.summary}`));
  lines.push('');

  lines.push(`## Certifications and badges (${u('/education')})`);
  sortedCredentials.forEach((c) => lines.push(`- ${c.title}, ${c.issuer}${c.via ? ` via ${c.via}` : ''}${dateSuffix(c.date)}${c.credentialId ? `, ID ${c.credentialId}` : ''}${c.url ? `, ${c.url}` : ''}`));
  lines.push('');

  lines.push('## Projects');
  for (const p of projects) {
    lines.push(`### ${p.title}`, `${p.kind} · ${p.scope} · ${p.year}${p.caseStudy ? ` · ${u(`/projects/${p.slug}`)}` : ''}`, p.summary, `Stack: ${p.stack.join(', ')}`);
    if (p.caseStudy) {
      const c = p.caseStudy;
      lines.push(`Context: ${c.context}`, `Challenge: ${c.challenge}`, 'Architecture:');
      c.architecture.forEach((l) => lines.push(`- ${l.name}: ${l.nodes.join(', ')}`));
      lines.push('Key decisions:');
      c.decisions.forEach((d) => lines.push(`- ${d.title}: ${d.body}`));
      lines.push('Outcome:');
      c.outcome.forEach((o) => lines.push(`- ${o}`));
    }
    lines.push('');
  }

  lines.push('## Expertise');
  for (const e of expertise) {
    lines.push(`### ${e.seoTitle} (${u(`/expertise/${e.slug}`)})`, e.intro);
    e.deliver.forEach((d) => lines.push(`- ${d.title}: ${d.body}`));
    lines.push('');
  }

  lines.push('## Frequently asked questions');
  faq.forEach((f) => lines.push(`Q: ${f.q}`, `A: ${f.a}`, ''));

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
