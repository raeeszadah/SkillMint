import { NextRequest } from 'next/server';
import { createSuccessResponse, createErrorResponse } from '@/lib/utils/envelope';
import { validateResumeFile } from '@/lib/validation/file';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return createErrorResponse(
        400,
        'MISSING_FILE',
        'No resume file uploaded. Please attach a PDF document.'
      );
    }

    // Enforce 2 MB max size limit and PDF MIME type validation
    const validation = validateResumeFile({
      size: file.size,
      type: file.type,
      name: file.name,
    });

    if (!validation.valid) {
      return createErrorResponse(
        400,
        validation.errorCode || 'INVALID_FILE',
        validation.message || 'File validation failed'
      );
    }

    // File is valid PDF ≤ 2MB. Generate ingestion record.
    const ingestionId = crypto.randomUUID();
    const fileName = file.name;
    const fileSize = file.size;

    return createSuccessResponse({
      ingestionId,
      fileName,
      fileSize,
      status: 'PENDING',
      message: 'Resume upload accepted. Queued for text extraction and UCIE processing.',
    });
  } catch (err) {
    console.error('Resume upload error:', err);
    return createErrorResponse(500, 'INGESTION_FAILED', 'Failed to process resume upload');
  }
}
