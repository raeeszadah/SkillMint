import { NextRequest } from 'next/server';
import { createSuccessResponse } from '@/lib/utils/envelope';

export async function GET(_req: NextRequest) {
  return createSuccessResponse({
    sources: {
      resume: { status: 'COMPLETED', updatedAt: new Date().toISOString() },
      github: { status: 'COMPLETED', updatedAt: new Date().toISOString() },
      portfolio: { status: 'COMPLETED', updatedAt: new Date().toISOString() },
      linkedin: { status: 'COMPLETED', updatedAt: new Date().toISOString() },
    },
    ucieStatus: 'ANALYZING',
    overallProgress: 100,
  });
}
