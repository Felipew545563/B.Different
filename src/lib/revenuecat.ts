/**
 * Adaptador RevenueCat (ESPECIFICACAO §9.5).
 *
 * O módulo nativo só existe numa development build (§14.1). No Expo Go não existe,
 * por isso é carregado de forma DEFENSIVA (require protegido): se faltar, o gate
 * degrada para "inativo" sem rebentar o arranque da app.
 *
 * Confiança: o SDK decide a UI em tempo real; a fonte de verdade do servidor é o
 * espelho user_entitlements, escrito pelo webhook (ver supabase/functions).
 */
import { Platform } from 'react-native';
import type { CustomerInfo, PurchasesPackage } from 'react-native-purchases';
import { config } from '@/constants/config';
import { ENTITLEMENT_ID, PRODUCT_IDS, type PlanKey } from '@/constants/products';
import { logger } from './logger';

type PurchasesModule = typeof import('react-native-purchases');

let RNP: PurchasesModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  RNP = require('react-native-purchases') as PurchasesModule;
} catch {
  RNP = null; // Expo Go / módulo nativo ausente
}
const Purchases = RNP?.default ?? null;

export interface EntitlementStatus {
  isPremium: boolean;
  plan: PlanKey | null;
  expiresAt: string | null;
}

export interface PlanOffer {
  planKey: PlanKey;
  priceString: string;
  pkg: PurchasesPackage;
}

const INACTIVE: EntitlementStatus = { isPremium: false, plan: null, expiresAt: null };

let configured = false;

function planFromProductId(productId: string): PlanKey | null {
  return (
    (Object.keys(PRODUCT_IDS) as PlanKey[]).find((key) =>
      productId.startsWith(PRODUCT_IDS[key]),
    ) ?? null
  );
}

function mapCustomerInfo(info: CustomerInfo): EntitlementStatus {
  const ent = info.entitlements.active[ENTITLEMENT_ID];
  if (!ent) return INACTIVE;
  return {
    isPremium: true,
    plan: planFromProductId(ent.productIdentifier),
    expiresAt: ent.expirationDate ?? null, // null = vitalício (non-consumable)
  };
}

export async function configureRevenueCat(appUserId?: string): Promise<void> {
  if (configured || !Purchases || !RNP) {
    if (!Purchases) logger.info('RevenueCat indisponível (Expo Go?) — gate Premium inativo.');
    return;
  }
  const apiKey =
    Platform.OS === 'ios' ? config.revenueCat.iosKey : config.revenueCat.androidKey;
  if (!apiKey) {
    logger.info('RevenueCat sem chave — gate Premium inativo.');
    return;
  }
  try {
    if (__DEV__) Purchases.setLogLevel(RNP.LOG_LEVEL.ERROR);
    Purchases.configure({ apiKey, appUserID: appUserId });
    configured = true;
    logger.info('RevenueCat configurado.');
  } catch (err) {
    logger.warn('RevenueCat.configure falhou.', err);
  }
}

export async function getEntitlementStatus(): Promise<EntitlementStatus> {
  if (!configured || !Purchases) return INACTIVE;
  try {
    return mapCustomerInfo(await Purchases.getCustomerInfo());
  } catch (err) {
    logger.error('getCustomerInfo falhou', err);
    return INACTIVE;
  }
}

export async function getOffers(): Promise<PlanOffer[]> {
  if (!configured || !Purchases) return [];
  try {
    const current = (await Purchases.getOfferings()).current;
    if (!current) return [];
    const offers: PlanOffer[] = [];
    for (const pkg of current.availablePackages) {
      const planKey = planFromProductId(pkg.product.identifier);
      if (planKey) offers.push({ planKey, priceString: pkg.product.priceString, pkg });
    }
    return offers;
  } catch (err) {
    logger.error('getOfferings falhou', err);
    return [];
  }
}

export interface PurchaseResult {
  status: EntitlementStatus;
  cancelled: boolean;
  error: string | null;
}

export async function purchase(pkg: PurchasesPackage): Promise<PurchaseResult> {
  if (!configured || !Purchases) {
    return { status: INACTIVE, cancelled: false, error: 'RevenueCat indisponível.' };
  }
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return { status: mapCustomerInfo(customerInfo), cancelled: false, error: null };
  } catch (e) {
    const err = e as { userCancelled?: boolean; message?: string };
    if (err.userCancelled) return { status: INACTIVE, cancelled: true, error: null };
    logger.error('purchasePackage falhou', e);
    return { status: INACTIVE, cancelled: false, error: err.message ?? 'Erro na compra.' };
  }
}

export async function restorePurchases(): Promise<EntitlementStatus> {
  if (!configured || !Purchases) return INACTIVE;
  try {
    return mapCustomerInfo(await Purchases.restorePurchases());
  } catch (err) {
    logger.error('restorePurchases falhou', err);
    return INACTIVE;
  }
}

/** Liga a conta Supabase ao RevenueCat (para o webhook identificar o utilizador). */
export async function identifyUser(appUserId: string): Promise<EntitlementStatus> {
  if (!configured || !Purchases) return INACTIVE;
  try {
    const { customerInfo } = await Purchases.logIn(appUserId);
    return mapCustomerInfo(customerInfo);
  } catch (err) {
    logger.error('Purchases.logIn falhou', err);
    return INACTIVE;
  }
}

export async function logoutUser(): Promise<void> {
  if (!configured || !Purchases) return;
  try {
    await Purchases.logOut();
  } catch (err) {
    logger.warn('Purchases.logOut falhou', err);
  }
}

export function addEntitlementListener(cb: (status: EntitlementStatus) => void): () => void {
  if (!configured || !Purchases) return () => {};
  const listener = (info: CustomerInfo) => cb(mapCustomerInfo(info));
  Purchases.addCustomerInfoUpdateListener(listener);
  return () => Purchases.removeCustomerInfoUpdateListener(listener);
}
