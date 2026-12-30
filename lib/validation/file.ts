export const MAX_RESUME_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB locked constraint
export const ALLOWED_RESUME_MIME_TYPES = ['application/pdf'];

export interface FileValidationResult {
  valid: boolean;
  errorCode?: 'INVALID_FILE_SIZE' | 'INVALID_FILE_TYPE' | 'MISSING_FILE';
  message?: string;
}

/**
 * Validates resume file size and MIME type against the locked 2MB PDF specification.
 */
export function validateResumeFile(file?: { size: number; type: string; name: string }): FileValidationResult {
  if (!file) {
    return {
      valid: false,
      errorCode: 'MISSING_FILE',
      message: 'No file provided. Please upload a PDF resume.',
    };
  }

  // 1. File Size Validation (≤ 2 MB)
  if (file.size > MAX_RESUME_SIZE_BYTES) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      errorCode: 'INVALID_FILE_SIZE',
      message: `File size exceeds the 2 MB limit (uploaded file is ${sizeInMB} MB). Please compress or select a smaller PDF file.`,
    };
  }

  // 2. MIME Type / File Extension Validation (PDF only)
  const isPdfMime = ALLOWED_RESUME_MIME_TYPES.includes(file.type.toLowerCase());
  const isPdfExtension = file.name.toLowerCase().endsWith('.pdf');

  if (!isPdfMime && !isPdfExtension) {
    return {
      valid: false,
      errorCode: 'INVALID_FILE_TYPE',
      message: 'Invalid file format. Only PDF (.pdf) documents are accepted.',
    };
  }

  return { valid: true };
}
