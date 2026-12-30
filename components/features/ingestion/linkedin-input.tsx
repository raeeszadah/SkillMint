'use client';

import { useState } from 'react';
import { Linkedin, CheckCircle2, AlertCircle } from 'lucide-react';

export function LinkedInInput() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!url || !url.includes('linkedin.com/in/')) {
      setError('Please enter a valid LinkedIn profile URL (e.g. https://linkedin.com/in/your-handle)');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/ingest/linkedin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to submit LinkedIn link');
      }

      setSuccess(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Submission failed';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-btn bg-blue-100 text-primary-blue flex items-center justify-center">
          <Linkedin className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-navy">LinkedIn Link Deep-Dive</h3>
          <p className="text-xs text-navy-muted">Public profile URL, headline & experience signals</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="url"
          placeholder="https://linkedin.com/in/your-handle"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-surface-bg border border-navy rounded-input text-xs font-mono text-navy focus:outline-none focus:shadow-focus"
        />

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-btn text-xs text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 p-3 bg-mint-light border border-mint/30 rounded-btn text-xs text-mint-dark font-medium">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>LinkedIn profile URL accepted. Career signals extracted.</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!url || submitting}
          className="w-full py-2.5 bg-primary-blue hover:bg-primary-blue-dark disabled:opacity-50 text-white text-xs font-medium rounded-btn transition-colors shadow-subtle"
        >
          {submitting ? 'Analyzing LinkedIn Profile...' : 'Analyze LinkedIn Footprint'}
        </button>
      </form>
    </div>
  );
}
