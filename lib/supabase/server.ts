import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

/**
 * Creates a server-side Supabase client for Server Components and Route Handlers.
 * In production, passes the Clerk auth token in the Authorization header to map to auth.jwt().
 */
export function createServerSupabaseClient(authToken?: string) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: authToken
        ? {
            Authorization: `Bearer ${authToken}`,
          }
        : {},
    },
  });
}
