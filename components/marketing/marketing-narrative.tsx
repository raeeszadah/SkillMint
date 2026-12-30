'use client';

import { ScrollReveal } from '@/components/features/animations/scroll-reveal';
import {
  FileText,
  GitBranch,
  Globe,
  Linkedin,
  Layers,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Sparkles,
  Database,
  Cpu,
  TrendingUp,
  Map,
} from 'lucide-react';

export function MarketingNarrative() {
  return (
    <section id="product" className="py-20 px-6 max-w-[1200px] mx-auto space-y-24">
      {/* SECTION 3: WHAT IS SKILLMINT? */}
      <ScrollReveal>
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-blue-50 text-primary-blue text-xs font-semibold">
            <Layers className="w-3.5 h-3.5" /> Unified Career Platform
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy">
            One Unified Profile for Your Entire Career Footprint
          </h2>
          <p className="text-navy-muted text-sm sm:text-base leading-relaxed">
            Developers and engineers don&apos;t live on a single PDF. SkillMint connects your 4 core career assets into 1 verified, corroborated Unified Profile backed by AI market intelligence.
          </p>
        </div>

        {/* 4 Asset Source Connections Diagram */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle hover:border-primary-blue/40 transition-colors">
            <div className="w-10 h-10 rounded-btn bg-red-50 text-red-600 flex items-center justify-center mb-4">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-navy text-sm mb-1">PDF Resume</h3>
            <p className="text-navy-muted text-xs leading-relaxed">
              Parsed locally (≤ 2 MB PDF limit) extracting employment history, education, and stated technical stack.
            </p>
          </div>

          <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle hover:border-primary-blue/40 transition-colors">
            <div className="w-10 h-10 rounded-btn bg-slate-100 text-slate-800 flex items-center justify-center mb-4">
              <GitBranch className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-navy text-sm mb-1">GitHub Repositories</h3>
            <p className="text-navy-muted text-xs leading-relaxed">
              Analyzes actual code contributions, commit languages, repository quality, and pull request activity.
            </p>
          </div>

          <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle hover:border-primary-blue/40 transition-colors">
            <div className="w-10 h-10 rounded-btn bg-mint-light text-mint-dark flex items-center justify-center mb-4">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-navy text-sm mb-1">Portfolio Site</h3>
            <p className="text-navy-muted text-xs leading-relaxed">
              Crawls portfolio links to verify deployed project artifacts, web stack implementation, and live URLs.
            </p>
          </div>

          <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle hover:border-primary-blue/40 transition-colors">
            <div className="w-10 h-10 rounded-btn bg-blue-50 text-primary-blue flex items-center justify-center mb-4">
              <Linkedin className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-navy text-sm mb-1">LinkedIn Footprint</h3>
            <p className="text-navy-muted text-xs leading-relaxed">
              Deep-dives public profile URL handles for career trajectory, endorsements, and headline alignment.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 4: THE PROBLEM */}
      <ScrollReveal>
        <div className="bg-white p-8 rounded-card border border-surface-border shadow-subtle">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-pill">
              The Fragmented Career Crisis
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy mt-3">
              Why Traditional Career Guidance Leaves Engineers Stuck
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <div className="w-8 h-8 rounded-btn bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
                01
              </div>
              <h4 className="font-semibold text-navy text-sm">Disconnected Platforms</h4>
              <p className="text-xs text-navy-muted leading-relaxed">
                Your resume lives on PDF, code on GitHub, projects on Vercel, and profile on LinkedIn. No single platform sees the full picture.
              </p>
            </div>

            <div className="p-5 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <div className="w-8 h-8 rounded-btn bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
                02
              </div>
              <h4 className="font-semibold text-navy text-sm">Blind Salary Negotiations</h4>
              <p className="text-xs text-navy-muted leading-relaxed">
                Salary websites display self-reported ranges without accounting for your specific code quality, skill depth, or verified claim confidence.
              </p>
            </div>

            <div className="p-5 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <div className="w-8 h-8 rounded-btn bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
                03
              </div>
              <h4 className="font-semibold text-navy text-sm">Unprioritized Skill Roadmaps</h4>
              <p className="text-xs text-navy-muted leading-relaxed">
                Course platforms push generic certificates rather than telling you the exact 2 technical skills missing for a 75th percentile salary jump.
              </p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 5: MARKET GAP COMPARISON */}
      <ScrollReveal>
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy">
              Single-Purpose Tools vs. SkillMint Connected Journey
            </h2>
            <p className="text-xs sm:text-sm text-navy-muted mt-2">
              Existing tools address isolated problems in silos. SkillMint connects the entire intelligence lifecycle.
            </p>
          </div>

          <div className="bg-white rounded-card border border-surface-border shadow-subtle overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-bg text-navy-muted border-b border-surface-border font-medium">
                  <tr>
                    <th className="p-4">Capability / Feature</th>
                    <th className="p-4">Resume Checkers / ATS</th>
                    <th className="p-4">Salary Aggregators</th>
                    <th className="p-4">Course Sites</th>
                    <th className="p-4 bg-primary-blue-light/50 text-primary-blue font-bold">SkillMint Platform</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border">
                  <tr>
                    <td className="p-4 font-semibold text-navy">Multi-Asset Data Ingestion</td>
                    <td className="p-4 text-navy-muted">Resume PDF Only</td>
                    <td className="p-4 text-navy-muted">Self-Reported Text</td>
                    <td className="p-4 text-navy-muted">None</td>
                    <td className="p-4 bg-primary-blue-light/20 font-bold text-mint-dark flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-mint" /> Resume + GitHub + Portfolio + LinkedIn
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-navy">Cross-Source Claim Verification</td>
                    <td className="p-4 text-red-500"><XCircle className="w-4 h-4" /></td>
                    <td className="p-4 text-red-500"><XCircle className="w-4 h-4" /></td>
                    <td className="p-4 text-red-500"><XCircle className="w-4 h-4" /></td>
                    <td className="p-4 bg-primary-blue-light/20 font-bold text-mint-dark flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-mint" /> UCIE Corroboration Engine
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-navy">RAG Vector Market Matching</td>
                    <td className="p-4 text-red-500"><XCircle className="w-4 h-4" /></td>
                    <td className="p-4 text-navy-muted">Static Averages</td>
                    <td className="p-4 text-red-500"><XCircle className="w-4 h-4" /></td>
                    <td className="p-4 bg-primary-blue-light/20 font-bold text-mint-dark flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-mint" /> Gemini RAG Corpus Search
                    </td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-navy">Sequenced Actionable Roadmap</td>
                    <td className="p-4 text-navy-muted">Generic Advice</td>
                    <td className="p-4 text-red-500"><XCircle className="w-4 h-4" /></td>
                    <td className="p-4 text-navy-muted">Course Catalog</td>
                    <td className="p-4 bg-primary-blue-light/20 font-bold text-mint-dark flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-mint" /> Prioritized Skill & Project Milestones
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 6: THE SKILLMINT SOLUTION PIPELINE */}
      <ScrollReveal>
        <div className="bg-navy text-white p-8 rounded-card border border-navy-light shadow-md space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold text-mint bg-mint/20 px-3 py-1 rounded-pill">
              End-to-End Pipeline
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-3">
              The SkillMint Intelligence Solution Architecture
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-center text-center">
            {/* Step 1 */}
            <div className="p-4 bg-navy-light rounded-card border border-navy-muted space-y-1">
              <Database className="w-6 h-6 text-mint mx-auto mb-2" />
              <div className="text-xs font-semibold text-white">1. Career Assets</div>
              <div className="text-[10px] text-slate-300">Resume, GitHub, Portfolio, LinkedIn</div>
            </div>

            <ArrowRight className="hidden sm:block w-5 h-5 text-mint mx-auto" />

            {/* Step 2 */}
            <div className="p-4 bg-navy-light rounded-card border border-navy-muted space-y-1">
              <Cpu className="w-6 h-6 text-primary-blue mx-auto mb-2" />
              <div className="text-xs font-semibold text-white">2. UCIE Engine</div>
              <div className="text-[10px] text-slate-300">Normalize & Corroborate</div>
            </div>

            <ArrowRight className="hidden sm:block w-5 h-5 text-mint mx-auto" />

            {/* Step 3 */}
            <div className="p-4 bg-navy-light rounded-card border border-navy-muted space-y-1">
              <TrendingUp className="w-6 h-6 text-mint mx-auto mb-2" />
              <div className="text-xs font-semibold text-white">3. RAG Intelligence</div>
              <div className="text-[10px] text-slate-300">Gemini Market Valuation</div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
