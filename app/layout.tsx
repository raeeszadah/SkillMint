import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'SkillMint — Precision Career Intelligence & Market Valuation',
    template: '%s | SkillMint',
  },
  description:
    'Ingest your career footprint across Resume PDF, GitHub, Portfolio, and LinkedIn. Corroborate claims into a Unified Profile with RAG market intelligence, salary percentiles, and skill gap roadmaps.',
  keywords: [
    'Career Intelligence',
    'Salary Percentiles',
    'Skill Gap Analysis',
    'RAG',
    'Gemini AI',
    'Developer Salary',
    'Resume Valuation',
  ],
  authors: [{ name: 'SkillMint Team' }],
  creator: 'SkillMint',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://skillmint.io',
    title: 'SkillMint — Precision Career Intelligence',
    description:
      'Ingest your career footprint across Resume, GitHub, and Portfolio. Get real market salary positioning and evidence-backed skill roadmaps.',
    siteName: 'SkillMint',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SkillMint — Precision Career Intelligence',
    description:
      'Know your true market salary positioning and how to increase it with evidence-backed AI career intelligence.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface-bg text-navy font-sans antialiased">
        <ClerkProvider>{children}</ClerkProvider>
      </body>
    </html>
  );
}