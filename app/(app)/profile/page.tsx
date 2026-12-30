import { ConfidenceBadge } from '@/components/features/ucie/confidence-badge';
import {
  User,
  ShieldCheck,
  Code,
  Briefcase,
  GraduationCap,
  Award,
  FolderGit2,
  FileText,
  GitBranch,
  Globe,
  Linkedin,
  CheckCircle2,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export default function ProfilePage() {
  const claims = [
    {
      id: 'c1',
      category: 'skill',
      name: 'TypeScript & Next.js App Router',
      corroborationCount: 3,
      confidenceScore: 98,
      sources: ['resume', 'github', 'portfolio'],
    },
    {
      id: 'c2',
      category: 'skill',
      name: 'PostgreSQL & pgvector Similarity Search',
      corroborationCount: 3,
      confidenceScore: 98,
      sources: ['resume', 'github', 'portfolio'],
    },
    {
      id: 'c3',
      category: 'role_experience',
      name: 'Senior Full Stack Engineer (3.5 Years)',
      corroborationCount: 2,
      confidenceScore: 85,
      sources: ['resume', 'linkedin'],
    },
    {
      id: 'c4',
      category: 'project',
      name: 'RAG-Driven Career Intelligence Engine',
      corroborationCount: 2,
      confidenceScore: 85,
      sources: ['github', 'portfolio'],
    },
  ];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'skill':
        return <Code className="w-4 h-4 text-primary-blue" />;
      case 'role_experience':
        return <Briefcase className="w-4 h-4 text-navy" />;
      case 'education':
        return <GraduationCap className="w-4 h-4 text-amber-600" />;
      case 'certification':
        return <Award className="w-4 h-4 text-mint" />;
      case 'project':
        return <FolderGit2 className="w-4 h-4 text-indigo-600" />;
      default:
        return <Sparkles className="w-4 h-4 text-primary-blue" />;
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'resume':
        return (
          <span key={source} className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-pill bg-slate-100 text-slate-700 border border-slate-200">
            <FileText className="w-3 h-3 text-red-500" /> Resume PDF
          </span>
        );
      case 'github':
        return (
          <span key={source} className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-pill bg-slate-100 text-slate-800 border border-slate-200">
            <GitBranch className="w-3 h-3 text-slate-900" /> GitHub
          </span>
        );
      case 'portfolio':
        return (
          <span key={source} className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-pill bg-mint-light text-mint-dark border border-mint/20">
            <Globe className="w-3 h-3 text-mint" /> Portfolio Site
          </span>
        );
      case 'linkedin':
        return (
          <span key={source} className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-pill bg-blue-50 text-primary-blue border border-blue-200">
            <Linkedin className="w-3 h-3 text-primary-blue" /> LinkedIn
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-btn bg-primary-blue-light text-primary-blue flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-navy">Unified Career Profile</h1>
            <p className="text-xs text-navy-muted mt-0.5">
              Single source of truth corroborated across your Resume, GitHub, Portfolio, and LinkedIn footprint.
            </p>
          </div>
        </div>
        <ConfidenceBadge score={91.5} corroboratedSourcesCount={3} />
      </div>

      {/* Profile Overview Meta Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-card border border-surface-border shadow-subtle flex items-center gap-3">
          <div className="w-9 h-9 rounded-btn bg-navy-bg text-navy flex items-center justify-center">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-navy-muted font-medium">Primary Role</span>
            <div className="text-xs font-semibold text-navy">Full Stack Engineer</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-card border border-surface-border shadow-subtle flex items-center gap-3">
          <div className="w-9 h-9 rounded-btn bg-mint-light text-mint-dark flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-navy-muted font-medium">Verified Claims</span>
            <div className="text-xs font-semibold text-navy">14 Corroborated Claims</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-card border border-surface-border shadow-subtle flex items-center gap-3">
          <div className="w-9 h-9 rounded-btn bg-primary-blue-light text-primary-blue flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-navy-muted font-medium">Active Ingestion Sources</span>
            <div className="text-xs font-semibold text-navy">3 / 4 Connected</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-card border border-surface-border shadow-subtle flex items-center gap-3">
          <div className="w-9 h-9 rounded-btn bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] text-navy-muted font-medium">UCIE Version</span>
            <div className="text-xs font-semibold text-navy font-mono">v1.2 (Active)</div>
          </div>
        </div>
      </div>

      {/* Corroborated Profile Claims Table */}
      <div className="bg-white rounded-card border border-surface-border shadow-subtle overflow-hidden">
        <div className="p-4 border-b border-surface-border flex items-center justify-between">
          <h3 className="text-xs font-semibold text-navy flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-mint" /> Corroborated Profile Claims & Source Attribution
          </h3>
          <span className="text-[11px] font-mono text-navy-muted">UCIE Engine Sorted</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-bg text-navy-muted border-b border-surface-border font-medium">
              <tr>
                <th className="p-3.5">Claim Category</th>
                <th className="p-3.5">Extracted Claim Name</th>
                <th className="p-3.5">Corroborated Sources</th>
                <th className="p-3.5">Confidence Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {claims.map((c) => (
                <tr key={c.id} className="hover:bg-surface-bg/50 transition-colors">
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(c.category)}
                      <span className="capitalize font-medium text-navy">{c.category.replace('_', ' ')}</span>
                    </div>
                  </td>
                  <td className="p-3.5 font-semibold text-navy">{c.name}</td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {c.sources.map(getSourceIcon)}
                    </div>
                  </td>
                  <td className="p-3.5 font-mono font-medium text-mint-dark">
                    <div className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-mint" />
                      <span>{c.confidenceScore}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
