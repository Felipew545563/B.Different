import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { config, isSupabaseConfigured } from '@/constants/config';
import { logger } from './logger';

if (!isSupabaseConfigured) {
  logger.warn(
    'Supabase não configurado (.env em falta). A app funciona em modo visitante com dados locais.',
  );
}

/**
 * Cliente Supabase (ESPECIFICACAO §2). Apenas a anon key — NUNCA a service_role.
 * Tokens de sessão persistidos; auth tratada automaticamente.
 */
export const supabase = createClient(
  config.supabaseUrl || 'https://placeholder.supabase.co',
  config.supabaseAnonKey || 'public-anon-placeholder',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);
