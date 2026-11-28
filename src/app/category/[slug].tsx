import React from 'react';
import { View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { EmptyState, ErrorState, Screen, Skeleton } from '@/components/ui';
import { QuoteCard } from '@/components/quote/QuoteCard';
import { useCategories, useQuotesByCategory } from '@/features/quotes/useQuotes';
import { useTheme } from '@/theme';

export default function CategoryScreen() {
  const theme = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const categories = useCategories();
  const quotesQuery = useQuotesByCategory(slug ?? '');

  const categoryName =
    categories.data?.find((c) => c.slug === slug)?.name ?? slug ?? '';
  const quotes = quotesQuery.data ?? [];

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: categoryName }} />

      {quotesQuery.isPending ? (
        <View style={{ gap: theme.spacing.md }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={90} radius={theme.radius.md} />
          ))}
        </View>
      ) : quotesQuery.isError ? (
        <ErrorState onRetry={() => void quotesQuery.refetch()} />
      ) : quotes.length === 0 ? (
        <View style={{ paddingTop: theme.spacing.xxl }}>
          <EmptyState icon={Compass} title="Sem frases nesta categoria." />
        </View>
      ) : (
        <View style={{ gap: theme.spacing.md }}>
          {quotes.map((q) => (
            <QuoteCard
              key={q.id}
              quote={q}
              onPress={() => router.push({ pathname: '/quote/[id]', params: { id: q.id } })}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
