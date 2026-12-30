import { NextRequest } from 'next/server';
import { createSuccessResponse, createErrorResponse } from '@/lib/utils/envelope';
import { validateUrlForSSRF } from '@/lib/validation/url';
import { linkedinIngestSchema } from '@/lib/validation/schemas';
import { fetchLinkedInSignals } from '@/lib/services/ingestion/linkedin-fetcher';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parseResult = linkedinIngestSchema.safeParse(body);

    if (!parseResult.success) {
      const issue = parseResult.error.issues[0];
      return createErrorResponse(
        400,
        'INVALID_LINKEDIN_URL',
        issue?.message || 'Invalid LinkedIn URL format or forbidden IP range'
      );
    }

    const { url } = parseResult.data;

    // Security check against SSRF
    const ssrfCheck = validateUrlForSSRF(url);
    if (!ssrfCheck.valid) {
      return createErrorResponse(
        400,
        'SSRF_FORBIDDEN',
        ssrfCheck.reason || 'URL violates security restrictions'
      );
    }

    const ingestionId = crypto.randomUUID();
    const linkedinData = await fetchLinkedInSignals(url, ingestionId);

    return createSuccessResponse({
      ingestionId,
      linkedinUrl: ssrfCheck.sanitizedUrl || url,
      profileHandle: linkedinData.profileHandle,
      headline: linkedinData.headline,
      extractedSkillsCount: linkedinData.extractedSkills.length,
      status: 'COMPLETED',
      message: 'LinkedIn profile link processed successfully. Career signals extracted for UCIE cross-validation.',
    });
  } catch (err) {
    console.error('LinkedIn ingestion error:', err);
    return createErrorResponse(500, 'INGESTION_FAILED', 'Failed to process LinkedIn link');
  }
}
