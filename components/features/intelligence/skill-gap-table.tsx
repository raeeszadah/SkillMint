'use client';

import { TrendingUp, AlertTriangle } from 'lucide-react';

interface GapItem {
  skillName: string;
  impactRating: 'High' | 'Medium' | 'Low';
  salaryDeltaEstimate: string;
  evidence: string;
}

interface SkillGapTableProps {
  gaps?: GapItem[];
}

export function SkillGapTable({
  gaps = [
    {
      skillName: 'System Architecture & Distributed Caching',
      impactRating: 'High',
      salaryDeltaEstimate: '+₹3,50,000 / yr',
      evidence: 'Missing caching layer signals across GitHub repositories and portfolio writeups.',
    },
    {
      skillName: 'Docker & Container Orchestration',
      impactRating: 'Medium',
      salaryDeltaEstimate: '+₹1,80,000 / yr',
      evidence: 'Not corroborated in GitHub repos or Resume PDF.',
    },
  ],
}: SkillGapTableProps) {
  return (
    <div className="bg-white rounded-card border border-surface-border shadow-subtle overflow-hidden">
      <div className="p-4 border-b border-surface-border flex items-center justify-between">
        <h4 className="text-xs font-semibold text-navy flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-mint" /> Prioritized Missing Technical Signals
        </h4>
        <span className="text-[11px] font-mono text-navy-muted">Sorted by Salary Impact</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-bg text-navy-muted border-b border-surface-border font-medium">
            <tr>
              <th className="p-3.5">Missing Skill / Signal</th>
              <th className="p-3.5">Impact Rating</th>
              <th className="p-3.5">Salary Delta Potential</th>
              <th className="p-3.5">Corroboration Evidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {gaps.map((gap) => (
              <tr key={gap.skillName} className="hover:bg-surface-bg/50 transition-colors">
                <td className="p-3.5 font-semibold text-navy">{gap.skillName}</td>
                <td className="p-3.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill text-[11px] font-semibold ${
                      gap.impactRating === 'High'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-primary-blue'
                    }`}
                  >
                    <AlertTriangle className="w-3 h-3" /> {gap.impactRating} Impact
                  </span>
                </td>
                <td className="p-3.5 font-mono font-medium text-mint-dark">{gap.salaryDeltaEstimate}</td>
                <td className="p-3.5 text-navy-muted text-[11px] leading-relaxed">{gap.evidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
