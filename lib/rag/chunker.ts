export interface DocumentChunk {
  documentId: string;
  chunkIndex: number;
  chunkText: string;
  tokenCount: number;
  metadata?: Record<string, unknown>;
}

/**
 * Splits market data documents into token-bounded chunks (500-1000 tokens) with overlap.
 */
export function chunkMarketDocument(
  documentId: string,
  text: string,
  targetChunkSize = 750,
  overlap = 100,
  metadata: Record<string, unknown> = {}
): DocumentChunk[] {
  if (!text || typeof text !== 'string') return [];

  // Approximate words to tokens ratio (~1.3 tokens per word)
  const words = text.split(/\s+/);
  const wordsPerChunk = Math.floor(targetChunkSize / 1.3);
  const wordsOverlap = Math.floor(overlap / 1.3);

  const chunks: DocumentChunk[] = [];
  let chunkIndex = 0;
  let start = 0;

  while (start < words.length) {
    const end = Math.min(words.length, start + wordsPerChunk);
    const chunkWords = words.slice(start, end);
    const chunkText = chunkWords.join(' ');

    if (chunkText.trim().length > 0) {
      chunks.push({
        documentId,
        chunkIndex,
        chunkText,
        tokenCount: Math.round(chunkWords.length * 1.3),
        metadata,
      });
      chunkIndex++;
    }

    if (end === words.length) break;
    start += wordsPerChunk - wordsOverlap;
  }

  return chunks;
}
