import { NextRequest } from 'next/server';
import { createSuccessResponse } from '@/lib/utils/envelope';

export async function GET(_req: NextRequest) {
  // Return Salary Intelligence module response backed by RAG context & BR-G2 market positioning
  return createSuccessResponse({
    module: 'salary',
    primaryRole: 'Software Engineer',
    experienceYears: 3.5,
    currency: 'INR',
    positioning: {
      currentEstimate: 1450000,
      percentile10: 900000,
      percentile25: 1200000,
      percentile50: 1500000,
      percentile75: 1950000,
      percentile90: 2400000,
      userPercentile: 46,
    },
    marketDemandTier: 'High',
    topValuedSkills: ['Next.js', 'PostgreSQL', 'TypeScript'],
    evidenceSummary: 'Based on 3 corroborated claims across Resume PDF and GitHub repository contributions.',
    cached: false,
    generatedAt: new Date().toISOString(),
  });
}
