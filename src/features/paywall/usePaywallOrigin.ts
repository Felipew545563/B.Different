/**
 * Origem do paywall para analytics (ESPECIFICACAO §9.3, §12.1).
 * O chamador define a origem antes de navegar; o paywall lê-a ao abrir. Evita passar
 * query params a uma rota estática (compatível com typedRoutes do expo-router).
 */
import { create } from 'zustand';

interface PaywallOriginState {
  origin: string;
  open: (origin: string) => void;
}

export const usePaywallOrigin = create<PaywallOriginState>((set) => ({
  origin: 'unknown',
  open: (origin) => set({ origin }),
}));

/** Define a origem e devolve a rota do paywall (para usar com router.push). */
export function openPaywall(origin: string): '/paywall' {
  usePaywallOrigin.getState().open(origin);
  return '/paywall';
}
