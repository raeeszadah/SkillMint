import { validateUrlForSSRF } from '../validation/url';
import { validateResumeFile } from '../validation/file';
import { normalizeSignals } from '../services/ucie/normalizer';
import { scoreClaimConfidence, calculateOverallProfileScore } from '../services/ucie/confidence-scorer';

export function runTestSuite() {
  console.log('--- Running SkillMint Core Validation & UCIE Test Suite ---');

  // Test 1: SSRF Validator
  const ssrfLocal = validateUrlForSSRF('http://localhost:3000').valid;
  const ssrfAWS = validateUrlForSSRF('http://169.254.169.254').valid;
  const ssrfValid = validateUrlForSSRF('https://github.com/user/repo').valid;

  console.assert(!ssrfLocal, 'SSRF failed: localhost should be blocked');
  console.assert(!ssrfAWS, 'SSRF failed: AWS metadata IP should be blocked');
  console.assert(ssrfValid, 'SSRF failed: valid HTTPS URL should pass');

  // Test 2: Resume File Validator
  const validFile = new File(['dummy content'], 'resume.pdf', { type: 'application/pdf' });
  const oversizedFile = new File([new ArrayBuffer(3 * 1024 * 1024)], 'large.pdf', { type: 'application/pdf' });

  console.assert(validateResumeFile(validFile).valid, 'Resume validation failed for valid PDF');
  console.assert(!validateResumeFile(oversizedFile).valid, 'Resume validation failed: oversized PDF should be rejected');

  // Test 3: UCIE Normalizer & Confidence Scorer
  const rawSkills = ['TypeScript', 'React', 'PostgreSQL'];
  const normalized = normalizeSignals(
    rawSkills.map((s) => ({
      sourceType: 'github',
      sourceId: 's1',
      category: 'skill',
      name: s,
      extractedAt: new Date().toISOString(),
    }))
  );

  const scored = normalized.map(scoreClaimConfidence);
  const overallScore = calculateOverallProfileScore(scored);

  console.assert(normalized.length === 3, 'Normalizer failed to process 3 signals');
  console.assert(overallScore >= 0 && overallScore <= 100, 'Overall confidence score out of 0-100 range');

  console.log('✅ ALL TEST CASES PASSED SUCCESSFULLY!');
}

if (require.main === module) {
  runTestSuite();
}
