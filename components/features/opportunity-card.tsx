'use client';

import { Briefcase, CheckCircle2, TrendingUp } from 'lucide-react';

interface RoleOpportunity {
  roleTitle: string;
  matchScore: number;
  marketDemandTier: string;
  avgSalaryRange: string;
  keyRequirementsMet: string[];
}

interface OpportunityCardProps {
  opportunities?: RoleOpportunity[];
}

export function OpportunityCard({
  opportunities = [
    {
      roleTitle: 'Full Stack Engineer (Next.js + Postgres)',
      matchScore: 92,
      marketDemandTier: 'Very High',
      avgSalaryRange: '₹14,00,000 - ₹20,00,000',
      keyRequirementsMet: ['Next.js App Router', 'TypeScript', 'Supabase Postgres', 'Zod'],
    },
    {
      roleTitle: 'AI Integration Engineer',
      matchScore: 84,
      marketDemandTier: 'High',
      avgSalaryRange: '₹16,00,000 - ₹24,00,000',
      keyRequirementsMet: ['Gemini API Integration', 'RAG Context Building'],
    },
  ],
}: OpportunityCardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {opportunities.map((opp) => (
        <div key={opp.roleTitle} className="bg-white p-6 rounded-card border border-surface-border shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-btn bg-primary-blue-light text-primary-blue flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-pill bg-mint-light text-mint-dark">
                {opp.matchScore}% Match
              </span>
            </div>
            <h3 className="font-semibold text-base text-navy mb-1">{opp.roleTitle}</h3>
            <p className="text-xs text-navy-muted mb-3 flex items-center gap-1 font-mono">
              <TrendingUp className="w-3.5 h-3.5 text-mint" /> Avg Market Range: {opp.avgSalaryRange}
            </p>

            <div className="space-y-1.5 pt-3 border-t border-surface-border">
              <span className="text-[11px] font-semibold text-navy">Profile Requirements Met:</span>
              <div className="flex flex-wrap gap-1.5">
                {opp.keyRequirementsMet.map((req) => (
                  <span key={req} className="px-2 py-0.5 bg-surface-bg text-navy text-[11px] font-medium rounded-pill border border-surface-border flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-mint" /> {req}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
