import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

/**
 * Creates a browser-side Supabase client factory.
 */
export function createBrowserSupabaseClient() {
  return createClient(supabaseUrl, supabaseAnonKey);
}
