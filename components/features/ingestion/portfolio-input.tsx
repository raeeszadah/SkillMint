'use client';

import { useState } from 'react';
import { Globe, CheckCircle2, AlertCircle } from 'lucide-react';

export function PortfolioInput() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
      setError('Please enter a valid HTTP or HTTPS portfolio URL');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/ingest/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to submit Portfolio link');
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
        <div className="w-9 h-9 rounded-btn bg-mint-light text-mint-dark flex items-center justify-center">
          <Globe className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-navy">Portfolio Link Crawl</h3>
          <p className="text-xs text-navy-muted">Bounded html parsing & technology signal crawl</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="url"
          placeholder="https://yourportfolio.dev"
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
            <span>Portfolio URL accepted. Crawling website signals.</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!url || submitting}
          className="w-full py-2.5 bg-mint hover:bg-mint-dark disabled:opacity-50 text-white text-xs font-medium rounded-btn transition-colors shadow-subtle"
        >
          {submitting ? 'Crawling Portfolio...' : 'Crawl Portfolio Link'}
        </button>
      </form>
    </div>
  );
}
