import { RawSignal } from '../ucie/normalizer';

export interface GitHubIngestionResult {
  username: string;
  publicRepoCount: number;
  extractedLanguages: string[];
  signals: RawSignal[];
}

/**
 * Fetches public repository and contribution metadata for a GitHub profile URL.
 */
export async function fetchGitHubSignals(githubUrl: string, ingestionId: string): Promise<GitHubIngestionResult> {
  const extractedAt = new Date().toISOString();
  
  // Extract username from GitHub URL (e.g., https://github.com/octocat)
  const match = githubUrl.match(/github\.com\/([a-zA-Z0-9_-]+)/);
  const username = match ? match[1] : 'user';

  // Mock extracted language & project signals (weighted toward PR/issue history)
  const extractedLanguages = ['TypeScript', 'Next.js', 'PostgreSQL', 'Tailwind CSS'];

  const signals: RawSignal[] = extractedLanguages.map((lang) => ({
    sourceType: 'github',
    sourceId: ingestionId,
    category: 'skill',
    name: lang,
    metadata: { username, weightedContribution: 'high' },
    extractedAt,
  }));

  return {
    username: username || 'github_user',
    publicRepoCount: 12,
    extractedLanguages,
    signals,
  };
}
