import { NextRequest } from 'next/server';
import { createSuccessResponse, createErrorResponse } from '@/lib/utils/envelope';
import { validateUrlForSSRF } from '@/lib/validation/url';
import { githubIngestSchema } from '@/lib/validation/schemas';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parseResult = githubIngestSchema.safeParse(body);

    if (!parseResult.success) {
      const issue = parseResult.error.issues[0];
      return createErrorResponse(
        400,
        'INVALID_GITHUB_URL',
        issue?.message || 'Invalid GitHub URL format or forbidden IP range'
      );
    }

    const { url } = parseResult.data;

    // Additional SSRF check
    const ssrfCheck = validateUrlForSSRF(url);
    if (!ssrfCheck.valid) {
      return createErrorResponse(
        400,
        'SSRF_FORBIDDEN',
        ssrfCheck.reason || 'URL violates security restrictions'
      );
    }

    const ingestionId = crypto.randomUUID();

    return createSuccessResponse({
      ingestionId,
      githubUrl: ssrfCheck.sanitizedUrl || url,
      status: 'PENDING',
      message: 'GitHub link accepted. Queued for repository and commit signal extraction.',
    });
  } catch (err) {
    console.error('GitHub ingestion error:', err);
    return createErrorResponse(500, 'INGESTION_FAILED', 'Failed to process GitHub link');
  }
}
