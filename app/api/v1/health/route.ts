import { createSuccessResponse } from '@/lib/utils/envelope';

export async function GET() {
  return createSuccessResponse({
    status: 'healthy',
    service: 'skillmint-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
}
