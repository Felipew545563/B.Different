import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Flame, RefreshCw } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, Card, Screen, Skeleton, Text, ErrorState, Tag } from '@/components/ui';
import { QuoteCard } from '@/components/quote/QuoteCard';
import { AdBanner } from '@/components/ads/AdBanner';
import { useCategories, useQuotes } from '@/features/quotes/useQuotes';
import { pickQuoteOfTheDay } from '@/features/quotes/quoteOfTheDay';
import { syncWidgetQuote } from '@/features/widget/widgetSync';
import { getActiveCampaign } from '@/features/campaigns/seasonal';
import { useStreak } from '@/features/streak/useStreak';
import { openPaywall } from '@/features/paywall/usePaywallOrigin';
import { useTheme } from '@/theme';
import type { Quote } from '@/types/domain';

function greetingKey(hour: number): 'home.greetingMorning' | 'home.greetingAfternoon' | 'home.greetingEvening' {
  if (hour < 12) return 'home.greetingMorning';
  if (hour < 19) return 'home.greetingAfternoon';
  return 'home.greetingEvening';
}

export default function HomeScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const quotesQuery = useQuotes();
  const categoriesQuery = useCategories();
  const streak = useStreak();
  const campaign = useMemo(() => getActiveCampaign(), []);
  const [overrideQuote, setOverrideQuote] = useState<Quote | null>(null);

  const quotes = quotesQuery.data ?? [];
  // TODO (Fase 3): usar id do utilizador como seed em vez de 'guest'.
  const quoteOfDay = useMemo(() => pickQuoteOfTheDay(quotes, 'guest'), [quotes]);
  const featured = overrideQuote ?? quoteOfDay;

  // Mantém o widget com a frase do dia atualizada (ESPECIFICACAO §11). À prova de falhas.
  useEffect(() => {
    if (quoteOfDay) void syncWidgetQuote(quoteOfDay);
  }, [quoteOfDay]);

  const onAnother = () => {
    if (quotes.length < 2) return;
    let next = featured;
    while (next && next.id === featured?.id) {
      next = quotes[Math.floor(Math.random() * quotes.length)] ?? null;
    }
    setOverrideQuote(next);
  };

  if (quotesQuery.isPending) {
    return (
      <Screen scroll>
        <Skeleton width="50%" height={28} />
        <View style={{ height: theme.spacing.lg }} />
        <Skeleton height={160} radius={theme.radius.md} />
      </Screen>
    );
  }

  if (quotesQuery.isError || !featured) {
    return (
      <Screen>
        <ErrorState onRetry={() => void quotesQuery.refetch()} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="title">{t(greetingKey(new Date().getHours()))}</Text>
        {streak.current > 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
            <Flame size={18} color={theme.colors.warning} />
            <Text variant="bodyStrong" color="warning">
              {streak.current}
            </Text>
          </View>
        ) : null}
      </View>
      <Text variant="overline" color="textSecondary" style={{ marginTop: theme.spacing.xs }}>
        {t('home.quoteOfDay')}
      </Text>

      <View style={{ marginTop: theme.spacing.md }}>
        <QuoteCard
          quote={featured}
          variant="featured"
          onPress={() =>
            router.push({ pathname: '/quote/[id]', params: { id: featured.id } })
          }
        />
      </View>

      <View style={{ marginTop: theme.spacing.md }}>
        <Button
          title={t('home.anotherQuote')}
          variant="secondary"
          icon={RefreshCw}
          onPress={onAnother}
        />
      </View>

      {campaign ? (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            campaign.categorySlug
              ? router.push({ pathname: '/category/[slug]', params: { slug: campaign.categorySlug } })
              : undefined
          }
          style={{ marginTop: theme.spacing.lg }}
        >
          <Card elevated style={{ backgroundColor: theme.colors.primarySubtle, borderColor: theme.colors.primary }}>
            <Text variant="overline" color="primary">
              {t(campaign.titleKey)}
            </Text>
            <Text variant="body" style={{ marginTop: theme.spacing.xs }}>
              {t(campaign.bodyKey)}
            </Text>
          </Card>
        </Pressable>
      ) : null}

      <Text variant="heading" style={{ marginTop: theme.spacing.xl }}>
        {t('home.categoriesTitle')}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.spacing.sm, paddingVertical: theme.spacing.md }}
      >
        {(categoriesQuery.data ?? []).map((c) => (
          <Tag
            key={c.id}
            label={c.name}
            locked={c.isPremium}
            onPress={() =>
              c.isPremium
                ? router.push(openPaywall('category'))
                : router.push({ pathname: '/category/[slug]', params: { slug: c.slug } })
            }
          />
        ))}
      </ScrollView>

      <Text variant="heading" style={{ marginTop: theme.spacing.md }}>
        {t('home.forYouTitle')}
      </Text>
      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.md }}>
        {quotes.slice(0, 4).map((q) => (
          <QuoteCard
            key={q.id}
            quote={q}
            onPress={() => router.push({ pathname: '/quote/[id]', params: { id: q.id } })}
          />
        ))}
      </View>

      <AdBanner />
    </Screen>
  );
}
