/**
 * Adaptador AdMob (ESPECIFICACAO §6, §9.1 — publicidade no tier gratuito).
 *
 * O módulo nativo (`react-native-google-mobile-ads`) só existe numa development
 * build (§14.1). No Expo Go não existe, por isso é carregado de forma DEFENSIVA
 * (require protegido): se faltar, `isAdsAvailable` é falso e a app corre sem anúncios.
 *
 * Consentimento: no iOS pedimos ATT (App Tracking Transparency) antes de anúncios
 * personalizados (§15). Se recusado, os anúncios continuam, mas não personalizados.
 */
import { Platform } from 'react-native';
import { config } from '@/constants/config';
import { logger } from './logger';

type AdsModule = typeof import('react-native-google-mobile-ads');
type TrackingModule = typeof import('expo-tracking-transparency');

let RNGMA: AdsModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  RNGMA = require('react-native-google-mobile-ads') as AdsModule;
} catch {
  RNGMA = null; // Expo Go / módulo nativo ausente
}

let Tracking: TrackingModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Tracking = require('expo-tracking-transparency') as TrackingModule;
} catch {
  Tracking = null;
}

/** Verdadeiro só quando o módulo nativo está presente (dev build). */
export const isAdsAvailable = RNGMA != null;

let initialized = false;
let personalized = false;

/**
 * Inicializa o SDK e, no iOS, pede ATT antes de anúncios personalizados.
 * Chamado uma vez no arranque. Idempotente e à prova de falhas.
 */
export async function initializeAds(): Promise<void> {
  if (!RNGMA || initialized) return;
  initialized = true;
  try {
    if (Platform.OS === 'ios' && Tracking) {
      const { status } = await Tracking.requestTrackingPermissionsAsync();
      personalized = status === 'granted';
    } else {
      personalized = true; // Android: gere-se pelo consentimento da store/UMP
    }
    await RNGMA.default().initialize();
    logger.info('AdMob inicializado.');
  } catch (err) {
    logger.warn('Falha ao inicializar AdMob.', err);
  }
}

/** Anúncios personalizados permitidos (ATT concedido)? */
export function arePersonalizedAdsAllowed(): boolean {
  return personalized;
}

/**
 * ID da unidade de banner. Usa a chave configurada; em dev sem chave, o ID de
 * teste oficial da Google. Em produção sem chave devolve null (não mostra nada).
 */
export function getBannerUnitId(): string | null {
  if (!RNGMA) return null;
  const configured =
    Platform.OS === 'ios' ? config.admob.iosBanner : config.admob.androidBanner;
  if (configured) return configured;
  return __DEV__ ? RNGMA.TestIds.BANNER : null;
}

/** Componente nativo `BannerAd` (ou null se indisponível). Consumido por AdBanner. */
export function getBannerComponent(): AdsModule['BannerAd'] | null {
  return RNGMA?.BannerAd ?? null;
}

/** Tamanho de banner adaptativo âncora (ou null). */
export function getAdaptiveBannerSize(): string | null {
  return RNGMA?.BannerAdSize.ANCHORED_ADAPTIVE_BANNER ?? null;
}
