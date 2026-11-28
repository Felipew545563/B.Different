/**
 * Gate central de Premium (ESPECIFICACAO §9.5).
 * TODO o controlo de funcionalidades passa por aqui — nunca verificações ad-hoc.
 */
import { useEffect } from 'react';
import { create } from 'zustand';
import {
  addEntitlementListener,
  configureRevenueCat,
  getEntitlementStatus,
  getOffers,
  purchase as rcPurchase,
  restorePurchases as rcRestore,
  type EntitlementStatus,
  type PlanOffer,
  type PurchaseResult,
} from '@/lib/revenuecat';
import { getServerEntitlement } from './serverEntitlement';
import { track } from '@/features/analytics/analytics';
import { logger } from '@/lib/logger';
import type { PlanKey } from '@/constants/products';

interface PremiumState {
  isPremium: boolean;
  isLoading: boolean;
  plan: PlanKey | null;
  expiresAt: string | null;
  offers: PlanOffer[];
  purchasing: boolean;
  initialized: boolean;
  initialize: () => Promise<void>;
  refresh: () => Promise<void>;
  loadOffers: () => Promise<void>;
  purchaseOffer: (offer: PlanOffer) => Promise<PurchaseResult>;
  restore: () => Promise<EntitlementStatus>;
}

let unsubscribe: (() => void) | null = null;

const usePremiumStore = create<PremiumState>((set, get) => ({
  isPremium: false,
  isLoading: true,
  plan: null,
  expiresAt: null,
  offers: [],
  purchasing: false,
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;
    set({ isLoading: true, initialized: true });
    try {
      await configureRevenueCat();
      const rc = await getEntitlementStatus();
      const server = await getServerEntitlement(); // fonte de verdade quando há conta
      set({ ...(server ?? rc), isLoading: false });
      unsubscribe?.();
      unsubscribe = addEntitlementListener((s) => set({ ...s }));
      void get().loadOffers();
    } catch (err) {
      logger.error('Falha ao inicializar Premium', err);
      set({ isLoading: false });
    }
  },

  refresh: async () => {
    try {
      const rc = await getEntitlementStatus();
      const server = await getServerEntitlement();
      set({ ...(server ?? rc) });
    } catch (err) {
      logger.error('Falha ao atualizar entitlement', err);
    }
  },

  loadOffers: async () => {
    try {
      set({ offers: await getOffers() });
    } catch (err) {
      logger.error('Falha ao carregar ofertas', err);
    }
  },

  purchaseOffer: async (offer) => {
    set({ purchasing: true });
    track({ name: 'purchase_started', plan: offer.planKey });
    const result = await rcPurchase(offer.pkg);
    if (!result.cancelled && result.error === null) {
      track({ name: 'purchase_completed', plan: result.status.plan ?? offer.planKey });
      set({ ...result.status, purchasing: false });
    } else {
      set({ purchasing: false });
    }
    return result;
  },

  restore: async () => {
    set({ isLoading: true });
    try {
      const status = await rcRestore();
      if (status.isPremium) track({ name: 'purchase_restored' });
      set({ ...status, isLoading: false });
      return status;
    } catch (err) {
      logger.error('Falha ao restaurar compras', err);
      set({ isLoading: false });
      return { isPremium: false, plan: null, expiresAt: null };
    }
  },
}));

/** Hook público. Inicializa automaticamente na primeira utilização. */
export function usePremium() {
  const state = usePremiumStore();
  useEffect(() => {
    void usePremiumStore.getState().initialize();
  }, []);
  return state;
}

export { usePremiumStore };
