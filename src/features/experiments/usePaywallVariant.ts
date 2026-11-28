/**
 * A/B simples do paywall (ESPECIFICACAO §12 Fase 8).
 *
 * Atribui UMA variante estável por instalação (persistida), para medir qual converte
 * melhor. A variante é reportada no evento `paywall_viewed`. Sem servidor: atribuição
 * local 50/50. À prova de falhas (fallback 'A').
 */
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { logger } from '@/lib/logger';
import type { PlanKey } from '@/constants/products';

export type PaywallVariant = 'A' | 'B';

const KEY = 'exp:paywall:v1';

interface VariantState {
  variant: PaywallVariant;
  hydrated: boolean;
  hydrate: () => Promise<void>;
}

const useStore = create<VariantState>((set, get) => ({
  variant: 'A',
  hydrated: false,
  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw === 'A' || raw === 'B') {
        set({ variant: raw, hydrated: true });
      } else {
        const assigned: PaywallVariant = Math.random() < 0.5 ? 'A' : 'B';
        set({ variant: assigned, hydrated: true });
        await AsyncStorage.setItem(KEY, assigned);
      }
    } catch (err) {
      logger.warn('Falha ao atribuir variante do paywall', err);
      set({ hydrated: true });
    }
  },
}));

/** Plano pré-selecionado por variante: A destaca o anual; B destaca o vitalício. */
export function defaultPlanFor(variant: PaywallVariant): PlanKey {
  return variant === 'A' ? 'yearly' : 'lifetime';
}

export function usePaywallVariant() {
  const state = useStore();
  useEffect(() => {
    void useStore.getState().hydrate();
  }, []);
  return state;
}
