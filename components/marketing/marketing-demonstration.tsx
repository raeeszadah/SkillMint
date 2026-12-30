'use client';

import { useState } from 'react';
import { ScrollReveal } from '@/components/features/animations/scroll-reveal';
import { SalaryRangeChart } from '@/components/features/intelligence/salary-range-chart';
import { SkillGapTable } from '@/components/features/intelligence/skill-gap-table';
import { RoadmapTimeline } from '@/components/features/roadmap-timeline';
import { OpportunityCard } from '@/components/features/opportunity-card';
import {
  User,
  ShieldCheck,
  DollarSign,
  TrendingUp,
  Map,
  Briefcase,
  MessageSquare,
  Activity,
  AlertTriangle,
  Send,
  Sparkles,
  CheckCircle2,
  FileText,
  GitBranch,
  Globe,
  Linkedin,
} from 'lucide-react';

export function MarketingDemonstration() {
  const [activeTab, setActiveTab] = useState<'salary' | 'gaps' | 'roadmap' | 'opportunity'>('salary');
  const [mentorInput, setMentorInput] = useState('');
  const [mentorChat, setMentorChat] = useState([
    {
      sender: 'mentor',
      text: 'Hello! I am your AI Career Mentor. Based on your corroborated profile, you have strong Next.js & PostgreSQL skills (88/100 Employability Score). How can I help you reach your 75th percentile salary target (₹19.5L)?',
    },
  ]);

  const [awsSimulated, setAwsSimulated] = useState(false);

  const handleSendMentor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorInput.trim()) return;

    const userMsg = mentorInput;
    setMentorChat((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setMentorInput('');

    setTimeout(() => {
      setMentorChat((prev) => [
        ...prev,
        {
          sender: 'mentor',
          text: `Based on your profile claims: Acquiring "System Architecture & Caching" has the highest estimated salary impact (+₹3.5L/yr), advancing your current 46th percentile position.`,
        },
      ]);
    }, 600);
  };

  return (
    <section className="py-20 px-6 max-w-[1200px] mx-auto space-y-24">
      {/* SECTION 12: REAL CANDIDATE CASE STUDY EXAMPLE */}
      <ScrollReveal>
        <div className="bg-white p-8 rounded-card border border-surface-border shadow-subtle space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-border pb-6">
            <div>
              <span className="text-xs font-semibold text-mint bg-mint-light px-2.5 py-1 rounded-pill">
                Illustrative Candidate Profile Demo
              </span>
              <h2 className="font-display text-2xl font-semibold text-navy mt-2">
                Real Candidate Profile Output — Backend & Full Stack Engineer
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary-blue" />
              <span className="text-xs font-semibold text-navy">Rahul Sharma (3.5 YOE)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] text-navy-muted block mb-1">Employability Score</span>
              <div className="text-2xl font-bold font-mono text-navy">88 / 100</div>
              <span className="text-[10px] text-mint-dark font-semibold">High Employability</span>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] text-navy-muted block mb-1">Current Estimated Value</span>
              <div className="text-2xl font-bold font-mono text-primary-blue">₹14.5L / yr</div>
              <span className="text-[10px] text-navy-muted">46th Market Percentile</span>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] text-navy-muted block mb-1">Top Skill Gap</span>
              <div className="text-xs font-semibold text-navy">System Architecture</div>
              <span className="text-[10px] text-amber-700 font-semibold">+₹3.5L Growth Potential</span>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] text-navy-muted block mb-1">Corroborated Claims</span>
              <div className="text-2xl font-bold font-mono text-mint-dark">14 Verified</div>
              <span className="text-[10px] text-navy-muted">3 Sources Corroborated</span>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 13, 14, 15, 16, 17: INTERACTIVE CAREER DASHBOARD TABS PREVIEW */}
      <ScrollReveal>
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-semibold text-navy">
              Interactive Dashboard Preview
            </h2>
            <p className="text-xs sm:text-sm text-navy-muted mt-2">
              Inspect live output tabs from the actual SkillMint application modules.
            </p>
          </div>

          {/* Tabs Nav Header */}
          <div className="flex flex-wrap justify-center gap-2 bg-surface-bg p-1.5 rounded-card border border-surface-border max-w-2xl mx-auto">
            <button
              onClick={() => setActiveTab('salary')}
              className={`px-4 py-2 rounded-btn text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'salary' ? 'bg-white text-primary-blue shadow-subtle font-semibold' : 'text-navy-muted'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" /> Salary Intelligence
            </button>
            <button
              onClick={() => setActiveTab('gaps')}
              className={`px-4 py-2 rounded-btn text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'gaps' ? 'bg-white text-mint-dark shadow-subtle font-semibold' : 'text-navy-muted'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" /> Skill Gap Matrix
            </button>
            <button
              onClick={() => setActiveTab('roadmap')}
              className={`px-4 py-2 rounded-btn text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'roadmap' ? 'bg-white text-navy shadow-subtle font-semibold' : 'text-navy-muted'
              }`}
            >
              <Map className="w-3.5 h-3.5" /> Career Roadmap
            </button>
            <button
              onClick={() => setActiveTab('opportunity')}
              className={`px-4 py-2 rounded-btn text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'opportunity' ? 'bg-white text-indigo-600 shadow-subtle font-semibold' : 'text-navy-muted'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> Opportunities
            </button>
          </div>

          {/* Active Tab View */}
          <div className="bg-white p-6 rounded-card border border-surface-border shadow-subtle">
            {activeTab === 'salary' && <SalaryRangeChart />}
            {activeTab === 'gaps' && <SkillGapTable />}
            {activeTab === 'roadmap' && <RoadmapTimeline />}
            {activeTab === 'opportunity' && <OpportunityCard />}
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 18: CAREER ASSET OPTIMIZATION SIGNALS */}
      <ScrollReveal>
        <div className="bg-white p-8 rounded-card border border-surface-border shadow-subtle space-y-6">
          <div className="flex items-center justify-between border-b border-surface-border pb-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-navy">
                Asset Optimization & Quality Signals
              </h3>
              <p className="text-xs text-navy-muted mt-0.5">
                Automated quality auditing across all 4 ingested career assets.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-4 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <div className="flex items-center justify-between">
                <FileText className="w-5 h-5 text-red-500" />
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-mint-light text-mint-dark">Implemented</span>
              </div>
              <h4 className="font-semibold text-navy text-xs">PDF Resume Signal</h4>
              <p className="text-[11px] text-navy-muted">ATS readability, ≤2MB file compliance, and keyword density.</p>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <div className="flex items-center justify-between">
                <GitBranch className="w-5 h-5 text-slate-800" />
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-mint-light text-mint-dark">Implemented</span>
              </div>
              <h4 className="font-semibold text-navy text-xs">GitHub Quality Signal</h4>
              <p className="text-[11px] text-navy-muted">Commit frequency, README depth, and repository code quality.</p>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <div className="flex items-center justify-between">
                <Globe className="w-5 h-5 text-mint" />
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-mint-light text-mint-dark">Implemented</span>
              </div>
              <h4 className="font-semibold text-navy text-xs">Portfolio Web Signal</h4>
              <p className="text-[11px] text-navy-muted">Live URL deployment verification and web technology crawl.</p>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border space-y-2">
              <div className="flex items-center justify-between">
                <Linkedin className="w-5 h-5 text-primary-blue" />
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-pill bg-mint-light text-mint-dark">Implemented</span>
              </div>
              <h4 className="font-semibold text-navy text-xs">LinkedIn Footprint</h4>
              <p className="text-[11px] text-navy-muted">Public URL handle extraction & headline career alignment.</p>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 19: AI CAREER MENTOR INTERACTIVE PREVIEW */}
      <ScrollReveal>
        <div className="bg-white p-8 rounded-card border border-surface-border shadow-subtle space-y-6">
          <div className="flex items-center justify-between border-b border-surface-border pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-btn bg-purple-100 text-purple-700 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-navy">AI Career Mentor Interface</h3>
                <p className="text-xs text-navy-muted">Profile-aware conversational assistant grounded in your verified claims.</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-pill bg-purple-100 text-purple-700">
              Interactive Preview
            </span>
          </div>

          <div className="bg-surface-bg p-4 rounded-card border border-surface-border space-y-3 h-60 overflow-y-auto">
            {mentorChat.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 text-xs ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'mentor' && (
                  <div className="w-7 h-7 rounded-pill bg-purple-600 text-white flex items-center justify-center font-bold text-[10px]">
                    AI
                  </div>
                )}
                <div
                  className={`p-3 rounded-card max-w-md ${
                    msg.sender === 'user' ? 'bg-primary-blue text-white' : 'bg-white border border-surface-border text-navy'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendMentor} className="flex gap-2">
            <input
              type="text"
              placeholder="Ask a profile-aware question (e.g. Which skill should I learn next for max salary impact?)"
              value={mentorInput}
              onChange={(e) => setMentorInput(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-surface-bg border border-navy rounded-input text-xs font-sans text-navy focus:outline-none focus:shadow-focus"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-btn transition-colors flex items-center gap-1.5"
            >
              Ask Mentor <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </ScrollReveal>

      {/* SECTION 20: CAREER SIMULATOR & RISK INTELLIGENCE */}
      <ScrollReveal>
        <div className="bg-white p-8 rounded-card border border-surface-border shadow-subtle space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-border pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-btn bg-blue-100 text-blue-700 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-navy">Career Simulator & Risk Intelligence</h3>
                <p className="text-xs text-navy-muted">Simulate adding new skills to observe projected score and salary changes.</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-pill bg-blue-100 text-blue-700">
              Interactive Simulation Matrix
            </span>
          </div>

          {/* Interactive Simulation Toggle */}
          <div className="p-4 bg-surface-bg rounded-card border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-navy block">Simulation Variable: Add &quot;AWS Cloud Architecture&quot;</span>
              <span className="text-[11px] text-navy-muted">Toggle to test impact on employability and salary potential.</span>
            </div>
            <button
              onClick={() => setAwsSimulated(!awsSimulated)}
              className={`px-4 py-2 rounded-btn text-xs font-semibold transition-all ${
                awsSimulated ? 'bg-mint text-white' : 'bg-primary-blue text-white'
              }`}
            >
              {awsSimulated ? '✓ AWS Added (+15% Score)' : '+ Add AWS Skill'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] text-navy-muted block">Projected Employability</span>
              <div className="text-xl font-bold font-mono text-navy mt-1">
                {awsSimulated ? '94 / 100' : '88 / 100'}
              </div>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] text-navy-muted block">Projected Salary Potential</span>
              <div className="text-xl font-bold font-mono text-mint-dark mt-1">
                {awsSimulated ? '₹18,00,000 / yr' : '₹14,50,000 / yr'}
              </div>
            </div>

            <div className="p-4 bg-surface-bg rounded-card border border-surface-border">
              <span className="text-[11px] text-navy-muted block">Technology Risk Assessment</span>
              <div className="text-xs font-semibold text-emerald-700 mt-2 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Low Risk (High Demand Stack)
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
