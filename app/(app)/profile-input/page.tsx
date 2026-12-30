import { ResumeUploader } from '@/components/features/ingestion/resume-uploader';
import { GitHubInput } from '@/components/features/ingestion/github-input';
import { PortfolioInput } from '@/components/features/ingestion/portfolio-input';
import { LinkedInInput } from '@/components/features/ingestion/linkedin-input';

export default function ProfileInputPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-semibold text-navy">Submit Your Career Footprint</h1>
        <p className="text-xs text-navy-muted mt-1">
          Ingest your PDF resume and submitted profile links (GitHub, Portfolio, LinkedIn) to generate your Unified Career Profile with RAG intelligence.
        </p>
      </div>

      {/* Grid of 4 Enabled Ingestion Sources */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ResumeUploader />
        <GitHubInput />
        <PortfolioInput />
        <LinkedInInput />
      </div>
    </div>
  );
}
