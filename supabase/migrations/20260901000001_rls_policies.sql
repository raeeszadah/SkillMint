-- Enable Row Level Security (RLS) on all user-scoped tables

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_ingestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.github_ingestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_ingestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.linkedin_ingestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.unified_career_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_attributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_outputs ENABLE ROW LEVEL SECURITY;

-- Helper function to extract Clerk User ID from JWT auth claim
CREATE OR REPLACE FUNCTION current_clerk_user_id() 
RETURNS TEXT AS $$
  SELECT NULLIF(current_setting('request.jwt.claims', true)::json->>'sub', '');
$$ LANGUAGE sql STABLE;

-- RLS Policies for users table
CREATE POLICY "Users can view their own user record"
  ON public.users FOR SELECT
  USING (clerk_user_id = current_clerk_user_id());

CREATE POLICY "Users can update their own user record"
  ON public.users FOR UPDATE
  USING (clerk_user_id = current_clerk_user_id());

-- RLS Policies for resume_ingestions table
CREATE POLICY "Users can view their own resume ingestions"
  ON public.resume_ingestions FOR SELECT
  USING (user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id()));

CREATE POLICY "Users can insert their own resume ingestions"
  ON public.resume_ingestions FOR INSERT
  WITH CHECK (user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id()));

CREATE POLICY "Users can delete their own resume ingestions"
  ON public.resume_ingestions FOR DELETE
  USING (user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id()));

-- RLS Policies for github_ingestions table
CREATE POLICY "Users can view their own github ingestions"
  ON public.github_ingestions FOR SELECT
  USING (user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id()));

CREATE POLICY "Users can insert their own github ingestions"
  ON public.github_ingestions FOR INSERT
  WITH CHECK (user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id()));

-- RLS Policies for portfolio_ingestions table
CREATE POLICY "Users can view their own portfolio ingestions"
  ON public.portfolio_ingestions FOR SELECT
  USING (user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id()));

CREATE POLICY "Users can insert their own portfolio ingestions"
  ON public.portfolio_ingestions FOR INSERT
  WITH CHECK (user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id()));

-- RLS Policies for unified_career_profiles table
CREATE POLICY "Users can view their own unified career profile"
  ON public.unified_career_profiles FOR SELECT
  USING (user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id()));

-- RLS Policies for profile_claims table
CREATE POLICY "Users can view their own profile claims"
  ON public.profile_claims FOR SELECT
  USING (profile_id IN (
    SELECT id FROM public.unified_career_profiles 
    WHERE user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id())
  ));

-- RLS Policies for generated_outputs table
CREATE POLICY "Users can view their own generated outputs"
  ON public.generated_outputs FOR SELECT
  USING (profile_id IN (
    SELECT id FROM public.unified_career_profiles 
    WHERE user_id IN (SELECT id FROM public.users WHERE clerk_user_id = current_clerk_user_id())
  ));

-- Market data embeddings table is readable by all authenticated users
ALTER TABLE public.market_data_embeddings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read market data embeddings"
  ON public.market_data_embeddings FOR SELECT
  TO authenticated
  USING (true);
