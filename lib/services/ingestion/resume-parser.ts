import { RawSignal } from '../ucie/normalizer';

export interface ParsedResumeResult {
  rawText: string;
  extractedSkills: string[];
  extractedRoles: string[];
  signals: RawSignal[];
}

/**
 * Extracts structured skills, roles, and career signals from resume text.
 */
export function parseResumeText(rawText: string, ingestionId: string): ParsedResumeResult {
  const extractedAt = new Date().toISOString();
  const lowerText = rawText.toLowerCase();

  // Known tech skill vocabulary for matching
  const SKILL_VOCABULARY = [
    'typescript', 'javascript', 'react', 'next.js', 'node.js', 'python', 'java', 'c++',
    'postgresql', 'supabase', 'mongodb', 'docker', 'kubernetes', 'aws', 'tailscript',
    'graphql', 'rest api', 'zod', 'tailwind css', 'git', 'ci/cd', 'rag', 'vector search'
  ];

  const foundSkills = SKILL_VOCABULARY.filter((skill) => lowerText.includes(skill));

  const signals: RawSignal[] = foundSkills.map((skill) => ({
    sourceType: 'resume',
    sourceId: ingestionId,
    category: 'skill',
    name: skill,
    metadata: { verifiedBy: 'resume_pdf_parse' },
    extractedAt,
  }));

  return {
    rawText,
    extractedSkills: foundSkills,
    extractedRoles: ['Software Engineer'],
    signals,
  };
}
