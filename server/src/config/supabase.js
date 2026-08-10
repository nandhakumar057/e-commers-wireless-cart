import { createClient } from '@supabase/supabase-js';
import { config, supabaseConfigured } from './index.js';

let supabase = null;
// Anon-key client used ONLY for user-facing auth ops (signInWithPassword,
// refreshSession). Kept separate so those calls never swap the service-role
// token on the DB client (which would break RLS-bypassing queries).
let supabaseAuth = null;

if (supabaseConfigured) {
  const baseOptions = {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  };

  // Service-role client — all DB reads/writes go through this (bypasses RLS).
  supabase = createClient(config.supabase.url, config.supabase.serviceRoleKey, baseOptions);

  // Anon-key client — signIn/refresh only. Falls back to the service key if
  // the anon key isn't configured.
  supabaseAuth = createClient(
    config.supabase.url,
    config.supabase.anonKey || config.supabase.serviceRoleKey,
    baseOptions
  );
  console.log('🛢️ Supabase configured (PostgreSQL + Auth)');
} else {
  console.log(
    '🛢️ Supabase credentials missing — set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env\n' +
      '   Get them from Supabase Dashboard → Project Settings → API Keys (Secret key / service_role).'
  );
}

export { supabase, supabaseAuth };
