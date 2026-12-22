import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

const PLACEHOLDER_TOKENS = [
  'YOUR_PROJECT_REF',
  'YOUR_SUPABASE_ANON_KEY',
  'your-project-id',
  'your-anon-public-key',
];

function isPlaceholder(value: string): boolean {
  if (!value) return true;
  return PLACEHOLDER_TOKENS.some((token) => value.toLowerCase().includes(token.toLowerCase()));
}

export const isSupabaseConfigured =
  !isPlaceholder(rawUrl) &&
  !isPlaceholder(rawAnonKey) &&
  /^https:\/\/.+/i.test(rawUrl);

export class SupabaseNotConfiguredError extends Error {
  readonly code = 'SUPABASE_NOT_CONFIGURED';

  constructor(
    message = 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local and restart the dev server.'
  ) {
    super(message);
    this.name = 'SupabaseNotConfiguredError';
  }
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;
