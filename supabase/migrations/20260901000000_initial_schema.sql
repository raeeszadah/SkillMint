-- Enable pgvector and pgcrypto extensions
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Users Table (Synced from Clerk via webhooks)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT UNIQUE NOT NULL,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Resume Ingestion Table (File size constrained to ≤ 2MB)
CREATE TABLE IF NOT EXISTS public.resume_ingestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_size_bytes INT NOT NULL CHECK (file_size_bytes <= 2097152), -- 2 MB hard constraint
  storage_path TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  parsed_data JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. GitHub Ingestion Table
CREATE TABLE IF NOT EXISTS public.github_ingestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  github_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  repository_data JSONB,
  weighted_signals JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Portfolio Ingestion Table
CREATE TABLE IF NOT EXISTS public.portfolio_ingestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  portfolio_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  crawled_data JSONB,
  extracted_signals JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. LinkedIn Ingestion Table (Locked 503 Stub)
CREATE TABLE IF NOT EXISTS public.linkedin_ingestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  linkedin_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'FEATURE_UNAVAILABLE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Unified Career Profile Table
CREATE TABLE IF NOT EXISTS public.unified_career_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  version INT NOT NULL DEFAULT 1,
  overall_confidence_score NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  primary_role_title TEXT,
  experience_years NUMERIC(4,1) DEFAULT 0.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Profile Claims Table
CREATE TABLE IF NOT EXISTS public.profile_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.unified_career_profiles(id) ON DELETE CASCADE,
  claim_category TEXT NOT NULL CHECK (claim_category IN ('skill', 'role_experience', 'education', 'project', 'certification')),
  claim_name TEXT NOT NULL,
  claim_metadata JSONB DEFAULT '{}'::jsonb,
  corroboration_count INT NOT NULL DEFAULT 1,
  confidence_score NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Source Attributions Table
CREATE TABLE IF NOT EXISTS public.source_attributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID NOT NULL REFERENCES public.profile_claims(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('resume', 'github', 'portfolio', 'linkedin')),
  source_id UUID NOT NULL,
  confidence NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  extracted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Market Data Embeddings Table (pgvector 768 dimensions for Gemini gemini-embedding-001)
CREATE TABLE IF NOT EXISTS public.market_data_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id TEXT NOT NULL,
  chunk_index INT NOT NULL,
  chunk_text TEXT NOT NULL,
  role_category TEXT,
  region TEXT,
  experience_level TEXT,
  embedding vector(768), -- Gemini embedding dimension
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for vector similarity search using Cosine Distance
CREATE INDEX IF NOT EXISTS market_data_embeddings_vector_idx 
  ON public.market_data_embeddings 
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- 10. Generated Outputs Caching Table
CREATE TABLE IF NOT EXISTS public.generated_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.unified_career_profiles(id) ON DELETE CASCADE,
  module_name TEXT NOT NULL CHECK (module_name IN ('salary', 'skill-gap', 'roadmap', 'opportunity', 'mentor')),
  prompt_hash TEXT NOT NULL,
  output_data JSONB NOT NULL,
  profile_version_at_generation INT NOT NULL,
  cached_until TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generated_outputs_lookup 
  ON public.generated_outputs (profile_id, module_name, prompt_hash);
