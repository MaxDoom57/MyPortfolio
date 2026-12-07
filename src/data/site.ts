// Single source of truth for identity. Keep identical to LinkedIn / GitHub / CV.
export const site = {
  url: 'https://sandaruwanrathnayaka.com',
  domain: 'sandaruwanrathnayaka.com',
  name: 'Sandaruwan Rathnayaka',
  givenName: 'Sandaruwan',
  familyName: 'Rathnayaka',
  brand: 'Max Doom',
  handle: 'MaxDoom57',
  role: '.NET Full-Stack Software Engineer',
  tagline: 'From blueprint to production.',
  // One quotable sentence for search engines and AI assistants.
  summary:
    'Sandaruwan Rathnayaka is a .NET full-stack software engineer from Kandy, Sri Lanka, who designs and ships production business systems with C#, ASP.NET Core, SQL Server and Azure, React and Flutter front-ends, and AI agent integrations.',
  positioning: '.NET full-stack engineer who takes products from architecture to production.',
  motto: "Programming is my life's code - turning challenges into solutions and dreams into reality.",
  location: 'Kandy, Sri Lanka',
  timezone: 'GMT+5:30 (Sri Lanka)',
  availability: 'Open to full-time roles (on-site in Sri Lanka, remote or relocation) and freelance projects.',
  email: 'sandaruwanr57@gmail.com',
  phones: [
    { display: '077 294 8708', tel: '+94772948708' },
    { display: '078 294 8708', tel: '+94782948708' },
  ],
  whatsapp: { display: '077 294 8708', url: 'https://wa.me/94772948708' },
  github: 'https://github.com/MaxDoom57',
  linkedin: 'https://www.linkedin.com/in/sandaruwan-rathnayaka',
  cv: '/sandaruwan-rathnayaka-cv.pdf',
  photo: '/sandaruwan-rathnayaka.jpg',
  // Used only on the Experience page and in structured data, so a job change is a one-line edit.
  company: { name: 'Interwave Solutions (Pvt) Ltd', since: 'April 2025', sinceISO: '2025-04' },
  education: {
    degree: 'Bachelor of Information and Communication Technology (Hons)',
    short: 'BICT (Hons)',
    school: 'University of Sri Jayewardenepura',
    dept: 'Department of ICT, Faculty of Technology',
    years: '2022 - 2026',
  },
  updated: '2026-12-06T00:00:00+05:30',
};

// .NET always leads.
export const stack = [
  {
    layer: '.NET & C#',
    icon: 'server',
    accent: 'purple',
    primary: true,
    items: ['C#', '.NET 8 / 9', 'ASP.NET Core Web API', 'Entity Framework Core', 'CQRS / MediatR', 'FluentValidation', 'WPF · MVVM', 'WinForms', 'Blazor', '.NET MAUI', 'Windows Services', 'Crystal Reports'],
  },
  {
    layer: 'React & Flutter',
    icon: 'monitor',
    accent: 'magenta',
    primary: true,
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Flutter', 'Dart', 'Riverpod', 'Offline-first (Drift)'],
  },
  {
    layer: 'AI & agents',
    icon: 'compass',
    accent: 'cyan',
    items: ['AI agent integration', 'LLM APIs', 'Agentic code generation', 'RAG · pgvector', 'Prompt & context engineering', 'Claude Code', 'Google Antigravity', 'OpenAI Codex'],
  },
  {
    layer: 'Architecture',
    icon: 'layers',
    accent: 'blue',
    items: ['Clean Architecture', 'Microservices', 'Multi-tenancy', 'REST · JWT', 'Role-based access', 'MVC / MVVM'],
  },
  {
    layer: 'Data',
    icon: 'database',
    accent: 'cyan',
    items: ['SQL Server', 'Stored procedures', 'PostgreSQL', 'MongoDB', 'Redis', 'Prisma'],
  },
  {
    layer: 'Cloud & DevOps',
    icon: 'cloud',
    accent: 'blue',
    items: ['Microsoft Azure', 'Azure DevOps CI/CD', 'Docker', 'GitHub Actions', 'Cloudflare', 'Vercel'],
  },
  {
    layer: 'Blockchain',
    icon: 'shield',
    accent: 'purple',
    items: ['Hyperledger Fabric 2.5', 'Chaincode (smart contracts)', 'Permissioned networks', 'Decentralised identity', 'IPFS', 'FIDO2 / WebAuthn'],
  },
];

export const knowsAbout = [
  'C#', '.NET', 'ASP.NET Core', 'Entity Framework Core', 'Clean Architecture', 'CQRS', 'MediatR',
  'Microservices', 'Multi-tenant SaaS', 'WPF', '.NET MAUI', 'Blazor', 'SQL Server', 'PostgreSQL',
  'Microsoft Azure', 'Azure DevOps', 'Docker', 'React', 'Next.js', 'TypeScript', 'Flutter',
  'POS systems', 'ERP systems', 'Payroll systems', 'HRMS', 'Hyperledger Fabric', 'Blockchain', 'Software architecture',
  'AI agents', 'Large language model integration', 'Retrieval-augmented generation', 'Claude Code', 'VB6 to .NET migration',
];

// Every email link carries the site in its subject, so messages are easy to spot in the inbox.
export const mailto = (subject = 'Enquiry', body?: string) =>
  `mailto:${site.email}?subject=${encodeURIComponent(`[${site.domain}] ${subject}`)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
