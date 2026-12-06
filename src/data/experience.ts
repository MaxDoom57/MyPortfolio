import type { ImageMetadata } from 'astro';
import interwaveLogo from '../assets/logos/interwave.png';
import usjLogo from '../assets/logos/usj.png';

// Work and research. University study lives in ./education.ts.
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

export const roles: Role[] = [
  {
    title: 'Software Engineer',
    org: 'Interwave Solutions (Pvt) Ltd',
    logo: interwaveLogo,
    place: 'Sri Lanka',
    start: '2025-10',
    period: 'October 2025 - Present',
    kind: 'work',
    summary:
      'Designing and shipping business software for retail, distribution, manufacturing and HR clients, mostly on .NET, from requirements and architecture to deployment.',
    points: [
      'Built a full-featured POS and Store Management System with C#, WPF, MVVM and SQL Server, using Crystal Reports and stored procedures for reporting.',
      'Designed and deployed RESTful APIs for Service Station and Delivery Management Systems with ASP.NET Core, Clean Architecture and JWT on Microsoft Azure.',
      'Built a multi-tenant ERP Web API on .NET (Clean Architecture, CQRS with MediatR, EF Core, FluentValidation) covering inventory, production and procurement (GRN, FGRN, purchase orders).',
      'Delivered an integrated payroll & HRMS platform (v2.0), stock management, SMS and barcode tools, plus a Flutter parking app, end-to-end.',
      'Contributed to distributed multi-client applications using microservices, Cloudflare Tunnels and Azure DevOps CI/CD.',
      'Worked in Agile/Scrum teams and kept technical documentation current across the SDLC; builds with AI coding agents (Claude Code, Codex) to speed up delivery.',
    ],
    tech: ['C#', '.NET 8 / 9', 'ASP.NET Core', 'EF Core', 'WPF', 'SQL Server', 'Azure', 'Azure DevOps', 'Flutter', 'React'],
  },
  {
    title: 'Intern Software Engineer',
    org: 'Interwave Solutions (Pvt) Ltd',
    logo: interwaveLogo,
    place: 'Sri Lanka',
    start: '2025-04',
    end: '2025-10',
    period: 'April 2025 - October 2025',
    kind: 'work',
    summary:
      'Six-month internship (2 April to 2 October 2025) focused on C#, Windows Forms and legacy VB6 systems, ending in a full POS modernisation.',
    points: [
      'Learned C#, Windows Forms and Visual Basic 6.0 on production client code.',
      'Migrated a legacy VB6 point-of-sale system to a C# Windows Forms POS, carrying over business rules, data access and reports.',
      'The migration work led to ShiftDotNet, an AI-assisted VB6-to-.NET conversion tool.',
    ],
    tech: ['C#', 'Windows Forms', 'VB6', 'SQL Server', 'Crystal Reports'],
  },
  {
    title: 'Honours research (published)',
    org: 'University of Sri Jayewardenepura',
    logo: usjLogo,
    place: 'Sri Lanka',
    start: '2025-01',
    end: '2025-12',
    period: '2025',
    kind: 'research',
    summary:
      'Blockchain-based unified digital identity system with biometric security, built for the Sri Lankan context as a three-person research group.',
    points: [
      'Designed the end-to-end architecture across web, mobile and desktop clients, microservices, Hyperledger Fabric and storage.',
      'Introduced an on-chain consent registry and an offline ECDSA-signed QR verification token.',
    ],
    tech: ['Hyperledger Fabric', 'Node.js', 'Python', 'React', 'Flutter', 'C# WPF', 'FIDO2'],
  },
];
