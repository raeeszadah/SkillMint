'use client';

import Link from 'next/link';
import { SignInButton, SignUpButton, SignedIn, SignedOut } from '@clerk/nextjs';
import { HeroAnimation } from '@/components/features/animations/hero-animation';
import { ArrowRight, Sparkles, ShieldCheck, DollarSign, TrendingUp, Briefcase } from 'lucide-react';

export function MarketingHero() {
  return (
    <section className="pt-28 pb-16 px-6 text-center max-w-[1200px] mx-auto">
      <HeroAnimation>
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-pill bg-mint-light text-mint-dark text-xs font-semibold mb-6 shadow-subtle border border-mint/20">
          <Sparkles className="w-3.5 h-3.5 text-mint" /> Powered by Gemini RAG & UCIE Cross-Validation
        </div>

        {/* Main Headline */}
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold text-navy max-w-4xl mx-auto leading-tight mb-6 tracking-tight">
          Know Your True Market Salary Value & Exactly How to Increase It
        </h1>

        {/* Supporting Copy */}
        <p className="text-navy-muted text-base sm:text-lg max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
          SkillMint ingests your complete career footprint — Resume PDF (≤2MB), GitHub repos, Portfolio links, and LinkedIn profile — cross-validating them into 1 Unified Career Profile with evidence-backed RAG market intelligence.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <SignedOut>
            <SignUpButton mode="modal">
              <button className="w-full sm:w-auto px-8 py-3.5 bg-primary-blue hover:bg-primary-blue-dark text-white font-medium rounded-btn shadow-md transition-all flex items-center justify-center gap-2 text-xs sm:text-sm">
                Get Started Free <ArrowRight className="w-4 h-4" />
              </button>
            </SignUpButton>
            <a
              href="#how-it-works"
              className="w-full sm:w-auto px-6 py-3.5 bg-white border border-surface-border hover:border-surface-border-strong text-navy font-medium rounded-btn transition-colors text-xs sm:text-sm"
            >
              Explore How SkillMint Works
            </a>
          </SignedOut>

          <SignedIn>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-3.5 bg-primary-blue hover:bg-primary-blue-dark text-white font-medium rounded-btn shadow-md transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              Go to My Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </SignedIn>
        </div>

        {/* Realistic Interactive Dashboard Preview Mockup */}
        <div className="bg-white p-6 rounded-card border border-surface-border shadow-md text-left max-w-4xl mx-auto space-y-4">
          <div className="flex items-center justify-between border-b border-surface-border pb-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="ml-2 font-mono text-[11px] text-navy-muted">
                SkillMint App Workspace — Illustrative Profile Demo
              </span>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-mint-light text-mint-dark flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Corroborated UCIE Profile
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {/* Employability Score */}
            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] font-medium text-navy-muted block mb-1">Employability Score</span>
              <div className="text-2xl font-bold font-mono text-navy">88 / 100</div>
              <span className="text-[10px] font-semibold text-mint-dark">High Market Fit</span>
            </div>

            {/* Salary Intelligence */}
            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] font-medium text-navy-muted block mb-1">Estimated Market Value</span>
              <div className="text-2xl font-bold font-mono text-primary-blue">₹14.5L / yr</div>
              <span className="text-[10px] text-navy-muted">46th Market Percentile</span>
            </div>

            {/* Skill Gap */}
            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] font-medium text-navy-muted block mb-1">Top Skill Gap</span>
              <div className="text-xs font-semibold text-navy truncate">System Architecture</div>
              <span className="text-[10px] font-semibold text-amber-700">+₹3.5L Growth Potential</span>
            </div>

            {/* Opportunity Match */}
            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] font-medium text-navy-muted block mb-1">Top Role Match</span>
              <div className="text-xs font-semibold text-navy truncate">Full Stack Engineer</div>
              <span className="text-[10px] font-semibold text-mint-dark">92% Match Score</span>
            </div>
          </div>
        </div>
      </HeroAnimation>
    </section>
  );
}
