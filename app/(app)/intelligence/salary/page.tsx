import { SalaryRangeChart } from '@/components/features/intelligence/salary-range-chart';
import { DollarSign, AlertCircle, ShieldCheck } from 'lucide-react';

export default function SalaryIntelligencePage() {
  return (
    <div className="space-y-6">
      {/* Module Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-primary-blue" /> Salary Intelligence Module
          </h1>
          <p className="text-xs text-navy-muted mt-1">
            RAG-backed market percentile distribution estimated from your verified Unified Career Profile.
          </p>
        </div>
      </div>

      {/* Recharts Curve Component */}
      <SalaryRangeChart />

      {/* Market Positioning Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-card border border-surface-border shadow-subtle">
          <div className="text-xs text-navy-muted font-medium mb-1">Estimated Current Value</div>
          <div className="text-2xl font-semibold font-mono text-navy">₹14,50,000 / yr</div>
          <div className="text-[11px] text-mint-dark font-medium mt-1">46th Market Percentile</div>
        </div>

        <div className="bg-white p-5 rounded-card border border-surface-border shadow-subtle">
          <div className="text-xs text-navy-muted font-medium mb-1">Target Potential (75th Percentile)</div>
          <div className="text-2xl font-semibold font-mono text-primary-blue">₹19,50,000 / yr</div>
          <div className="text-[11px] text-primary-blue font-medium mt-1">+₹5,00,000 Growth Headroom</div>
        </div>

        <div className="bg-white p-5 rounded-card border border-surface-border shadow-subtle">
          <div className="text-xs text-navy-muted font-medium mb-1">Evidence Corroboration</div>
          <div className="flex items-center gap-1.5 text-xs text-mint-dark font-medium mt-2">
            <ShieldCheck className="w-4 h-4" /> 3 Source Attributions Verified
          </div>
          <p className="text-[11px] text-navy-muted mt-1">Resume PDF + GitHub PRs + Portfolio Site</p>
        </div>
      </div>

      {/* Disclaimers & BR-G2/BR-G3 Framing Banner */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-card text-xs text-blue-900 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-primary-blue flex-shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">PRD Rule Framing Notice:</span> All figures represent statistical market positioning estimates derived from RAG vector similarity search against verified market data, not guaranteed employer offers.
        </p>
      </div>
    </div>
  );
}
