import { createClient } from '@supabase/supabase-js';

// The Supabase URL + anon key are public by design (protected by Row Level
// Security). They are safe to ship in the static bundle. Override via
// VITE_SUPABASE_* env vars when targeting a different project.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://kibqjztozokohqmhqqqf.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_Eqa20kX-1ZsH4BC9xRmSbg_7iFcjPWo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
