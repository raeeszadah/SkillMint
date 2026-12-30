import Link from 'next/link';
import { ConfidenceBadge } from '@/components/features/ucie/confidence-badge';
import { UCIEAnalyzingState } from '@/components/features/ucie/ucie-analyzing-state';
import { DollarSign, TrendingUp, Map, Briefcase, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-card border border-surface-border shadow-subtle">
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Career Intelligence Dashboard</h1>
          <p className="text-xs text-navy-muted mt-1">
            One Unified Engine providing evidence-backed salary positioning, skill gaps, and market roadmaps.
          </p>
        </div>
        <ConfidenceBadge score={88.5} corroboratedSourcesCount={3} />
      </div>

      {/* UCIE Analyzing Pulsing Banner */}
      <UCIEAnalyzingState analyzing={true} />

      {/* 4 Intelligence Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Module 1: Salary Intelligence */}
        <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-btn bg-primary-blue-light text-primary-blue flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-pill bg-mint-light text-mint-dark">
                46th Percentile
              </span>
            </div>
            <h3 className="font-semibold text-lg text-navy mb-1">Salary Intelligence</h3>
            <p className="text-xs text-navy-muted mb-4">
              Estimated market distribution: <span className="font-mono font-medium text-navy">₹14.5L / yr</span> (Range ₹9.0L – ₹24.0L).
            </p>
          </div>
          <Link
            href="/intelligence/salary"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-blue hover:text-primary-blue-dark transition-colors"
          >
            View Salary Percentile Chart <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Module 2: Skill Gap Analysis */}
        <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-btn bg-mint-light text-mint-dark flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-pill bg-amber-100 text-amber-800">
                2 Key Gaps
              </span>
            </div>
            <h3 className="font-semibold text-lg text-navy mb-1">Skill Gap Analysis</h3>
            <p className="text-xs text-navy-muted mb-4">
              High impact gap: <span className="font-medium text-navy">System Architecture & Caching</span> (+₹3.5L potential).
            </p>
          </div>
          <Link
            href="/intelligence/skill-gap"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-blue hover:text-primary-blue-dark transition-colors"
          >
            View Prioritized Skill Gaps <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Module 3: Career Roadmap */}
        <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-btn bg-navy-bg text-navy flex items-center justify-center">
                <Map className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-pill bg-blue-100 text-primary-blue">
                12 Month Horizon
              </span>
            </div>
            <h3 className="font-semibold text-lg text-navy mb-1">Career Roadmap</h3>
            <p className="text-xs text-navy-muted mb-4">
              Next Milestone: <span className="font-medium text-navy">Master Advanced Indexing & Vector Search</span> (Months 1–3).
            </p>
          </div>
          <Link
            href="/intelligence/roadmap"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-blue hover:text-primary-blue-dark transition-colors"
          >
            View Milestone Timeline <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Module 4: Career Opportunity Intelligence */}
        <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-btn bg-primary-blue-light text-primary-blue flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-pill bg-mint-light text-mint-dark">
                92% Match Score
              </span>
            </div>
            <h3 className="font-semibold text-lg text-navy mb-1">Opportunity Intelligence</h3>
            <p className="text-xs text-navy-muted mb-4">
              Top Role Match: <span className="font-medium text-navy">Full Stack Engineer (Next.js + Postgres)</span>.
            </p>
          </div>
          <Link
            href="/intelligence/opportunity"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-blue hover:text-primary-blue-dark transition-colors"
          >
            View Matched Roles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
