import { NextRequest } from 'next/server';
import { createSuccessResponse } from '@/lib/utils/envelope';

export async function GET(_req: NextRequest) {
  // Return Skill Gap Analysis module response
  return createSuccessResponse({
    module: 'skill-gap',
    targetRole: 'Senior Full Stack Engineer',
    prioritizedGaps: [
      {
        skillName: 'System Architecture & Distributed Caching',
        impactRating: 'High',
        salaryDeltaEstimate: '+₹3,50,000 / yr',
        evidence: 'Absence of caching layer signals in GitHub repositories and portfolio architecture writeups.',
      },
      {
        skillName: 'Docker & Container Orchestration',
        impactRating: 'Medium',
        salaryDeltaEstimate: '+₹1,80,000 / yr',
        evidence: 'Not corroborated in GitHub repos or Resume PDF.',
      },
    ],
    verifiedSkillsCount: 8,
    missingSkillsCount: 2,
    generatedAt: new Date().toISOString(),
  });
}
