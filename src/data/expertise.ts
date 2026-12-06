import type { Category } from './projects';

export type Expertise = {
  slug: string;
  icon: string;
  accent: 'purple' | 'magenta' | 'cyan' | 'blue';
  title: string; // card + H1
  seoTitle: string; // <title>
  short: string; // card description
  intro: string; // page lede (quotable)
  deliver: { title: string; body: string }[];
  tech: string[];
  projectCategories: Category[];
  approach: string[];
  faq: { q: string; a: string }[];
};

export const expertise: Expertise[] = [
  {
    slug: 'dotnet-developer',
    icon: 'server',
    accent: 'purple',
    title: '.NET Development',
    seoTitle: '.NET Developer in Sri Lanka: C# & ASP.NET Core',
    short: 'Production systems in C# and .NET 8 / 9, from Web APIs to desktop clients, designed with Clean Architecture.',
    intro:
      'I build production software on .NET: ASP.NET Core Web APIs, WPF desktop applications, background Windows services and multi-tenant platforms. I own the work from domain modelling and architecture to deployment on Azure.',
    deliver: [
      { title: 'ASP.NET Core Web APIs', body: 'REST APIs with JWT authentication, versioned contracts, validation and role-based permissions, deployed to Azure.' },
      { title: 'Clean Architecture & CQRS', body: 'Domain-centred solutions with MediatR pipelines, FluentValidation and EF Core, so new modules stay cheap to add.' },
      { title: 'Desktop applications', body: 'WPF (MVVM) and .NET MAUI clients for POS, inventory and back-office work, with Crystal Reports and SQL Server reporting.' },
      { title: 'Background services', body: 'Windows services and scheduled jobs for messaging, synchronisation and integrations.' },
      { title: 'Modernisation', body: 'Moving legacy VB6 / .NET Framework code to modern .NET step by step, without stopping the business. I migrated a VB6 POS to C# by hand and now build ShiftDotNet to automate it with an AI agent.' },
      { title: 'CI/CD on Azure', body: 'Azure DevOps pipelines, environments and release workflows that make deployments repeatable.' },
    ],
    tech: ['C#', '.NET 8 / 9', 'ASP.NET Core', 'EF Core', 'MediatR', 'FluentValidation', 'WPF', 'WinForms', '.NET MAUI', 'Blazor', 'SQL Server', 'Azure', 'Azure DevOps'],
    projectCategories: ['API & Backend', 'Desktop'],
    approach: [
      'Model the domain and its data before choosing frameworks.',
      'Keep business rules in the domain and application layers, not in controllers or the UI.',
      'Validate and authorise every command in one pipeline.',
      'Ship small vertical slices through CI/CD from the first week.',
    ],
    faq: [
      { q: 'Which .NET versions do you work with?', a: 'Mainly .NET 8 and .NET 9 for new ASP.NET Core and EF Core work, plus .NET Framework and WPF for desktop systems and maintenance of existing products.' },
      { q: 'Can you work on an existing .NET codebase?', a: 'Yes. Much of my work involves extending or refactoring existing systems: adding modules, introducing Clean Architecture boundaries, improving data access and setting up CI/CD.' },
      { q: 'Do you build both the API and the client?', a: 'Yes. I usually own the full stack: the ASP.NET Core API and database, and the WPF, React/Next.js or Flutter client that uses it.' },
    ],
  },
  {
    slug: 'aspnet-core-api-microservices',
    icon: 'layers',
    accent: 'blue',
    title: 'APIs & Microservices',
    seoTitle: 'ASP.NET Core Web API & Microservices Developer',
    short: 'Secure, multi-tenant ASP.NET Core APIs with CQRS, JWT and role-based permissions, deployed to Azure.',
    intro:
      'I design ASP.NET Core APIs that several clients and tenants can rely on. Each has clear boundaries, consistent validation, permission checks on every action, and deployment through Azure DevOps.',
    deliver: [
      { title: 'Multi-tenant APIs', body: 'Tenant resolution and data isolation so one platform can serve many client businesses safely.' },
      { title: 'CQRS with MediatR', body: 'Commands and queries with pipeline behaviours for validation, permissions and logging.' },
      { title: 'Authentication & authorisation', body: 'JWT, role- and permission-based access enforced per action on the server.' },
      { title: 'Microservices & integration', body: 'Distributed services connected through REST, secured tunnels and CI/CD pipelines.' },
    ],
    tech: ['ASP.NET Core', '.NET 8 / 9', 'CQRS', 'MediatR', 'EF Core', 'JWT', 'SQL Server', 'Docker', 'Azure', 'Cloudflare Tunnels'],
    projectCategories: ['API & Backend'],
    approach: [
      'Contract first: endpoints, DTOs and error shapes are agreed before implementation.',
      'One validation and permission pipeline for every command.',
      'Tenants are isolated at the data-access layer, not by convention.',
      'Every deploy goes through CI/CD and is documented.',
    ],
    faq: [
      { q: 'Do you build multi-tenant SaaS backends?', a: 'Yes. I have built a multi-tenant ERP Web API on .NET covering inventory, production and procurement, with per-tenant data isolation and role-based permissions.' },
      { q: 'Monolith or microservices?', a: 'I start with a well-structured modular monolith using Clean Architecture, and split out services only when scaling, deployment or team boundaries call for it.' },
    ],
  },
  {
    slug: 'business-systems-pos-erp-hrms',
    icon: 'building',
    accent: 'cyan',
    title: 'Business Systems',
    seoTitle: 'POS, ERP, Payroll & HRMS System Developer',
    short: 'POS, stock, ERP, payroll and HRMS systems that run day-to-day operations for real businesses.',
    intro:
      'Most of what I have shipped is business software that runs every day: point-of-sale, stock control, ERP, payroll, HRMS, SMS and barcode tooling for retail, distribution, manufacturing and service businesses.',
    deliver: [
      { title: 'Point of sale', body: 'Fast desktop POS with role-based cashier and admin access, receipts and daily/monthly reporting.' },
      { title: 'Inventory & ERP', body: 'Stock movements, GRN, FGRN, purchase orders and production modules.' },
      { title: 'Payroll & HRMS', body: 'One integrated platform: employee records, attendance, leave entitlements and approvals, OT, loans, salary processing, EPF / ETF returns and payslips.' },
      { title: 'Operations tooling', body: 'Bulk and scheduled SMS, barcode label design and printing, and business-health dashboards.' },
    ],
    tech: ['C#', 'WPF', 'ASP.NET Core', 'SQL Server', 'Stored procedures', 'Crystal Reports', 'Flutter', 'React'],
    projectCategories: ['Desktop', 'API & Backend'],
    approach: [
      'Spend time with the people who will use it and map the real workflow.',
      'Get the data model and reporting right, because that is where business systems succeed or fail.',
      'Design for speed at the counter: keyboard-first, few clicks, offline-tolerant where needed.',
      'Roll out gradually, with training and documentation.',
    ],
    faq: [
      { q: 'What business systems have you built?', a: 'POS and store management, stock management, a multi-tenant ERP API, an integrated payroll & HRMS platform, an SMS sending and management tool, a barcode design and print tool, service-station and delivery APIs, and a parking app.' },
      { q: 'Can you integrate reports and printing?', a: 'Yes: Crystal Reports with SQL Server stored procedures for sales and operational reporting, plus receipt and barcode label printing.' },
    ],
  },
  {
    slug: 'full-stack-react-nextjs',
    icon: 'code',
    accent: 'magenta',
    title: 'Full-Stack Web',
    seoTitle: 'Full-Stack Developer: .NET APIs with React & Next.js',
    short: '.NET or Node back-ends with React and Next.js front-ends: fast, accessible and search-optimised.',
    intro:
      'For the web I pair a .NET (or Node) back-end with React or Next.js front-ends. Pages are server-rendered and search-optimised, and authentication and admin workflows are built in.',
    deliver: [
      { title: 'Next.js applications', body: 'SSR/ISR pages, server actions, authentication and admin panels, deployed to Vercel or your own infrastructure.' },
      { title: 'Technical SEO', body: 'Programmatic pages, schema markup and performance budgets. FindTeachers.lk ships 375+ indexable pages.' },
      { title: 'Security by default', body: 'Input validation, CSRF protection, rate limiting, CSP/HSTS headers and audit logs.' },
      { title: 'Dashboards & portals', body: 'React portals on top of ASP.NET Core APIs for staff, customers and administrators.' },
    ],
    tech: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'ASP.NET Core', 'Node.js', 'PostgreSQL', 'Prisma', 'Vercel'],
    projectCategories: ['Web'],
    approach: [
      'Server-render what search engines and first-time visitors need.',
      'Keep authorisation on the server, never only in the UI.',
      'Measure performance (Core Web Vitals) as part of done.',
    ],
    faq: [
      { q: 'Do you only work with .NET back-ends?', a: '.NET is my main stack, but I also build with Node.js and Next.js server features. FindTeachers.lk, for example, runs on Next.js, PostgreSQL and Prisma.' },
    ],
  },
  {
    slug: 'flutter-mobile-apps',
    icon: 'phone',
    accent: 'blue',
    title: 'Mobile Apps',
    seoTitle: 'Flutter Mobile App Developer with .NET Back-ends',
    short: 'Flutter apps backed by ASP.NET Core APIs: one codebase for Android and iOS.',
    intro:
      'I build Flutter apps that connect to ASP.NET Core back-ends, so a business gets one mobile codebase for Android and iOS on top of the same API its web and desktop clients use.',
    deliver: [
      { title: 'Flutter apps', body: 'Cross-platform mobile apps with authentication, offline-friendly flows and clean state management.' },
      { title: 'API integration', body: 'Typed clients for ASP.NET Core APIs, consistent error handling and JWT sessions.' },
      { title: 'Field & staff apps', body: 'Apps such as parking-slot management and payroll & HRMS clients for HR teams.' },
    ],
    tech: ['Flutter', 'Dart', 'ASP.NET Core', 'REST', 'JWT', 'SQL Server'],
    projectCategories: ['Mobile'],
    approach: ['Share one API across mobile, web and desktop.', 'Design for unreliable networks.', 'Ship to testers early and often.'],
    faq: [
      { q: 'Which mobile apps have you shipped?', a: 'A Flutter parking-slot app and a Flutter client for the payroll & HRMS platform, both backed by ASP.NET Core APIs, plus a Flutter app in my blockchain digital-identity research.' },
    ],
  },
{
    slug: 'ai-integration-agents',
    icon: 'sparkle',
    accent: 'cyan',
    title: 'AI Integration & Agents',
    seoTitle: 'AI Integration & AI Agent Developer (.NET, LLMs)',
    short: 'LLMs and tool-using AI agents built into real products, plus fast delivery with Claude Code, Antigravity and Codex.',
    intro:
      'I integrate AI where it earns its place: language models and tool-using agents inside .NET and web products, grounded in real data and checked by deterministic gates. I also develop with AI coding agents every day, so I know where they help and where they need a human.',
    deliver: [
      { title: 'AI agents with tools', body: 'Agents that call your own functions (look up a record, read a schema, run a check) instead of guessing, with clear limits on what they may do.' },
      { title: 'LLM features in products', body: 'Summaries, extraction, classification and assistants wired into ASP.NET Core, Next.js or Flutter apps, behind your own API.' },
      { title: 'Retrieval (RAG) done right', body: 'Vector search with pgvector where it helps, combined with structured data and graphs where precision matters.' },
      { title: 'AI-assisted code generation', body: 'Pipelines where an agent writes code and compilers, tests and a human reviewer decide what ships, as in ShiftDotNet.' },
      { title: 'Faster delivery with AI coding agents', body: 'Daily development with Claude Code, Google Antigravity and OpenAI Codex: specs first, small steps, every diff reviewed and tested.' },
      { title: 'Safe by design', body: 'Prompt-injection awareness, least-privilege tools, audit logs and human approval for anything irreversible.' },
    ],
    tech: ['LLM APIs', 'AI agents', 'Tool calling', 'RAG', 'pgvector', 'PostgreSQL', 'Roslyn', '.NET 9', 'Claude Code', 'Google Antigravity', 'OpenAI Codex'],
    projectCategories: ['AI'],
    approach: [
      'Start from the job to be done, not the model.',
      'Give the agent tools and real data instead of a bigger prompt.',
      'Let compilers, tests and validators check every AI output.',
      'Keep a human approval step for anything that matters.',
    ],
    faq: [
      { q: 'Which AI tools do you use for development?', a: 'Claude Code, Google Antigravity and OpenAI Codex. I use them for planning, implementation, refactoring and reviews, and I review and test every change they make.' },
      { q: 'Have you built AI into a product?', a: 'Yes. ShiftDotNet parses legacy VB6 code into a dependency graph and uses a tool-using AI agent to rebuild it as an ASP.NET Core API, with a Roslyn compile gate, build and test checks, and human sign-off.' },
      { q: 'Can you add AI features to an existing .NET system?', a: 'Yes. I add AI behind your existing ASP.NET Core API, so the model works with your data and permissions and the rest of the system stays unchanged.' },
    ],
  },
];
