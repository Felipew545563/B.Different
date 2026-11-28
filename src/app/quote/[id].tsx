import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ErrorState, Screen, Skeleton, Text } from '@/components/ui';
import { QuoteActions } from '@/components/quote/QuoteActions';
import { QuoteCard } from '@/components/quote/QuoteCard';
import { useQuote, useQuotesByCategory } from '@/features/quotes/useQuotes';
import { useTheme } from '@/theme';

export default function QuoteDetailScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const quoteQuery = useQuote(id ?? '');
  const quote = quoteQuery.data;
  const related = useQuotesByCategory(quote?.categorySlug ?? '');

  if (quoteQuery.isPending) {
    return (
      <Screen scroll>
        <Skeleton height={120} radius={theme.radius.md} />
      </Screen>
    );
  }

  if (quoteQuery.isError || !quote) {
    return (
      <Screen>
        <ErrorState onRetry={() => void quoteQuery.refetch()} />
      </Screen>
    );
  }

  const relatedQuotes = (related.data ?? []).filter((q) => q.id !== quote.id);

  return (
    <Screen scroll>
      <Text variant="display">{quote.text}</Text>
      <Text variant="body" color="textSecondary" style={{ marginTop: theme.spacing.md }}>
        — {quote.authorName ?? t('quote.unknownAuthor')}
      </Text>

      <View style={{ marginTop: theme.spacing.lg }}>
        <QuoteActions quote={quote} />
      </View>

      {relatedQuotes.length > 0 ? (
        <>
          <Text variant="heading" style={{ marginTop: theme.spacing.xxl }}>
            {t('quote.related')}
          </Text>
          <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.md }}>
            {relatedQuotes.slice(0, 3).map((q) => (
              <QuoteCard
                key={q.id}
                quote={q}
                showActions={false}
                onPress={() =>
                  router.push({ pathname: '/quote/[id]', params: { id: q.id } })
                }
              />
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
