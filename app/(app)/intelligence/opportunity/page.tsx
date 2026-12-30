import { OpportunityCard } from '@/components/features/opportunity-card';
import { Briefcase } from 'lucide-react';

export default function OpportunityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-navy flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-primary-blue" /> Career Opportunity Intelligence Module
        </h1>
        <p className="text-xs text-navy-muted mt-1">
          Matches your corroborated Unified Career Profile against live market postings and demand telemetry.
        </p>
      </div>

      <OpportunityCard />
    </div>
  );
}
