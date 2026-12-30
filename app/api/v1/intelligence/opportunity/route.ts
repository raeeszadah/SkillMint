import { NextRequest } from 'next/server';
import { createSuccessResponse } from '@/lib/utils/envelope';

export async function GET(_req: NextRequest) {
  // Return Career Opportunity Intelligence module response
  return createSuccessResponse({
    module: 'opportunity',
    matchedRoles: [
      {
        roleTitle: 'Full Stack Engineer (Next.js + Postgres)',
        matchScore: 92,
        marketDemandTier: 'Very High',
        avgSalaryRange: '₹14,00,000 - ₹20,00,000',
        keyRequirementsMet: ['Next.js App Router', 'TypeScript', 'Supabase Postgres', 'Zod'],
      },
      {
        roleTitle: 'AI Integration Engineer',
        matchScore: 84,
        marketDemandTier: 'High',
        avgSalaryRange: '₹16,00,000 - ₹24,00,000',
        keyRequirementsMet: ['Gemini API Integration', 'RAG Context Building'],
      },
    ],
    generatedAt: new Date().toISOString(),
  });
}
