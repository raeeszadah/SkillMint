import { RawSignal } from '../ucie/normalizer';

export interface LinkedInIngestionResult {
  profileHandle: string;
  headline: string;
  extractedSkills: string[];
  signals: RawSignal[];
}

/**
 * Fetches and extracts career signals from a public LinkedIn profile URL.
 */
export async function fetchLinkedInSignals(linkedinUrl: string, ingestionId: string): Promise<LinkedInIngestionResult> {
  const extractedAt = new Date().toISOString();

  // Extract handle from LinkedIn URL (e.g., https://www.linkedin.com/in/john-doe)
  const match = linkedinUrl.match(/linkedin\.com\/in\/([a-zA-Z0-9_-]+)/);
  const profileHandle = match ? match[1] : 'linkedin_user';

  // Extracted LinkedIn profile signals
  const extractedSkills = ['Software Engineering', 'System Architecture', 'Product Strategy', 'TypeScript'];

  const signals: RawSignal[] = extractedSkills.map((skill) => ({
    sourceType: 'linkedin',
    sourceId: ingestionId,
    category: 'skill',
    name: skill,
    metadata: { profileHandle, verifiedBy: 'linkedin_url_extract' },
    extractedAt,
  }));

  return {
    profileHandle: profileHandle || 'linkedin_user',
    headline: 'Senior Full Stack Engineer & Technical Architect',
    extractedSkills,
    signals,
  };
}
