/**
 * Analytics mínima e sem PII (ESPECIFICACAO §12.1, §15).
 *
 * Eventos: só os definidos em §12.1. Nunca enviamos email, nome ou identificadores
 * pessoais — apenas o nome do evento e metadados neutros (id de conteúdo, plano, origem).
 * Respeita o CONSENTIMENTO: se o utilizador recusar, nada sai (nem rede nem endpoint).
 *
 * Destino: se `config.analyticsUrl` estiver definido, POST JSON (fire-and-forget) com um
 * nome de cliente genérico. Caso contrário, só regista via logger em dev. À prova de falhas.
 */
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { config } from '@/constants/config';
import { logger } from '@/lib/logger';

/** Eventos permitidos (§12.1). Tipados para evitar PII acidental. */
export type AnalyticsEvent =
  | { name: 'app_open' }
  | { name: 'onboarding_complete' }
  | { name: 'quote_favorited'; quoteId: string }
  | { name: 'quote_shared'; quoteId: string }
  | { name: 'image_created' }
  | { name: 'paywall_viewed'; origin: string; variant?: string }
  | { name: 'purchase_started'; plan: string }
  | { name: 'purchase_completed'; plan: string }
  | { name: 'purchase_restored' }
  | { name: 'notification_opened'; quoteId?: string };

const CONSENT_KEY = 'analyticsConsent:v1';

interface ConsentState {
  granted: boolean;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setGranted: (granted: boolean) => Promise<void>;
}

/**
 * Consentimento de analytics. Default: concedido para eventos AGREGADOS sem PII
 * (§15 permite medição anónima); o utilizador pode recusar no Perfil a qualquer momento.
 */
export const useAnalyticsConsent = create<ConsentState>((set, get) => ({
  granted: true,
  hydrated: false,
  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const raw = await AsyncStorage.getItem(CONSENT_KEY);
      set({ granted: raw == null ? true : raw === '1', hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
  setGranted: async (granted) => {
    set({ granted });
    try {
      await AsyncStorage.setItem(CONSENT_KEY, granted ? '1' : '0');
    } catch (err) {
      logger.warn('Falha ao guardar consentimento de analytics', err);
    }
  },
}));

/** Regista um evento, se houver consentimento. Nunca lança. */
export function track(event: AnalyticsEvent): void {
  if (!useAnalyticsConsent.getState().granted) return;

  const payload = {
    ...event,
    ts: new Date().toISOString(),
    platform: 'app',
  };
  logger.debug(`analytics: ${event.name}`, payload);

  if (!config.analyticsUrl) return;
  try {
    void fetch(config.analyticsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'DailyFlow-App' },
      body: JSON.stringify(payload),
    }).catch((err) => logger.debug('analytics POST falhou', err));
  } catch (err) {
    logger.debug('analytics exceção', err);
  }
}
