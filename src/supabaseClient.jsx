import { createClient } from '@supabase/supabase-js';

// WARNING: Hardcoding Supabase credentials is NOT recommended for production environments.
// Please replace these placeholders with your actual Supabase URL and Anonymous Key.
// Consider using environment variables for better security in a real application.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Reduce automatic refresh frequency
    autoRefreshToken: false,
    persistSession: true,
    detectSessionInUrl: false,
    // Increase refresh threshold to reduce frequency
    flowType: 'pkce'
  }
});
