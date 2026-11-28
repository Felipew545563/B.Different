import Constants from 'expo-constants';

/** Configuração lida de app.config.ts → extra (ESPECIFICACAO §14.7). */
type Extra = {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  revenueCatIosKey?: string;
  revenueCatAndroidKey?: string;
  admobIosBanner?: string;
  admobAndroidBanner?: string;
  amazonAffiliateTag?: string;
  analyticsUrl?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

export const config = {
  appName: 'DailyFlow',
  supabaseUrl: extra.supabaseUrl ?? '',
  supabaseAnonKey: extra.supabaseAnonKey ?? '',
  revenueCat: {
    iosKey: extra.revenueCatIosKey ?? '',
    androidKey: extra.revenueCatAndroidKey ?? '',
  },
  // AdMob: unidades de banner por plataforma (Fase 5). Sem chave → usa test IDs em dev.
  admob: {
    iosBanner: extra.admobIosBanner ?? '',
    androidBanner: extra.admobAndroidBanner ?? '',
  },
  // Afiliados (Fase 7) — tag Amazon anexada aos links de livros.
  amazonAffiliateTag: extra.amazonAffiliateTag ?? '',
  // Analytics (Fase 8) — endpoint opcional para eventos sem PII. Vazio = só logger.
  analyticsUrl: extra.analyticsUrl ?? '',
  // Deep links partilhados app↔widget↔watch (Fase 6/9).
  appGroup: 'group.com.dailyflow.app',
  // 4 idiomas suportados (Fase 9 adiciona es/fr aos iniciais pt/en).
  defaultLanguage: 'pt',
  supportedLanguages: ['pt', 'en', 'es', 'fr'] as const,
} as const;

export const isSupabaseConfigured =
  config.supabaseUrl.length > 0 && config.supabaseAnonKey.length > 0;
