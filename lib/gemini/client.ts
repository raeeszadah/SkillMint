import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || 'placeholder-gemini-key';
const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Gets Gemini generative model instance (defaulting to gemini-1.5-flash for speed/cost or gemini-1.5-pro for complex RAG).
 */
export function getGeminiModel(modelName: 'gemini-1.5-flash' | 'gemini-1.5-pro' = 'gemini-1.5-flash') {
  return genAI.getGenerativeModel({ model: modelName });
}
