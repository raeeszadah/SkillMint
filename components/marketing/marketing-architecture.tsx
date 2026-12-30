'use client';

import { useState } from 'react';
import { ScrollReveal } from '@/components/features/animations/scroll-reveal';
import {
  UserPlus,
  Link2,
  FileSearch,
  CheckCheck,
  BarChart3,
  Lightbulb,
  Zap,
  ShieldCheck,
  TrendingUp,
  Brain,
  Search,
  Database,
  Cpu,
  DollarSign,
  Map,
  MessageSquare,
  Activity,
  AlertTriangle,
  Briefcase,
  Award,
  CheckCircle2,
} from 'lucide-react';

export function MarketingArchitecture() {
  const [selectedEngine, setSelectedEngine] = useState('ucie');

  const engines = [
    {
      id: 'ucie',
      name: 'Unified Profile Engine (UCIE)',
      status: 'Live',
      icon: <Cpu className="w-5 h-5 text-primary-blue" />,
      description: 'Extracts, normalizes, and corroborates claims across PDF resumes, GitHub repositories, portfolio sites, and LinkedIn URLs into a single verified career profile.',
    },
    {
      id: 'salary',
      name: 'Salary Intelligence Engine',
      status: 'Live',
      icon: <DollarSign className="w-5 h-5 text-mint" />,
      description: 'Calculates market salary percentile distributions and estimates the specific monetary value (+₹3.5L) of closing key technical skill gaps.',
    },
    {
      id: 'skillgap',
      name: 'Skill Gap Intelligence Engine',
      status: 'Live',
      icon: <TrendingUp className="w-5 h-5 text-amber-600" />,
      description: 'Compares your corroborated profile against high-tier market postings to isolate exact missing technical signals.',
    },
    {
      id: 'roadmap',
      name: 'Career Roadmap Generator',
      status: 'Live',
      icon: <Map className="w-5 h-5 text-primary-blue" />,
      description: 'Generates sequenced, actionable 1–12 month milestones linking skill acquisition directly to portfolio projects and target roles.',
    },
    {
      id: 'opportunity',
      name: 'Opportunity Intelligence Engine',
      status: 'Live',
      icon: <Briefcase className="w-5 h-5 text-indigo-600" />,
      description: 'Matches your verified career profile against live market telemetry to calculate exact role fit percentages.',
    },
    {
      id: 'mentor',
      name: 'AI Career Mentor',
      status: 'Interactive Preview',
      icon: <MessageSquare className="w-5 h-5 text-purple-600" />,
      description: 'Profile-aware conversational assistant providing contextual answers based on your verified skills, target role, and market data.',
    },
    {
      id: 'simulator',
      name: 'Career Simulator',
      status: 'Interactive Preview',
      icon: <Activity className="w-5 h-5 text-blue-600" />,
      description: 'Simulates the impact of adding specific skills or certifications on your projected employability score and salary potential.',
    },
    {
      id: 'risk',
      name: 'Career Risk Intelligence',
      status: 'Interactive Preview',
      icon: <AlertTriangle className="w-5 h-5 text-red-600" />,
      description: 'Identifies technology obsolescence risks, declining framework demand, and skill dependency bottlenecks.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 px-6 max-w-[1200px] mx-auto space-y-24">
      {/* SECTION 7: HOW SKILLMINT WORKS (7-STEP USER JOURNEY) */}
      <ScrollReveal>
        <div className="text-center space-y-3 max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold px-3 py-1 rounded-pill bg-mint-light text-mint-dark">
            Simple 7-Step Journey
          </span>
          <h2 className="font-display text-3xl font-semibold text-navy">
            How SkillMint Transforms Your Career Footprint
          </h2>
          <p className="text-xs sm:text-sm text-navy-muted">
            From raw asset submission to actionable career execution in 7 seamless steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { step: '01', title: 'Create Profile', desc: 'Secure sign-up via Clerk authentication.', icon: <UserPlus className="w-4 h-4 text-primary-blue" /> },
            { step: '02', title: 'Connect Assets', desc: 'Upload PDF Resume (≤2MB), GitHub, Portfolio & LinkedIn.', icon: <Link2 className="w-4 h-4 text-primary-blue" /> },
            { step: '03', title: 'Extract & Normalize', desc: 'UCIE extracts and standardizes raw skill claims.', icon: <FileSearch className="w-4 h-4 text-primary-blue" /> },
            { step: '04', title: 'Cross-Analysis', desc: 'Corroborates claims across 2+ distinct sources.', icon: <CheckCheck className="w-4 h-4 text-mint" /> },
            { step: '05', title: 'RAG Market Vector', desc: 'Matches profile against Gemini market embeddings.', icon: <Search className="w-4 h-4 text-primary-blue" /> },
            { step: '06', title: 'Calculate Intelligence', desc: 'Generates Employability Score & Salary Percentile.', icon: <BarChart3 className="w-4 h-4 text-mint" /> },
            { step: '07', title: 'Execute Roadmap', desc: 'Follow structured monthly milestones to reach target tier.', icon: <Zap className="w-4 h-4 text-mint" /> },
          ].map((item) => (
            <div key={item.step} className="bg-white p-5 rounded-card border border-surface-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-navy-muted">{item.step}</span>
                {item.icon}
              </div>
              <h3 className="font-semibold text-navy text-xs">{item.title}</h3>
              <p className="text-[11px] text-navy-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* SECTION 8: THREE INTELLIGENCE PILLARS */}
      <ScrollReveal>
        <div id="pillars" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-semibold text-navy">
              The 3 Pillars of SkillMint Intelligence
            </h2>
            <p className="text-xs sm:text-sm text-navy-muted mt-2">
              Built on three interconnected intelligence pillars to drive objective career decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle space-y-3">
              <div className="w-10 h-10 rounded-btn bg-primary-blue-light text-primary-blue flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-navy text-base">1. Employability Intelligence</h3>
              <p className="text-xs text-navy-muted leading-relaxed">
                Evaluates claim strength, source corroboration count, and repository code quality to output a transparent 0-100 Employability Score.
              </p>
            </div>

            <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle space-y-3">
              <div className="w-10 h-10 rounded-btn bg-mint-light text-mint-dark flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-navy text-base">2. Market Intelligence</h3>
              <p className="text-xs text-navy-muted leading-relaxed">
                Uses RAG vector similarity search against real job postings to estimate market salary percentile curves and hiring demand trends.
              </p>
            </div>

            <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle space-y-3">
              <div className="w-10 h-10 rounded-btn bg-navy-bg text-navy flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-navy text-base">3. AI Decision Support</h3>
              <p className="text-xs text-navy-muted leading-relaxed">
                Transforms raw market data into prioritized skill gap recommendations, milestone timelines, and interactive career simulations.
              </p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 9: UCIE ENGINE PIPELINE DIAGRAM */}
      <ScrollReveal>
        <div id="ucie" className="bg-white p-8 rounded-card border border-surface-border shadow-subtle space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-border pb-6">
            <div>
              <span className="text-xs font-semibold text-primary-blue bg-blue-50 px-2.5 py-1 rounded-pill">
                Core Engine Architecture
              </span>
              <h2 className="font-display text-2xl font-semibold text-navy mt-2">
                Unified Career Intelligence Engine (UCIE)
              </h2>
            </div>
            <span className="text-xs font-mono text-navy-muted">Status: Live Engine v1.2</span>
          </div>

          {/* Visual UCIE Pipeline Blocks */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-surface-bg rounded-btn border border-surface-border text-xs font-semibold text-navy">
                📄 PDF Resume Parser (≤2MB)
              </div>
              <div className="p-3 bg-surface-bg rounded-btn border border-surface-border text-xs font-semibold text-navy">
                🐙 GitHub Commit Analyzer
              </div>
              <div className="p-3 bg-surface-bg rounded-btn border border-surface-border text-xs font-semibold text-navy">
                🌐 Portfolio Site Crawler
              </div>
              <div className="p-3 bg-surface-bg rounded-btn border border-surface-border text-xs font-semibold text-navy">
                💼 LinkedIn Profile Deep-Dive
              </div>
            </div>

            <div className="text-center font-mono text-xs text-navy-muted">↓ Raw Signal Extraction & Standard Schema Normalization</div>

            <div className="p-4 bg-primary-blue-light/30 border border-primary-blue/30 rounded-card text-center space-y-1">
              <h4 className="text-xs font-bold text-primary-blue-dark">UCIE Cross-Source Corroborator & Scorer</h4>
              <p className="text-[11px] text-navy-muted">
                1 Source = 60 pts Baseline | 2 Sources = 85 pts Corroborated | 3+ Sources = 98 pts Fully Corroborated
              </p>
            </div>

            <div className="text-center font-mono text-xs text-navy-muted">↓ Corroborated Unified Career Profile (100% Data Isolation)</div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 11: INTERACTIVE AI ENGINES SELECTOR */}
      <ScrollReveal>
        <div id="intelligence" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-semibold text-navy">
              SkillMint Intelligence Engines
            </h2>
            <p className="text-xs sm:text-sm text-navy-muted mt-2">
              Select any engine to inspect its specific purpose and implementation status.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* List of Engines */}
            <div className="lg:col-span-1 space-y-2">
              {engines.map((eng) => (
                <button
                  key={eng.id}
                  onClick={() => setSelectedEngine(eng.id)}
                  className={`w-full text-left p-3.5 rounded-card border text-xs transition-all flex items-center justify-between ${
                    selectedEngine === eng.id
                      ? 'bg-white border-primary-blue shadow-subtle font-semibold text-navy'
                      : 'bg-surface-bg border-surface-border text-navy-muted hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {eng.icon}
                    <span>{eng.name}</span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-pill font-medium ${
                      eng.status === 'Live' ? 'bg-mint-light text-mint-dark' : 'bg-purple-100 text-purple-700'
                    }`}
                  >
                    {eng.status}
                  </span>
                </button>
              ))}
            </div>

            {/* Engine Detail Card */}
            <div className="lg:col-span-2 bg-white p-6 rounded-card border border-surface-border shadow-subtle flex flex-col justify-between space-y-4">
              {(() => {
                const current = engines.find((e) => e.id === selectedEngine) || engines[0];
                return (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-btn bg-surface-bg flex items-center justify-center">
                            {current.icon}
                          </div>
                          <h3 className="font-semibold text-lg text-navy">{current.name}</h3>
                        </div>
                        <span
                          className={`text-xs px-2.5 py-1 rounded-pill font-semibold ${
                            current.status === 'Live' ? 'bg-mint-light text-mint-dark' : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          {current.status === 'Live' ? '✓ Currently Live Engine' : '🔮 Interactive Preview'}
                        </span>
                      </div>

                      <p className="text-xs text-navy-muted leading-relaxed">{current.description}</p>
                    </div>

                    <div className="p-4 bg-surface-bg rounded-card border border-surface-border text-xs space-y-2">
                      <span className="font-semibold text-navy block">Key Product Capabilities:</span>
                      <ul className="space-y-1 text-navy-muted">
                        <li className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-mint" /> Automated evidence corroboration across 4 asset types
                        </li>
                        <li className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-mint" /> RAG vector matching against live market benchmark corpus
                        </li>
                      </ul>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
