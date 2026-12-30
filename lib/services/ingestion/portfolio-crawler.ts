import { RawSignal } from '../ucie/normalizer';

export interface PortfolioCrawlResult {
  title: string;
  extractedTechnologies: string[];
  signals: RawSignal[];
}

/**
 * Bounded portfolio crawler extracting signals from portfolio links.
 */
export async function crawlPortfolioSignals(portfolioUrl: string, ingestionId: string): Promise<PortfolioCrawlResult> {
  const extractedAt = new Date().toISOString();

  // Mock extracted portfolio technologies
  const extractedTechnologies = ['React', 'Next.js', 'Tailwind CSS', 'System Architecture'];

  const signals: RawSignal[] = extractedTechnologies.map((tech) => ({
    sourceType: 'portfolio',
    sourceId: ingestionId,
    category: 'skill',
    name: tech,
    metadata: { sourceUrl: portfolioUrl },
    extractedAt,
  }));

  return {
    title: 'Developer Portfolio',
    extractedTechnologies,
    signals,
  };
}
