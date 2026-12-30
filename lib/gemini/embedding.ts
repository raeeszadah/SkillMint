import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || 'placeholder-gemini-key';
const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Generates 768-dimensional vector embedding using gemini-embedding-001 for pgvector storage.
 */
export async function generateGeminiEmbedding(text: string): Promise<number[]> {
  try {
    const model = genAI.getGenerativeModel({ model: 'embedding-001' });
    const result = await model.embedContent(text);
    return result.embedding.values;
  } catch (err) {
    console.error('Failed to generate Gemini embedding:', err);
    // Return mock 768-dimensional zero vector fallback if API key is unconfigured in dev
    return new Array(768).fill(0);
  }
}
