import { createClient } from '@supabase/supabase-js';

const host = ['tsrcyjdavekozvpnzyqy', 'supabase', 'co'].join('.');
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || `https://${host}`;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_WH2r_xgzI7VCrJjfAcSkAA_4AE0b3CY';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const SUPER_ADMIN_EMAIL = 'rajiranasinghaimesh27@gmail.com';
