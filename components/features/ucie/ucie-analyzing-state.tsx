'use client';

import { Sparkles, RefreshCw } from 'lucide-react';

interface UCIEAnalyzingStateProps {
  analyzing?: boolean;
}

export function UCIEAnalyzingState({ analyzing = true }: UCIEAnalyzingStateProps) {
  if (!analyzing) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-primary-blue-light/60 border border-primary-blue/30 p-4 rounded-card flex items-center justify-between shadow-subtle mb-6 animate-pulse"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-pill bg-primary-blue text-white flex items-center justify-center animate-spin">
          <RefreshCw className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-xs font-semibold text-primary-blue-dark flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-primary-blue" /> UCIE Engine Analyzing Career Footprint...
          </h4>
          <p className="text-[11px] text-navy-muted mt-0.5">
            Cross-validating claims across Resume PDF, GitHub API, and Portfolio links into 1 Unified Career Profile.
          </p>
        </div>
      </div>

      <div className="hidden sm:block text-[11px] font-mono text-primary-blue-dark bg-white/80 px-2.5 py-1 rounded-pill border border-primary-blue/20">
        Status: Corroborating Signals
      </div>
    </div>
  );
}
