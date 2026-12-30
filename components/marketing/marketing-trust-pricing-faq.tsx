'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SignUpButton, SignedIn, SignedOut } from '@clerk/nextjs';
import { ScrollReveal } from '@/components/features/animations/scroll-reveal';
import {
  ShieldCheck,
  Lock,
  FileCheck,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export function MarketingTrustPricingFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What is SkillMint?',
      a: 'SkillMint is an AI-powered Career Intelligence Engine that ingests your complete career footprint (PDF Resume ≤2MB, GitHub repos, Portfolio links, and LinkedIn profile) to cross-validate claims into a Unified Profile and match it with RAG market data.',
    },
    {
      q: 'How does SkillMint calculate career intelligence & confidence scores?',
      a: 'SkillMint uses the Unified Career Intelligence Engine (UCIE). Single-source claims establish a 60-point baseline, claims corroborated across 2 sources reach 85 points, and claims corroborated across 3+ sources achieve a 98-point confidence score.',
    },
    {
      q: 'What is UCIE?',
      a: 'UCIE stands for Unified Career Intelligence Engine. It is our core data extraction, standardization, and cross-source claim corroboration engine.',
    },
    {
      q: 'Which career sources can I connect?',
      a: 'You can upload your PDF Resume (strictly ≤ 2 MB file size), submit your GitHub handle or repository URL, submit your live Portfolio URL, and provide your LinkedIn profile URL handle.',
    },
    {
      q: 'How does Salary Intelligence work?',
      a: 'Salary Intelligence uses Gemini AI embeddings and vector similarity search (pgvector) against verified market benchmark data to output statistical salary percentile distributions (10th to 90th percentile).',
    },
    {
      q: 'What is Skill Gap Analysis?',
      a: 'Skill Gap Analysis compares your corroborated profile against high-tier market postings to isolate exact missing technical signals and quantify their potential monetary salary impact (+₹3.5L/yr).',
    },
    {
      q: 'How does the AI Career Mentor work?',
      a: 'The AI Career Mentor is a profile-aware assistant grounded in your verified career claims, target role, and market RAG data, providing context-aware career guidance.',
    },
    {
      q: 'Is SkillMint free to use?',
      a: 'Yes, SkillMint offers a Free Preview tier that allows you to upload career assets, calculate your Employability Score, and preview top skill gaps.',
    },
    {
      q: 'What does the Full Career Intelligence Unlock provide?',
      a: 'The Full Unlock provides full RAG market salary percentile distributions, complete prioritized skill gap matrices, 12-month milestone roadmaps, opportunity matching, and AI Mentor conversations.',
    },
    {
      q: 'How is my private career data handled and secured?',
      a: 'Your data is secured using Clerk authentication and Supabase Row Level Security (RLS) policies ensuring 100% data isolation. Resume files are validated locally (≤2MB) with SSRF checks on all submitted URLs. We never sell raw user data.',
    },
  ];

  return (
    <section className="py-20 px-6 max-w-[1200px] mx-auto space-y-24">
      {/* SECTION 21: SECURITY / PRIVACY / TRUST */}
      <ScrollReveal>
        <div id="trust" className="bg-white p-8 rounded-card border border-surface-border shadow-subtle space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-semibold px-3 py-1 rounded-pill bg-mint-light text-mint-dark inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Enterprise-Grade Trust & Security
            </span>
            <h2 className="font-display text-3xl font-semibold text-navy">
              Your Career Data Deserves Absolute Isolation
            </h2>
            <p className="text-xs sm:text-sm text-navy-muted">
              We describe only verified, implemented security capabilities present in our technical architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            <div className="p-4 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <Lock className="w-5 h-5 text-primary-blue" />
              <h3 className="font-semibold text-navy text-xs">Clerk Authentication</h3>
              <p className="text-[11px] text-navy-muted">
                Managed OAuth & session security with Clerk App proxy matching.
              </p>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <ShieldCheck className="w-5 h-5 text-mint" />
              <h3 className="font-semibold text-navy text-xs">Supabase RLS Isolation</h3>
              <p className="text-[11px] text-navy-muted">
                Row Level Security policies mapping Clerk JWT claims for 100% data isolation.
              </p>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <FileCheck className="w-5 h-5 text-amber-600" />
              <h3 className="font-semibold text-navy text-xs">Local ≤ 2MB File Bounds</h3>
              <p className="text-[11px] text-navy-muted">
                Strict 2MB PDF file size enforcement and MIME verification prior to processing.
              </p>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <Lock className="w-5 h-5 text-indigo-600" />
              <h3 className="font-semibold text-navy text-xs">SSRF URL Protection</h3>
              <p className="text-[11px] text-navy-muted">
                Strict URL validation blocking internal IP ranges and DNS rebinding attacks.
              </p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 22: PRICING MODEL */}
      <ScrollReveal>
        <div id="pricing" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-display text-3xl font-semibold text-navy">Transparent SkillMint Pricing</h2>
            <p className="text-xs sm:text-sm text-navy-muted">
              Start with a free preview of your profile score, or unlock full RAG market intelligence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Preview Card */}
            <div className="bg-white p-8 rounded-card border border-surface-border shadow-subtle flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-pill bg-surface-bg text-navy border border-surface-border">
                  Free Preview
                </span>
                <div>
                  <div className="text-3xl font-bold font-mono text-navy">₹0</div>
                  <span className="text-xs text-navy-muted">Always Free to Start</span>
                </div>
                <ul className="space-y-2.5 text-xs text-navy-muted border-t border-surface-border pt-4">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> Upload PDF Resume (≤2MB limit)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> Submit GitHub & Portfolio links
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> Calculate Employability Score (0-100)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> Preview Top 1 Skill Gap
                  </li>
                </ul>
              </div>

              <SignedOut>
                <SignUpButton mode="modal">
                  <button className="w-full py-3 bg-surface-bg hover:bg-surface-border border border-surface-border text-navy font-semibold text-xs rounded-btn transition-colors">
                    Start Free Preview
                  </button>
                </SignUpButton>
              </SignedOut>
              <SignedIn>
                <Link
                  href="/dashboard"
                  className="w-full text-center py-3 bg-surface-bg hover:bg-surface-border border border-surface-border text-navy font-semibold text-xs rounded-btn transition-colors block"
                >
                  Go to Dashboard
                </Link>
              </SignedIn>
            </div>

            {/* Full Unlock Card */}
            <div className="bg-white p-8 rounded-card border-2 border-primary-blue shadow-md flex flex-col justify-between space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-primary-blue text-white text-[10px] font-bold px-3 py-1 rounded-bl-btn">
                POPULAR
              </div>
              <div className="space-y-4">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-pill bg-primary-blue-light text-primary-blue">
                  Full Intelligence Unlock
                </span>
                <div>
                  <div className="text-3xl font-bold font-mono text-navy">₹999 <span className="text-xs font-normal text-navy-muted">/ report</span></div>
                  <span className="text-xs text-navy-muted">Complete Precision Market Intelligence</span>
                </div>
                <ul className="space-y-2.5 text-xs text-navy-muted border-t border-surface-border pt-4">
                  <li className="flex items-center gap-2 font-medium text-navy">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> Full RAG Salary Percentile Curves
                  </li>
                  <li className="flex items-center gap-2 font-medium text-navy">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> Complete Prioritized Skill Gap Matrix
                  </li>
                  <li className="flex items-center gap-2 font-medium text-navy">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> 12-Month Milestone Career Roadmap
                  </li>
                  <li className="flex items-center gap-2 font-medium text-navy">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> Opportunity Match Telemetry
                  </li>
                  <li className="flex items-center gap-2 font-medium text-navy">
                    <CheckCircle2 className="w-4 h-4 text-mint" /> AI Career Mentor Access
                  </li>
                </ul>
              </div>

              <SignedOut>
                <SignUpButton mode="modal">
                  <button className="w-full py-3 bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold text-xs rounded-btn transition-colors shadow-subtle flex items-center justify-center gap-1.5">
                    Unlock Full Intelligence <ArrowRight className="w-4 h-4" />
                  </button>
                </SignUpButton>
              </SignedOut>
              <SignedIn>
                <Link
                  href="/dashboard"
                  className="w-full text-center py-3 bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold text-xs rounded-btn transition-colors shadow-subtle block"
                >
                  Go to Dashboard
                </Link>
              </SignedIn>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 23: FAQ ACCORDION */}
      <ScrollReveal>
        <div id="faq" className="space-y-6 max-w-3xl mx-auto">
          <div className="text-center space-y-2">
            <h2 className="font-display text-3xl font-semibold text-navy">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-navy-muted">
              Everything you need to know about SkillMint career intelligence.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-card border border-surface-border shadow-subtle overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-4 text-left text-xs font-semibold text-navy flex items-center justify-between gap-4"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-navy-muted transition-transform ${
                      openFaq === idx ? 'rotate-180 text-primary-blue' : ''
                    }`}
                  />
                </button>

                {openFaq === idx && (
                  <div className="px-4 pb-4 text-xs text-navy-muted leading-relaxed border-t border-surface-border pt-3 bg-surface-bg/50">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 24: FINAL CTA */}
      <ScrollReveal>
        <div className="bg-navy text-white p-10 sm:p-14 rounded-card border border-navy-light shadow-md text-center space-y-6 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-pill bg-mint/20 text-mint text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Ready for Precision Career Growth?
          </div>

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-white max-w-2xl mx-auto leading-tight">
            Know Your Career Value. Build What Comes Next.
          </h2>

          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Stop guessing your market salary percentile. Corroborate your Resume, GitHub, and Portfolio into 1 Unified Profile today.
          </p>

          <div className="pt-2">
            <SignedOut>
              <SignUpButton mode="modal">
                <button className="px-8 py-3.5 bg-primary-blue hover:bg-primary-blue-dark text-white font-medium text-xs sm:text-sm rounded-btn shadow-md transition-all inline-flex items-center gap-2">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link
                href="/dashboard"
                className="px-8 py-3.5 bg-primary-blue hover:bg-primary-blue-dark text-white font-medium text-xs sm:text-sm rounded-btn shadow-md transition-all inline-flex items-center gap-2"
              >
                Go to My Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            </SignedIn>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 25: FOOTER */}
      <footer className="bg-white border-t border-surface-border pt-12 pb-8 px-6 -mx-6 -mb-20">
        <div className="max-w-[1200px] mx-auto space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 text-xs">
            {/* Brand Column */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-btn bg-navy text-mint font-bold flex items-center justify-center text-xs">
                  <Sparkles className="w-4 h-4 text-mint" />
                </div>
                <span className="font-display font-semibold text-base text-navy">SkillMint</span>
              </div>
              <p className="text-navy-muted leading-relaxed max-w-sm">
                Precision AI Career Intelligence Engine connecting Resumes, GitHub, Portfolios, and LinkedIn into 1 corroborated Unified Career Profile.
              </p>
              <div className="text-[11px] text-navy-muted">
                Powered by TECORITHAM Research & Gemini AI
              </div>
            </div>

            {/* Links Column 1 */}
            <div className="space-y-2">
              <span className="font-semibold text-navy block">Product</span>
              <a href="#product" className="block text-navy-muted hover:text-primary-blue">Overview</a>
              <a href="#how-it-works" className="block text-navy-muted hover:text-primary-blue">How It Works</a>
              <a href="#ucie" className="block text-navy-muted hover:text-primary-blue">UCIE Engine</a>
              <a href="#intelligence" className="block text-navy-muted hover:text-primary-blue">AI Engines</a>
            </div>

            {/* Links Column 2 */}
            <div className="space-y-2">
              <span className="font-semibold text-navy block">Resources</span>
              <a href="#pricing" className="block text-navy-muted hover:text-primary-blue">Pricing</a>
              <a href="#faq" className="block text-navy-muted hover:text-primary-blue">FAQ</a>
              <a href="#trust" className="block text-navy-muted hover:text-primary-blue">Security & Trust</a>
              <Link href="/profile-input" className="block text-navy-muted hover:text-primary-blue">Profile Input</Link>
            </div>

            {/* Links Column 3 */}
            <div className="space-y-2">
              <span className="font-semibold text-navy block">Legal & Company</span>
              <span className="block text-navy-muted">Privacy Policy</span>
              <span className="block text-navy-muted">Terms of Service</span>
              <span className="block text-navy-muted">TECORITHAM Inc.</span>
            </div>
          </div>

          <div className="border-t border-surface-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-navy-muted">
            <div>© {new Date().getFullYear()} SkillMint by TECORITHAM. All rights reserved.</div>
            <div>Built with Next.js 14 App Router & Clerk Auth.</div>
          </div>
        </div>
      </footer>
    </section>
  );
}
