/**
 * Produtos e entitlement (ESPECIFICACAO §9.2).
 * O entitlement 'premium' é concedido por qualquer um dos três produtos.
 */
export const ENTITLEMENT_ID = 'premium' as const;

export const PRODUCT_IDS = {
  monthly: 'premium_monthly',
  yearly: 'premium_yearly',
  lifetime: 'premium_lifetime',
} as const;

export type PlanKey = keyof typeof PRODUCT_IDS;
export type ProductId = (typeof PRODUCT_IDS)[PlanKey];
