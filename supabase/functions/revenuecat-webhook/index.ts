// Edge Function (Deno) — Webhook RevenueCat → user_entitlements (ESPECIFICACAO §9.5).
// Fonte de verdade do servidor para o estado Premium. A app NUNCA escreve aqui.
//
// Deploy:  supabase functions deploy revenuecat-webhook --no-verify-jwt
// Secrets: supabase secrets set REVENUECAT_WEBHOOK_AUTH=...  (e SERVICE_ROLE já existe)
// No RevenueCat (Project > Integrations > Webhooks): URL da função + Authorization header
//   igual a REVENUECAT_WEBHOOK_AUTH.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface RCEvent {
  type: string;
  app_user_id: string;
  product_id?: string;
  expiration_at_ms?: number | null;
}

const PREMIUM_ON = new Set([
  'INITIAL_PURCHASE',
  'RENEWAL',
  'PRODUCT_CHANGE',
  'UNCANCELLATION',
  'SUBSCRIPTION_EXTENDED',
  'CANCELLATION', // mantém acesso até expirar
]);
const PREMIUM_OFF = new Set(['EXPIRATION', 'REFUND', 'SUBSCRIPTION_PAUSED']);

Deno.serve(async (req: Request) => {
  // 1) Autorização do webhook.
  const expected = Deno.env.get('REVENUECAT_WEBHOOK_AUTH');
  const auth = req.headers.get('Authorization');
  if (!expected || auth !== expected) {
    return new Response('Unauthorized', { status: 401 });
  }

  // 2) Parse do evento.
  let event: RCEvent;
  try {
    const body = await req.json();
    event = body.event as RCEvent;
  } catch {
    return new Response('Bad Request', { status: 400 });
  }
  if (!event?.app_user_id) {
    return new Response('OK (no app_user_id)', { status: 200 });
  }

  // 3) Determinar estado Premium.
  const now = Date.now();
  let isPremium = false;
  let expiresAt: string | null = null;

  if (event.type === 'NON_RENEWING_PURCHASE') {
    isPremium = true; // vitalício
  } else if (PREMIUM_OFF.has(event.type)) {
    isPremium = false;
  } else if (event.expiration_at_ms) {
    expiresAt = new Date(event.expiration_at_ms).toISOString();
    isPremium = event.expiration_at_ms > now;
  } else if (PREMIUM_ON.has(event.type)) {
    isPremium = true;
  }

  // 4) Escrever no espelho com service role (ignora RLS).
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { error } = await supabase.from('user_entitlements').upsert(
    {
      user_id: event.app_user_id, // = Supabase user id (definido via Purchases.logIn)
      is_premium: isPremium,
      product_id: event.product_id ?? null,
      expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );

  if (error) {
    // Ex.: app_user_id anónimo (sem conta) — não existe em auth.users. Ignorar com log.
    console.error('upsert user_entitlements falhou', error.message);
    return new Response('OK (upsert skipped)', { status: 200 });
  }

  return new Response('OK', { status: 200 });
});
