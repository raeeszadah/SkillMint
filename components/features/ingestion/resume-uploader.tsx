'use client';

import { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { validateResumeFile, MAX_RESUME_SIZE_BYTES } from '@/lib/validation/file';

export function ResumeUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSuccess(false);

    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Client-side MAX 2 MB & PDF validation
    const validation = validateResumeFile({
      size: selectedFile.size,
      type: selectedFile.type,
      name: selectedFile.name,
    });

    if (!validation.valid) {
      setError(validation.message || 'Invalid file');
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/v1/ingest/resume', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to upload resume');
      }

      setSuccess(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-btn bg-primary-blue-light text-primary-blue flex items-center justify-center">
          <FileText className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-navy">Resume PDF Upload</h3>
          <p className="text-xs text-navy-muted">Only PDF formats accepted (MAX 2 MB limit)</p>
        </div>
      </div>

      <div className="border-2 border-dashed border-surface-border rounded-card p-6 text-center hover:border-primary-blue transition-colors relative bg-surface-bg/50 mb-4">
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        />
        <Upload className="w-8 h-8 text-navy-muted mx-auto mb-2" />
        {file ? (
          <p className="text-xs font-semibold text-navy">{file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)</p>
        ) : (
          <p className="text-xs text-navy-muted">
            Drag & drop your resume PDF here, or <span className="text-primary-blue font-medium">browse</span>
          </p>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-btn text-xs text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3 mb-4 bg-mint-light border border-mint/30 rounded-btn text-xs text-mint-dark font-medium">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Resume uploaded successfully! Queued for text extraction.</span>
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className="w-full py-2.5 bg-primary-blue hover:bg-primary-blue-dark disabled:opacity-50 text-white text-xs font-medium rounded-btn transition-colors shadow-subtle"
      >
        {uploading ? 'Extracting Resume Signals...' : 'Upload & Parse Resume'}
      </button>
    </div>
  );
}
