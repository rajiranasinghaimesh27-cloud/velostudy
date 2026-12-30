import { createClient } from '@supabase/supabase-js';

const projectRef = 'tsrcyjdavekozvpnzyqy';
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || `https://${projectRef}.supabase.co`;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_WH2r_xgzI7VCrJjfAcSkAA_4AE0b3CY';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const SUPER_ADMIN_EMAIL = 'rajiranasinghaimesh27@gmail.com';
