'use client';

import { CheckCircle2, Clock } from 'lucide-react';

interface Milestone {
  order: number;
  title: string;
  timeframe: string;
  description: string;
  actions: string[];
}

interface RoadmapTimelineProps {
  milestones?: Milestone[];
}

export function RoadmapTimeline({
  milestones = [
    {
      order: 1,
      title: 'Master Advanced Database Indexing & Vector Search',
      timeframe: 'Months 1 – 3',
      description: 'Build production project demonstrating pgvector similarity search & RAG optimizations.',
      actions: ['Complete pgvector hands-on project', 'Publish repository with benchmark results'],
    },
    {
      order: 2,
      title: 'Containerization & CI/CD Pipeline Mastery',
      timeframe: 'Months 4 – 6',
      description: 'Implement GitHub Actions deployment pipelines for Next.js and Supabase.',
      actions: ['Add Dockerfile to personal projects', 'Configure automated PR test workflows'],
    },
  ],
}: RoadmapTimelineProps) {
  return (
    <div className="space-y-4">
      {milestones.map((m) => (
        <div key={m.order} className="bg-white p-6 rounded-card border border-surface-border shadow-subtle flex gap-4">
          <div className="w-8 h-8 rounded-pill bg-primary-blue text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
            {m.order}
          </div>
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-navy">{m.title}</h4>
              <span className="text-xs font-mono font-medium text-primary-blue flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {m.timeframe}
              </span>
            </div>
            <p className="text-xs text-navy-muted">{m.description}</p>
            <div className="pt-2 border-t border-surface-border space-y-1">
              <span className="text-[11px] font-semibold text-navy">Recommended Action Items:</span>
              <ul className="space-y-1">
                {m.actions.map((act) => (
                  <li key={act} className="text-xs text-navy flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-mint" /> {act}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
