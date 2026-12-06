import type { ImageMetadata } from 'astro';
import usjLogo from '../assets/logos/usj.png';
import { site } from './site';

// University study. Certificates and badges live in ./certifications.ts.
export type Study = {
  degree: string;
  short: string;
  school: string;
  schoolUrl: string;
  logo: ImageMetadata;
  faculty: string;
  dept: string;
  track: string;
  place: string;
  start: string; // ISO yyyy
  end: string;
  period: string;
  summary: string;
  highlights: { title: string; text: string; href?: string; cta?: string; external?: { href: string; cta: string } }[];
  tech?: string[];
};

export const education: Study[] = [
  {
    degree: site.education.degree,
    short: site.education.short,
    school: site.education.school,
    schoolUrl: 'https://www.sjp.ac.lk/',
    logo: usjLogo,
    faculty: 'Faculty of Technology',
    dept: 'Department of Information and Communication Technology',
    track: 'Software Technology',
    place: 'Sri Lanka',
    start: '2022',
    end: '2026',
    period: site.education.years,
    summary:
      'Four-year honours degree in information and communication technology on the Software Technology track, studied alongside full-time production work from 2025.',
    highlights: [
      {
        title: 'Honours research (published)',
        text: 'A blockchain-based unified digital identity system for Sri Lanka with biometric security, built by a three-person research group. I designed the end-to-end architecture across web, mobile and desktop clients, microservices and Hyperledger Fabric.',
        href: '/projects/sl-digital-identity',
        cta: 'Read the case study',
        external: { href: 'https://digital-id-system.netlify.app/', cta: 'Research website' },
      },
      {
        title: 'Theory into production',
        text: 'Started as an intern software engineer in April 2025 and became a software engineer in October 2025, shipping .NET business systems for real clients while completing the degree.',
        href: '/experience',
        cta: 'See experience',
      },
    ],
    tech: ['Hyperledger Fabric', 'Chaincode', 'FIDO2', 'Node.js', 'Python', 'React', 'Flutter', 'C# WPF'],
  },
];
