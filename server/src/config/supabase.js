import { createClient } from '@supabase/supabase-js';
import { config, supabaseConfigured } from './index.js';

let supabase = null;
// Anon-key client used ONLY for user-facing auth ops (signInWithPassword,
// refreshSession). Kept separate so those calls never swap the service-role
// token on the DB client (which would break RLS-bypassing queries).
let supabaseAuth = null;

const baseOptions = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
};

/**
 * Lightweight probe that detects whether a key is accepted by this project's
 * Auth service. signInWithPassword with a bogus account returns either
 * "Invalid API key" (key doesn't belong to the project) or "Invalid login
 * credentials" (key is valid — the account just doesn't exist).
 */
const isKeyValid = async (key) => {
  if (!key) return false;
  try {
    const client = createClient(config.supabase.url, key, baseOptions);
    const { error } = await client.auth.signInWithPassword({
      email: 'probe@invalid.test',
      password: 'probe-invalid',
    });
    return !error || !/invalid api key/i.test(error.message || '');
  } catch {
    return false;
  }
};

if (supabaseConfigured) {
  // Primary client — all DB reads/writes go through this. Prefers the
  // service_role key (bypasses RLS); falls back to the anon key so the app
  // boots and public reads work even before the secret key is added.
  const dbKey = config.supabase.serviceRoleKey || config.supabase.anonKey;
  supabase = createClient(config.supabase.url, dbKey, baseOptions);

  // Anon-key client — signIn/refresh only. Falls back to the service key if
  // the anon key isn't configured OR is stale/invalid (e.g. copied from a
  // different Supabase project), so login keeps working.
  let authKey = config.supabase.anonKey || config.supabase.serviceRoleKey;
  if (config.supabase.anonKey && config.supabase.serviceRoleKey) {
    const anonOk = await isKeyValid(config.supabase.anonKey);
    if (!anonOk) {
      console.log(
        '⚠️  SUPABASE_ANON_KEY is invalid for this project — falling back to the service_role key for auth.'
      );
      authKey = config.supabase.serviceRoleKey;
    }
  }
  supabaseAuth = createClient(config.supabase.url, authKey, baseOptions);

  if (config.supabase.serviceRoleKey) {
    console.log('🛢️ Supabase configured (PostgreSQL + Auth)');
  } else {
    console.log(
      '🛢️ Supabase connected with anon key — public reads work, but auth/register and writes\n' +
        '   need SUPABASE_SERVICE_ROLE_KEY (Dashboard → Project Settings → API Keys → service_role).'
    );
  }
} else {
  console.log(
    '🛢️ Supabase credentials missing — set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env\n' +
      '   Get them from Supabase Dashboard → Project Settings → API Keys (Secret key / service_role).'
  );
}

export { supabase, supabaseAuth };
