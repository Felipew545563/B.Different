import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Cliente Supabase com SERVICE ROLE — SÓ no servidor (ESPECIFICACAO §5.3, §14.7).
 * Nunca importar isto em código de cliente. Ignora RLS, por isso toda a autorização
 * tem de ser garantida pela autenticação do painel (lib/auth.ts).
 *
 * IMPORTANTE (§10 da spec / regra do painel): este cliente NUNCA deve escrever em
 * `user_entitlements` — o estado Premium vem apenas do RevenueCat/webhook.
 */
export function getAdminClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      'SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY em falta. Preenche admin/.env.',
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
