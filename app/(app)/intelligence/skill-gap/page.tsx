import { SkillGapTable } from '@/components/features/intelligence/skill-gap-table';
import { TrendingUp, CheckCircle2 } from 'lucide-react';

export default function SkillGapPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-semibold text-navy flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-mint" /> Skill Gap Analysis Module
        </h1>
        <p className="text-xs text-navy-muted mt-1">
          Identifies technical signals present in high-tier market postings but missing from your Unified Profile.
        </p>
      </div>

      {/* Main Gap Table */}
      <SkillGapTable />

      {/* Verified Skills Card */}
      <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle">
        <h3 className="text-sm font-semibold text-navy mb-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-mint" /> Verified Profile Skills (8 Corroborated)
        </h3>
        <div className="flex flex-wrap gap-2">
          {['TypeScript', 'Next.js', 'React', 'PostgreSQL', 'Zod', 'Tailwind CSS', 'Git', 'REST API'].map((skill) => (
            <span
              key={skill}
              className="px-3 py-1 bg-mint-light text-mint-dark font-medium text-xs rounded-pill border border-mint/20"
            >
              ✓ {skill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
