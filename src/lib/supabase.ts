import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const STORAGE_CFG_KEY = 'ash_supabase_runtime_config';

export interface SupabaseRuntimeConfig {
  url: string;
  anonKey: string;
}

export function getSupabaseConfig(): SupabaseRuntimeConfig {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey };
  }

  try {
    const raw = localStorage.getItem(STORAGE_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseRuntimeConfig>;
      if (parsed.url && parsed.anonKey) {
        return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
      }
    }
  } catch {
    // ignore malformed runtime storage
  }

  return { url: '', anonKey: '' };
}

let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey || !url.startsWith('http')) {
    cachedClient = null;
    cachedSignature = '';
    return null;
  }

  const sig = `${url}|${anonKey}`;
  if (cachedClient && cachedSignature === sig) {
    return cachedClient;
  }

  cachedClient = createClient(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      storageKey: 'ash_supabase_session',
    },
    realtime: {
      params: { eventsPerSecond: 10 },
    },
  });
  cachedSignature = sig;
  return cachedClient;
}

export function saveSupabaseRuntimeConfig(url: string, anonKey: string): SupabaseClient | null {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  const cleanKey = anonKey.trim();
  localStorage.setItem(STORAGE_CFG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
  cachedClient = null;
  cachedSignature = '';
  return getSupabaseClient();
}

export function clearSupabaseRuntimeConfig(): void {
  localStorage.removeItem(STORAGE_CFG_KEY);
  cachedClient = null;
  cachedSignature = '';
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseConfig();
  return Boolean(url && anonKey && url.startsWith('http'));
}
