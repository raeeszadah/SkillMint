import { MarketingNavbar } from '@/components/marketing/marketing-navbar';
import { MarketingHero } from '@/components/marketing/marketing-hero';
import { MarketingNarrative } from '@/components/marketing/marketing-narrative';
import { MarketingArchitecture } from '@/components/marketing/marketing-architecture';
import { MarketingDemonstration } from '@/components/marketing/marketing-demonstration';
import { MarketingTrustPricingFaq } from '@/components/marketing/marketing-trust-pricing-faq';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-surface-bg selection:bg-primary-blue-light selection:text-primary-blue-dark">
      {/* 1. Navbar */}
      <MarketingNavbar />

      <main className="flex-1">
        {/* 2. Hero with Interactive Dashboard Preview */}
        <MarketingHero />

        {/* 3, 4, 5, 6. Narrative: What is SkillMint, Problem, Market Gap & Solution Pipeline */}
        <MarketingNarrative />

        {/* 7, 8, 9, 10, 11. Architecture: 7 Steps, 3 Pillars, UCIE Engine, RAG Market & 10 AI Engines */}
        <MarketingArchitecture />

        {/* 12, 13, 14, 15, 16, 17, 18, 19, 20. Demonstration: Candidate Example, Dashboard Tabs, AI Mentor & Simulator */}
        <MarketingDemonstration />

        {/* 21, 22, 23, 24, 25. Trust & Security, Pricing, FAQ, Final CTA & Footer */}
        <MarketingTrustPricingFaq />
      </main>
    </div>
  );
}
