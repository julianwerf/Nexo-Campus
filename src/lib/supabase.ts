import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

const hasValidUrl =
  supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://');

export const isSupabaseConfigured = Boolean(
  hasValidUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('tu-proyecto.supabase.co') &&
    !supabaseAnonKey.includes('tu-supabase-anon-key'),
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Faltan las variables de entorno VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para conectar con Supabase.',
    );
  }
  return supabase;
}

export function createEphemeralSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Faltan las variables de entorno VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para conectar con Supabase.',
    );
  }
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
