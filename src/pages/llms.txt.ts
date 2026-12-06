// /llms.txt: concise, link-rich summary for AI assistants (https://llmstxt.org).
import { getCollection } from 'astro:content';
import { site } from '../data/site';
import { caseStudies, register } from '../data/projects';
import { expertise } from '../data/expertise';
import { sortedCredentials, dateSuffix } from '../data/certifications';

export async function GET() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  const u = (p: string) => `${site.url}${p}`;
  const body = `# ${site.name}

> ${site.summary} Also known online as ${site.brand} (GitHub: ${site.handle}). ${site.availability}

## Profile

- Name: ${site.name} (online: ${site.brand})
- Role: ${site.role}
- Location: ${site.location}, ${site.timezone}
- Education: ${site.education.degree}, ${site.education.school} (${site.education.years})
- Core stack: C#, .NET 8/9, ASP.NET Core Web API, Entity Framework Core, Clean Architecture, CQRS/MediatR, WPF, React, Next.js, Flutter, SQL Server, Microsoft Azure, Azure DevOps
- AI: AI agent integration, LLM APIs, agentic code generation, RAG with pgvector; develops daily with Claude Code, Google Antigravity and OpenAI Codex
- Blockchain: Hyperledger Fabric 2.5, chaincode, decentralised identity (published research)
- Also: TypeScript, Node.js, PostgreSQL, Docker
- Email: ${site.email}
- Phone: ${site.phones.map((p) => p.tel).join(", ")} (WhatsApp: ${site.whatsapp.url})
- GitHub: ${site.github}
- LinkedIn: ${site.linkedin}
- CV (PDF): ${u(site.cv)}

## Case studies

${caseStudies.map((p) => `- [${p.title}](${u(`/projects/${p.slug}`)}): ${p.summary}`).join('\n')}

## Other shipped products

${register.map((p) => `- ${p.title} (${p.scope}, ${p.kind}): ${p.summary}`).join('\n')}

## Certifications

${sortedCredentials.map((c) => `- ${c.title}, ${c.issuer}${dateSuffix(c.date)}${c.url ? `: ${c.url}` : ""}`).join("\n")}

## Expertise

${expertise.map((e) => `- [${e.seoTitle}](${u(`/expertise/${e.slug}`)}): ${e.short}`).join('\n')}

## Articles

${posts.map((p) => `- [${p.data.title}](${u(`/blog/${p.id}`)}): ${p.data.description}`).join('\n')}

## Optional

- [Full profile for LLMs](${u('/llms-full.txt')})
- [About](${u('/about')})
- [Experience](${u('/experience')})
- [Education & certifications](${u('/education')})
- [Contact](${u('/contact')})
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
