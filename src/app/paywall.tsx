import React, { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, Card, Screen, Text } from '@/components/ui';
import { usePremium } from '@/features/premium/usePremium';
import { defaultPlanFor, usePaywallVariant } from '@/features/experiments/usePaywallVariant';
import { usePaywallOrigin } from '@/features/paywall/usePaywallOrigin';
import { track } from '@/features/analytics/analytics';
import { config } from '@/constants/config';
import type { PlanKey } from '@/constants/products';
import { useTheme } from '@/theme';

/**
 * Preços de EXIBIÇÃO de recurso (ESPECIFICACAO §9.3). São usados apenas quando o
 * RevenueCat ainda não devolveu ofertas (ex.: Expo Go / sem config). Com ofertas
 * reais, o preço mostrado é SEMPRE o localizado da loja (offer.priceString).
 */
const FALLBACK: Record<PlanKey, { price: string; note?: string }> = {
  monthly: { price: '3,99 €' },
  yearly: { price: '24,99 €', note: '≈ 2,08 €/mês' },
  lifetime: { price: '49,99 €' },
};

const BENEFITS = [
  'Sem anúncios',
  'Todas as categorias e frases',
  'Notificações ilimitadas',
  'Fotos de fundo e personalização',
  'Pesquisa avançada',
];

const ORDER: PlanKey[] = ['yearly', 'monthly', 'lifetime'];

export default function PaywallScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { offers, purchasing, purchaseOffer, restore } = usePremium();
  const origin = usePaywallOrigin((s) => s.origin);
  const { variant, hydrated } = usePaywallVariant();
  const [selected, setSelected] = useState<PlanKey>('yearly');
  const [touched, setTouched] = useState(false);

  // A/B (Fase 8): plano pré-selecionado por variante, até o utilizador tocar.
  useEffect(() => {
    if (hydrated && !touched) setSelected(defaultPlanFor(variant));
  }, [hydrated, variant, touched]);

  // paywall_viewed com origem e variante (§12.1), uma vez por abertura.
  useEffect(() => {
    if (hydrated) track({ name: 'paywall_viewed', origin, variant });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const selectPlan = (key: PlanKey) => {
    setTouched(true);
    setSelected(key);
  };

  const periodLabel = (key: PlanKey) =>
    key === 'monthly'
      ? t('paywall.perMonth')
      : key === 'yearly'
        ? t('paywall.perYear')
        : t('paywall.oneTime');

  const onContinue = async () => {
    const offer = offers.find((o) => o.planKey === selected);
    if (!offer) {
      Alert.alert(
        config.appName,
        'Compras indisponíveis aqui. Precisam de uma development build com os produtos configurados nas lojas e no RevenueCat (§9.6).',
      );
      return;
    }
    const result = await purchaseOffer(offer);
    if (result.cancelled) return;
    if (result.error) {
      Alert.alert(config.appName, result.error);
      return;
    }
    if (result.status.isPremium) {
      Alert.alert(config.appName, t('profile.premiumActive'));
      router.back();
    }
  };

  const onRestore = async () => {
    const status = await restore();
    Alert.alert(
      config.appName,
      status.isPremium ? t('profile.premiumActive') : t('premium.lockedDescription'),
    );
  };

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('paywall.close')}
          onPress={() => router.back()}
          hitSlop={10}
        >
          <X size={24} color={theme.colors.textSecondary} />
        </Pressable>
      </View>

      <Text variant="title" style={{ marginTop: theme.spacing.sm }}>
        {t('paywall.title')}
      </Text>
      <Text variant="body" color="textSecondary" style={{ marginTop: theme.spacing.xs }}>
        {t('paywall.subtitle')}
      </Text>

      <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
        {BENEFITS.map((b) => (
          <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <Check size={18} color={theme.colors.primary} />
            <Text variant="body">{b}</Text>
          </View>
        ))}
      </View>

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
        {ORDER.map((key) => {
          const offer = offers.find((o) => o.planKey === key);
          const price = offer?.priceString ?? FALLBACK[key].price;
          const isSel = selected === key;
          return (
            <Pressable key={key} onPress={() => selectPlan(key)}>
              <Card
                style={{
                  borderColor: isSel ? theme.colors.primary : theme.colors.border,
                  borderWidth: isSel ? 2 : 1,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <Text variant="bodyStrong">{t(`paywall.${key}`)}</Text>
                    {key === 'yearly' ? (
                      <Text variant="caption" color="primary">
                        {t('paywall.mostPopular')}
                      </Text>
                    ) : null}
                    {FALLBACK[key].note ? (
                      <Text variant="caption" color="textSecondary">
                        {FALLBACK[key].note}
                      </Text>
                    ) : null}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text variant="bodyStrong">{price}</Text>
                    <Text variant="caption" color="textSecondary">
                      {periodLabel(key)}
                    </Text>
                  </View>
                </View>
              </Card>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: theme.spacing.xl }}>
        <Button title={t('paywall.cta')} loading={purchasing} onPress={onContinue} />
      </View>

      <Text variant="caption" color="textSecondary" align="center" style={{ marginTop: theme.spacing.md }}>
        {t('paywall.autoRenew')}
      </Text>

      <View style={{ marginTop: theme.spacing.sm }}>
        <Button title={t('paywall.restore')} variant="ghost" onPress={onRestore} />
      </View>

      {/* TODO (§9.3, §15): ligações reais para Termos e Privacidade antes do lançamento. */}
    </Screen>
  );
}
