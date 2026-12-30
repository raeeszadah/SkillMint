import { z } from 'zod';
import { MAX_RESUME_SIZE_BYTES, ALLOWED_RESUME_MIME_TYPES } from './file';
import { validateUrlForSSRF } from './url';

// 1. Ingestion Input Schemas
export const githubIngestSchema = z.object({
  url: z.string().url('Invalid GitHub URL format').refine((val) => {
    const res = validateUrlForSSRF(val);
    return res.valid;
  }, { message: 'Invalid or forbidden URL' }),
});

export const portfolioIngestSchema = z.object({
  url: z.string().url('Invalid Portfolio URL format').refine((val) => {
    const res = validateUrlForSSRF(val);
    return res.valid;
  }, { message: 'Invalid or forbidden URL' }),
});

export const linkedinIngestSchema = z.object({
  url: z.string().url('Invalid LinkedIn URL format').refine((val) => {
    const res = validateUrlForSSRF(val);
    return res.valid;
  }, { message: 'Invalid or forbidden URL' }),
});

// 2. Base Claim Attribution Schema
export const sourceAttributionSchema = z.object({
  sourceType: z.enum(['resume', 'github', 'portfolio', 'linkedin']),
  sourceId: z.string().uuid(),
  confidence: z.number().min(0).max(100),
  extractedAt: z.string().datetime(),
});

// 3. Profile Claim Schema
export const profileClaimSchema = z.object({
  id: z.string().uuid(),
  claimCategory: z.enum(['skill', 'role_experience', 'education', 'project', 'certification']),
  claimName: z.string().min(1),
  claimMetadata: z.record(z.unknown()),
  corroborationCount: z.number().min(1),
  confidenceScore: z.number().min(0).max(100),
  attributions: z.array(sourceAttributionSchema),
});

// 4. Unified Career Profile Schema
export const unifiedCareerProfileSchema = z.object({
  id: z.string().uuid(),
  userId: z.string(),
  version: z.number().int().min(1),
  overallConfidenceScore: z.number().min(0).max(100),
  primaryRoleTitle: z.string(),
  experienceYears: z.number().min(0),
  claims: z.array(profileClaimSchema),
  updatedAt: z.string().datetime(),
});
