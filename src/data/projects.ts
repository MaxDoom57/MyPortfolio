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

type Raw = Omit<Project, 'categories' | 'dotnet' | 'accent'>;

const raw: Raw[] = [
  {
    slug: 'findteachers-lk',
    title: 'FindTeachers.lk',
    code: 'SR-01',
    kind: 'Independent',
    scope: 'End-to-end',
    year: '2026',
    summary:
      "Sri Lanka's teacher marketplace with a built-in online LMS - 375+ search-optimised pages, institute workspaces, courses, online classes, assignments, quizzes and attendance.",
    stack: ['Next.js 16', 'TypeScript', 'PostgreSQL', 'Prisma', 'NextAuth v5', 'Tailwind v4', 'Vercel', 'Railway'],
    caseStudy: {
      context:
        'Parents in Sri Lanka find tutors through word of mouth, Facebook groups and paper notices. Teachers have no credible place to be discovered, no trust layer exists between the two sides, and classes are run over chat groups.',
      challenge:
        'Build a two-sided marketplace that ranks for thousands of “subject + district” searches and stays fast on mobile data, then give teachers and institutes a real LMS to run their classes online.',
      architecture: [
        { name: 'Clients', nodes: ['Parents, students & guardians', 'Teachers & institutes', 'Admins & moderators'] },
        { name: 'Edge', nodes: ['Vercel CDN', 'ISR cache', 'CSP · HSTS headers'], link: 'HTTPS' },
        { name: 'Application', nodes: ['Next.js App Router', 'Server actions & route handlers', 'NextAuth v5 (6 roles)', 'Zod validation'], link: 'RSC / SSR' },
        { name: 'Online LMS', nodes: ['Courses · modules · lessons', 'Classes & enrolments', 'Assignments & quizzes', 'Attendance & results'] },
        { name: 'Services', nodes: ['Cloudinary media', 'Resend email / OTP', 'Google OAuth'], link: 'SDK' },
        { name: 'Data', nodes: ['PostgreSQL (Railway)', 'Prisma ORM', 'Audit log'], link: 'Prisma' },
      ],
      decisions: [
        {
          title: 'An LMS inside the marketplace',
          body: 'Discovery is only half the job. Institutes get workspaces with branches and staff; teachers build courses from modules and lessons, run classes with invites and enrolments, set assignments with submissions and grading, publish auto-marked quizzes, and track attendance and results. Guardians are linked to their students.',
        },
        {
          title: 'Programmatic SEO with ISR, not a SPA',
          body: 'Every district × subject combination is a real, server-rendered page with its own metadata and schema markup, regenerated incrementally - so 375+ pages stay fresh without rebuilding the site.',
        },
        {
          title: 'Six explicit roles instead of “admin / user”',
          body: 'Students, parents, teachers, moderators, admins and super-admins each get exactly the permissions they need, enforced on the server - not hidden buttons on the client.',
        },
        {
          title: 'Security as a feature',
          body: 'Zod validation on every input, CSRF protection, rate limiting, strict CSP/HSTS headers and an audit trail for every moderation action. Marketplaces live or die on trust.',
        },
        {
          title: 'Passwordless where it helps',
          body: 'Google OAuth and OTP magic links remove the biggest drop-off point for teachers who are not used to creating accounts online.',
        },
      ],
      build: [
        'Designed the data model, URL structure and role matrix before writing UI.',
        'Built the public discovery experience, teacher onboarding and a complete admin panel.',
        'Built the online LMS: institute workspaces, courses, classes, assignments, quizzes, attendance, results and guardian access.',
        'Added teacher approvals, review moderation and audit logging.',
        'Deployed on Vercel (app) and Railway (PostgreSQL) with Cloudinary for image optimisation.',
      ],
      outcome: [
        '375+ indexable pages across all 25 districts and 100+ subjects.',
        'A full LMS where teachers and institutes run online classes end-to-end.',
        'A complete moderation workflow - nothing reaches the public without approval.',
        'Solo-built from data model to production deployment.',
      ],
      facts: [
        { label: 'Role', value: 'Sole engineer - architecture to deployment' },
        { label: 'Type', value: 'Marketplace + online LMS' },
        { label: 'Pages', value: '375+ SSR / ISR' },
        { label: 'Auth', value: '6 roles · OAuth · OTP' },
      ],
    },
  },
  {
    slug: 'sl-digital-identity',
    title: 'Unified Digital Identity on Blockchain',
    code: 'SR-02',
    kind: 'Research',
    scope: 'End-to-end',
    year: '2025',
    summary:
      'A blockchain-based national digital identity for Sri Lanka with device-native biometrics, citizen-controlled consent and offline verification. BICT Honours research, published.',
    stack: ['Hyperledger Fabric 2.5', 'Node.js', 'Python', 'React', 'Flutter', 'C# WPF', 'FIDO2', 'IPFS', 'Docker'],
    website: { url: 'https://digital-id-system.netlify.app/', label: 'Visit the research website' },
    caseStudy: {
      context:
        'Sri Lankan citizens juggle a national ID, health IDs, bank KYC, university cards and more. Every institution collects and stores the same personal data separately - redundant, inconsistent and a large attack surface.',
      challenge:
        'Design one tamper-proof identity that works across sectors, keeps the citizen in control of who sees what, and still works where there is no internet.',
      architecture: [
        { name: 'Clients', nodes: ['React web portal', 'Flutter mobile app', 'WPF desktop / kiosk'] },
        { name: 'Gateway', nodes: ['API gateway', 'FIDO2 / WebAuthn', 'JWT'], link: 'FIDO2 · JWT' },
        { name: 'Services', nodes: ['Node.js identity service', 'Python biometric service', '.NET services'], link: 'REST' },
        { name: 'Ledger', nodes: ['Hyperledger Fabric 2.5', '4 peer organisations', '4 chaincode contracts'], link: 'Fabric SDK' },
        { name: 'Storage', nodes: ['SQL Server', 'MongoDB', 'Encrypted IPFS', 'Redis'] },
      ],
      decisions: [
        {
          title: 'Permissioned blockchain, not a public chain',
          body: 'Hyperledger Fabric with four peer organisations gives immutability and an audit trail without exposing citizen data to a public network or paying gas fees.',
        },
        {
          title: 'Biometrics never leave the device',
          body: 'FIDO2 uses the phone or laptop’s own fingerprint / face sensor. Only a hash and an encrypted template are anchored - no special hardware, no raw biometric on a server.',
        },
        {
          title: 'Consent enforced on-chain (novel contribution)',
          body: 'A smart-contract consent registry enforces field-level sharing at the ledger layer. Admins set a ceiling per organisation; citizens grant or revoke within it, and every access is logged.',
        },
        {
          title: 'Offline proof token (novel contribution)',
          body: 'An ECDSA-P256 signed QR token lets an organisation verify identity with zero connectivity, then syncs when the network returns.',
        },
      ],
      build: [
        'Designed the end-to-end architecture: clients, gateway, microservices, ledger and storage.',
        'Implemented Node.js APIs, Python biometric and liveness workflows (OpenCV, TensorFlow) and React portals for citizens, organisations and administrators.',
        'Wrote chaincode for identity, consent and access-logging; containerised the network with Docker.',
        'Delivered as a three-person research group at the University of Sri Jayewardenepura.',
      ],
      outcome: [
        'Working prototype across web, mobile and desktop.',
        'Two novel contributions: an on-chain consent registry and an offline verification token.',
        'Published as BICT Honours research.',
      ],
      facts: [
        { label: 'Role', value: 'Architecture & full-stack development' },
        { label: 'Team', value: 'Research group of 3' },
        { label: 'Institution', value: 'University of Sri Jayewardenepura' },
        { label: 'Status', value: 'Published research prototype' },
      ],
    },
  },
  {
    slug: 'multi-tenant-erp-api',
    title: 'Multi-Tenant ERP Platform API',
    code: 'SR-03',
    kind: 'Client work',
    scope: 'Backend',
    year: '2025',
    summary:
      'A multi-tenant ERP Web API on .NET covering inventory, production and procurement - built with Clean Architecture, CQRS and fine-grained permissions.',
    stack: ['.NET 9', 'ASP.NET Core', 'EF Core', 'CQRS / MediatR', 'FluentValidation', 'SQL Server', 'Serilog', 'Azure DevOps'],
    caseStudy: {
      context:
        'Manufacturing and distribution businesses need one system for stock, production and purchasing - and a software vendor needs to serve many such businesses from one codebase.',
      challenge:
        'Build an API that isolates each tenant’s data, models real procurement documents (GRN, FGRN, purchase orders) correctly, and stays maintainable as modules keep growing.',
      architecture: [
        { name: 'Clients', nodes: ['Web front-ends', 'Desktop clients', 'Integrations'] },
        { name: 'API', nodes: ['ASP.NET Core Web API', 'JWT auth', 'Tenant resolution'], link: 'HTTPS · JWT' },
        { name: 'Application', nodes: ['Commands & queries (MediatR)', 'FluentValidation pipeline', 'Permission checks'], link: 'MediatR' },
        { name: 'Domain', nodes: ['Inventory', 'Production', 'Procurement (GRN · FGRN · PO)'] },
        { name: 'Infrastructure', nodes: ['EF Core', 'SQL Server', 'Azure DevOps CI/CD'], link: 'EF Core' },
      ],
      decisions: [
        {
          title: 'Clean Architecture boundaries',
          body: 'Domain logic knows nothing about HTTP or EF Core. New modules plug into the same layers, so the tenth module costs the same as the second.',
        },
        {
          title: 'CQRS with a validation pipeline',
          body: 'Every write is a command that passes FluentValidation and permission checks in a MediatR pipeline before it touches the domain - rules live in one place.',
        },
        {
          title: 'Role-based permissions per action',
          body: 'Permissions are checked per command, not per screen, so the same rules protect every client that calls the API.',
        },
      ],
      build: [
        'Built inventory, production and procurement modules, including GRN, FGRN and purchase-order workflows.',
        'Implemented tenant isolation, role-based permission control and request validation.',
        'Shipped through Azure DevOps CI/CD pipelines in an Agile/Scrum team.',
      ],
      outcome: [
        'One API serving multiple client businesses.',
        'A consistent pattern the team reuses for new modules.',
        'Client-specific details are confidential and intentionally omitted.',
      ],
      facts: [
        { label: 'Role', value: 'Backend engineer' },
        { label: 'Context', value: 'Client work, confidential' },
        { label: 'Pattern', value: 'Clean Architecture + CQRS' },
        { label: 'Tenancy', value: 'Multi-tenant' },
      ],
    },
  },
  {
    slug: 'shiftdotnet-vb6-to-dotnet',
    title: 'ShiftDotNet: AI-assisted VB6 to .NET migration',
    code: 'SR-15',
    kind: 'Independent',
    status: 'In active development',
    scope: 'End-to-end',
    year: '2026',
    summary:
      'An AI-assisted migration platform that parses a legacy VB6 codebase into a dependency graph, then has a coding agent rebuild it form by form as a Clean Architecture ASP.NET Core API, with compile gates and human sign-off.',
    stack: ['.NET 9', 'C#', 'Blazor', 'EF Core 9', 'PostgreSQL 17', 'pgvector', 'Roslyn', 'AI coding agent', 'Docker', 'xUnit'],
    caseStudy: {
      context:
        'Many businesses still run on VB6 desktop systems: POS, stock and accounting, with SQL and Crystal Reports buried inside forms. I migrated one of these POS systems to C# by hand during my internship, and saw how slow and risky a manual rewrite is.',
      challenge:
        'Turn a legacy VB6 codebase into a modern ASP.NET Core backend automatically, without losing business rules, and without trusting a language model blindly.',
      architecture: [
        { name: 'Input', nodes: ['VB6 project (.vbp · .frm · .bas)', 'Database schema & stored procedures', 'Crystal Reports'] },
        { name: 'Parsing', nodes: ['Project & COM/ActiveX inventory', 'Form designer / code split', 'Procedures & semantic hazards', 'Inline SQL extraction'], link: 'Parsers.Vb6' },
        { name: 'Knowledge', nodes: ['Dependency graph (EF Core + PostgreSQL)', 'Semantic index (pgvector)', 'Codebase Q&A chat'], link: 'Graph + vectors' },
        { name: 'AI agent', nodes: ['API contract proposal', 'Tool-using code-generation agent', 'Context pulled on demand'], link: 'Agent tools' },
        { name: 'Verification', nodes: ['Roslyn compile gate', 'dotnet build & test', 'Human diff review'], link: 'Fix loop' },
      ],
      decisions: [
        {
          title: 'Graph first, vectors second',
          body: 'A deterministic dependency closure decides what the agent must see for each form. Vector search is only a tool the agent can call for extra context. Retrieval alone misses dependencies; a graph does not.',
        },
        {
          title: 'Agentic, not single-shot',
          body: 'The agent starts with the guaranteed dependency set and pulls a specific procedure, table schema or report when it needs it, instead of receiving one giant prompt.',
        },
        {
          title: 'Approve the contract before generating code',
          body: 'The agent first proposes the endpoint mapping for a form. Reviewing five route signatures takes a minute; reviewing 800 generated lines does not.',
        },
        {
          title: 'Nothing ships that does not compile',
          body: 'Generated code passes an in-process Roslyn compile gate, then dotnet build and test. Errors are fed back to the agent until the result is clean, and a human signs off on the diff.',
        },
      ],
      build: [
        'Designed the architecture: ingestion, graph store, semantic index, agent and verification loop.',
        'Built VB6 parsers for project files, forms, procedures, module variables, semantic hazards and inline SQL.',
        'Built the dependency resolver (transitive closure with explicit reporting of what it could not resolve) and an EF Core graph store on PostgreSQL 17 with pgvector.',
        'Built the Blazor web app on Clean Architecture layers, with xUnit test projects for every layer.',
      ],
      outcome: [
        'Parsing, dependency resolution and the graph store run on real VB6 code.',
        'The agentic generate, build and fix loop is the current focus.',
        'Grew directly from a real VB6 POS migration done by hand.',
      ],
      facts: [
        { label: 'Role', value: 'Sole engineer - design to build' },
        { label: 'Type', value: 'AI migration platform' },
        { label: 'Status', value: 'In active development' },
        { label: 'Stack', value: '.NET 9 · Blazor · PostgreSQL' },
      ],
    },
  },

  // ── Product register (no screenshots: client work is confidential) ──
  {
    slug: 'pos-store-management',
    title: 'POS & Store Management System',
    code: 'SR-04',
    kind: 'Client work',
    scope: 'End-to-end',
    year: '2025',
    summary: 'Desktop point-of-sale and store management with stored-procedure reporting and Crystal Reports.',
    stack: ['C#', 'WPF · MVVM', 'SQL Server', 'Crystal Reports'],
  },
  {
    slug: 'stock-management',
    title: 'Stock Management System',
    code: 'SR-05',
    kind: 'Client work',
    scope: 'End-to-end',
    year: '2025',
    summary: 'Inventory tracking, movements and stock reporting for retail and distribution clients.',
    stack: ['C#', '.NET', 'SQL Server'],
  },
  {
    slug: 'payroll',
    title: 'Payroll & HRMS Platform (v2.0)',
    code: 'SR-06',
    kind: 'Client work',
    scope: 'End-to-end',
    year: '2026',
    summary: 'One platform for payroll and HR: employee records, attendance, leave entitlements, claims and approvals, OT, loans, salary processing, month-end, EPF / ETF returns, payslips and 25+ Excel / PDF reports, with group-based user rights. Flutter client for web and Windows.',
    stack: ['.NET 9', 'ASP.NET Core', 'Clean Architecture', 'MediatR', 'FluentValidation', 'EF Core', 'SQL Server', 'Flutter', 'Riverpod'],
  },
  {
    slug: 'parking-app',
    title: 'Parking Slot Mobile App',
    code: 'SR-08',
    kind: 'Client work',
    scope: 'End-to-end',
    year: '2026',
    summary: 'Find, view and manage parking slots on a map, offline-first, backed by a .NET API with geospatial queries and Google sign-in.',
    stack: ['Flutter', 'Riverpod', 'Drift (offline)', '.NET 9', 'ASP.NET Core', 'PostgreSQL', 'PostGIS', 'JWT'],
  },
  {
    slug: 'barcode-tool',
    title: 'Barcode Design & Print Tool',
    code: 'SR-09',
    kind: 'Client work',
    scope: 'End-to-end',
    year: '2025',
    summary: 'Design barcode labels visually, pull product data from SQL Server and print them in batches or export to PDF.',
    stack: ['C#', '.NET 8', 'WPF · MVVM', 'ZXing.Net', 'PDFsharp', 'SQL Server'],
  },
  {
    slug: 'sms-platform',
    title: 'SMS Sending & Management Tool',
    code: 'SR-10',
    kind: 'Client work',
    scope: 'End-to-end',
    year: '2026',
    summary: 'Bulk and scheduled SMS with a background Windows service and delivery tracking.',
    stack: ['C#', '.NET Framework', 'Windows Service', 'SOAP / WCF', 'SQL Server'],
  },
  {
    slug: 'service-station',
    title: 'Service Station Management API',
    code: 'SR-11',
    kind: 'Client work',
    scope: 'Backend',
    year: '2025',
    summary: 'RESTful API for service-station operations, deployed on Microsoft Azure.',
    stack: ['ASP.NET Core', 'Clean Architecture', 'JWT', 'Azure'],
  },
  {
    slug: 'distribution',
    title: 'Distribution & Delivery API',
    code: 'SR-12',
    kind: 'Client work',
    scope: 'Backend',
    year: '2025',
    summary: 'Delivery and distribution management API for multi-client deployments.',
    stack: ['ASP.NET Core', 'Clean Architecture', 'JWT', 'Azure'],
  },
  {
    slug: 'business-health',
    title: 'Business Health App',
    code: 'SR-13',
    kind: 'Client work',
    scope: 'Backend',
    year: '2026',
    summary: 'Backend for a dashboard app that gives owners a live view of key business numbers.',
    stack: ['.NET 9', 'ASP.NET Core', 'Clean Architecture', 'MediatR', 'EF Core', 'SQL Server', 'Serilog'],
  },
  {
    slug: 'vb6-pos-migration',
    title: 'VB6 POS to C# Migration',
    code: 'SR-16',
    kind: 'Client work',
    scope: 'End-to-end',
    year: '2025',
    summary: 'Rebuilt a legacy Visual Basic 6 point-of-sale system as a C# Windows Forms application, keeping its business rules, data and reports.',
    stack: ['VB6', 'C#', 'Windows Forms', 'SQL Server', 'Crystal Reports'],
  },
  {
    slug: 'pos-system',
    title: 'POS System',
    code: 'SR-14',
    kind: 'Independent',
    scope: 'End-to-end',
    year: '2024',
    summary: 'Desktop POS with role-based access for cashiers and admins, receipts and daily / monthly reports.',
    stack: ['C#', 'WPF · MVVM', 'SQL Server', 'Crystal Reports'],
  },
];

const meta: Record<string, Pick<Project, 'categories' | 'dotnet' | 'accent'>> = {
  'multi-tenant-erp-api': { categories: ['API & Backend'], dotnet: true, accent: 'purple' },
  'findteachers-lk': { categories: ['Web'], dotnet: false, accent: 'magenta' },
  'sl-digital-identity': { categories: ['Research', 'Web', 'Mobile', 'Desktop'], dotnet: true, accent: 'cyan' },
  'pos-store-management': { categories: ['Desktop'], dotnet: true, accent: 'purple' },
  'stock-management': { categories: ['Desktop'], dotnet: true, accent: 'purple' },
  payroll: { categories: ['API & Backend', 'Desktop', 'Web'], dotnet: true, accent: 'blue' },
  'parking-app': { categories: ['Mobile', 'API & Backend'], dotnet: true, accent: 'magenta' },
  'barcode-tool': { categories: ['Desktop'], dotnet: true, accent: 'cyan' },
  'sms-platform': { categories: ['Desktop', 'API & Backend'], dotnet: true, accent: 'cyan' },
  'service-station': { categories: ['API & Backend'], dotnet: true, accent: 'blue' },
  distribution: { categories: ['API & Backend'], dotnet: true, accent: 'blue' },
  'business-health': { categories: ['API & Backend'], dotnet: true, accent: 'purple' },
  'pos-system': { categories: ['Desktop'], dotnet: true, accent: 'purple' },
  'shiftdotnet-vb6-to-dotnet': { categories: ['AI', 'Web', 'API & Backend'], dotnet: true, accent: 'cyan' },
  'vb6-pos-migration': { categories: ['Desktop'], dotnet: true, accent: 'blue' },
};

// .NET work leads: featured order is ERP → ShiftDotNet (AI) → FindTeachers → Digital ID.
const featuredOrder = ['multi-tenant-erp-api', 'shiftdotnet-vb6-to-dotnet', 'findteachers-lk', 'sl-digital-identity'];

export const projects: Project[] = raw
  .map((p) => ({ ...p, ...meta[p.slug] }))
  .sort((a, b) => {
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
