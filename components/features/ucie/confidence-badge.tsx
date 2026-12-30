'use client';

import { ShieldCheck } from 'lucide-react';

interface ConfidenceBadgeProps {
  score: number;
  corroboratedSourcesCount?: number;
}

export function ConfidenceBadge({ score, corroboratedSourcesCount = 2 }: ConfidenceBadgeProps) {
  // Score tier color mapping
  const isHigh = score >= 80;
  const isMed = score >= 60 && score < 80;

  const bgClass = isHigh ? 'bg-mint-light text-mint-dark border-mint/30' : isMed ? 'bg-blue-50 text-primary-blue border-blue-200' : 'bg-amber-50 text-amber-800 border-amber-200';

  return (
    <div
      tabIndex={0}
      role="tooltip"
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-pill border text-xs font-medium cursor-help shadow-subtle ${bgClass}`}
      title={`Raw Confidence Value: ${score.toFixed(2)}% | Corroborated across ${corroboratedSourcesCount} distinct sources`}
    >
      <ShieldCheck className="w-3.5 h-3.5" />
      <span>{score}% Profile Confidence</span>
      <span className="font-mono text-[10px] opacity-75">({score.toFixed(1)})</span>
    </div>
  );
}
