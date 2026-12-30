import { RoadmapTimeline } from '@/components/features/roadmap-timeline';
import { Map } from 'lucide-react';

export default function RoadmapPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-navy flex items-center gap-2">
          <Map className="w-6 h-6 text-primary-blue" /> Career Roadmap Module
        </h1>
        <p className="text-xs text-navy-muted mt-1">
          Sequenced milestone plan to close your high-impact skill gaps and reach the 75th market salary percentile.
        </p>
      </div>

      <RoadmapTimeline />
    </div>
  );
}
