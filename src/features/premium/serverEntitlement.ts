/**
 * Lê o espelho user_entitlements (fonte de verdade do servidor — ESPECIFICACAO §9.5).
 * Escrito pelo webhook do RevenueCat; a app só lê (RLS: entitlements_read_own).
 */
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/constants/config';
import { PRODUCT_IDS, type PlanKey } from '@/constants/products';
import { logger } from '@/lib/logger';
import type { EntitlementStatus } from '@/lib/revenuecat';

function planFromProductId(productId: string | null): PlanKey | null {
  if (!productId) return null;
  return (
    (Object.keys(PRODUCT_IDS) as PlanKey[]).find((k) =>
      productId.startsWith(PRODUCT_IDS[k]),
    ) ?? null
  );
}

export async function getServerEntitlement(): Promise<EntitlementStatus | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return null;

    const { data, error } = await supabase
      .from('user_entitlements')
      .select('is_premium,product_id,expires_at')
      .eq('user_id', session.user.id)
      .maybeSingle();
    if (error || !data) return null;

    return {
      isPremium: data.is_premium,
      plan: planFromProductId(data.product_id),
      expiresAt: data.expires_at,
    };
  } catch (err) {
    logger.warn('getServerEntitlement falhou', err);
    return null;
  }
}
