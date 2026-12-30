import { RawSignal, normalizeSignals } from './normalizer';
import { scoreClaimConfidence, calculateOverallProfileScore, ScoredClaim } from './confidence-scorer';

export interface UnifiedProfileResult {
  profileId: string;
  userId: string;
  version: number;
  overallConfidenceScore: number;
  claimsCount: number;
  claims: ScoredClaim[];
  processedAt: string;
}

/**
 * Core Unified Career Intelligence Engine (UCIE) orchestrator.
 * Normalizes multi-source raw signals, performs cross-validation, and outputs 1 Unified Career Profile.
 */
export function runUCIEPipeline(
  userId: string,
  rawSignals: RawSignal[],
  currentVersion = 1
): UnifiedProfileResult {
  // 1. Normalize raw signals across Resume, GitHub, Portfolio
  const normalized = normalizeSignals(rawSignals);

  // 2. Cross-validate claims and compute confidence scores
  const scoredClaims = normalized.map(scoreClaimConfidence);

  // 3. Compute overall unified profile confidence score
  const overallConfidenceScore = calculateOverallProfileScore(scoredClaims);

  return {
    profileId: crypto.randomUUID(),
    userId,
    version: currentVersion,
    overallConfidenceScore,
    claimsCount: scoredClaims.length,
    claims: scoredClaims,
    processedAt: new Date().toISOString(),
  };
}
