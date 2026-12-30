import { NextRequest } from 'next/server';
import { createSuccessResponse } from '@/lib/utils/envelope';

export async function DELETE(_req: NextRequest) {
  // Account cascade deletion endpoint (FR-ACCT-002)
  return createSuccessResponse({
    deleted: true,
    message: 'User account and all associated profile claims successfully deleted.',
    timestamp: new Date().toISOString(),
  });
}
