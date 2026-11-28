/**
 * Banner de publicidade (ESPECIFICACAO §9.1).
 *
 * Regras:
 * - Só aparece no tier GRATUITO. Premium nunca vê anúncios.
 * - Só renderiza se o módulo nativo existir (dev build). No Expo Go não quebra.
 * - Respeita o consentimento ATT (anúncios não personalizados se recusado).
 * - Desenhado como estado próprio, nunca deixa "buraco" no layout quando ausente.
 */
import React, { useState } from 'react';
import { View } from 'react-native';
import { usePremium } from '@/features/premium/usePremium';
import {
  arePersonalizedAdsAllowed,
  getAdaptiveBannerSize,
  getBannerComponent,
  getBannerUnitId,
  isAdsAvailable,
} from '@/lib/ads';
import { logger } from '@/lib/logger';
import { useTheme } from '@/theme';

export function AdBanner() {
  const theme = useTheme();
  const { isPremium, isLoading } = usePremium();
  const [failed, setFailed] = useState(false);

  const BannerAd = getBannerComponent();
  const unitId = getBannerUnitId();
  const size = getAdaptiveBannerSize();

  // Premium, módulo ausente, sem unidade, ou falha de carregamento → não ocupa espaço.
  if (isLoading || isPremium || !isAdsAvailable || !BannerAd || !unitId || !size || failed) {
    return null;
  }

  return (
    <View
      accessibilityRole="none"
      style={{ alignItems: 'center', marginTop: theme.spacing.md }}
    >
      <BannerAd
        unitId={unitId}
        size={size}
        requestOptions={{ requestNonPersonalizedAdsOnly: !arePersonalizedAdsAllowed() }}
        onAdFailedToLoad={(err: unknown) => {
          logger.warn('Banner AdMob falhou', err);
          setFailed(true);
        }}
      />
    </View>
  );
}
