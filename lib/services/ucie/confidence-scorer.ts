import { NormalizedClaim } from './normalizer';

export interface ScoredClaim extends NormalizedClaim {
  corroborationCount: number;
  confidenceScore: number;
}

/**
 * Calculates confidence score (0-100) based on source verification count and signal depth.
 * 1 source = 60 points baseline.
 * 2 sources (corroborated) = 85 points.
 * 3+ sources (fully corroborated) = 98 points.
 */
export function scoreClaimConfidence(claim: NormalizedClaim): ScoredClaim {
  const uniqueSources = new Set(claim.sourceSignals.map((s) => s.sourceType));
  const corroborationCount = uniqueSources.size;

  let confidenceScore = 60;
  if (corroborationCount === 2) {
    confidenceScore = 85;
  } else if (corroborationCount >= 3) {
    confidenceScore = 98;
  }

  // GitHub code verification bonus for technical skills
  const hasGitHubVerification = uniqueSources.has('github');
  if (hasGitHubVerification && claim.category === 'skill') {
    confidenceScore = Math.min(100, confidenceScore + 5);
  }

  return {
    ...claim,
    corroborationCount,
    confidenceScore,
  };
}

export function calculateOverallProfileScore(scoredClaims: ScoredClaim[]): number {
  if (scoredClaims.length === 0) return 0;
  const total = scoredClaims.reduce((acc, curr) => acc + curr.confidenceScore, 0);
  return Number((total / scoredClaims.length).toFixed(2));
}
