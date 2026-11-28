import React, { useMemo } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { EmptyState, ErrorState, Screen, Skeleton, Text } from '@/components/ui';
import { QuoteCard } from '@/components/quote/QuoteCard';
import { useFavorites } from '@/features/favorites/useFavorites';
import { useQuotes } from '@/features/quotes/useQuotes';
import { useTheme } from '@/theme';

export default function FavoritesScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { ids, hydrated } = useFavorites();
  const quotesQuery = useQuotes();

  const favoriteQuotes = useMemo(
    () => (quotesQuery.data ?? []).filter((q) => ids.includes(q.id)),
    [quotesQuery.data, ids],
  );

  if (!hydrated || quotesQuery.isPending) {
    return (
      <Screen scroll>
        <Text variant="title">{t('favorites.title')}</Text>
        <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
          {[0, 1].map((i) => (
            <Skeleton key={i} height={90} radius={theme.radius.md} />
          ))}
        </View>
      </Screen>
    );
  }

  if (quotesQuery.isError) {
    return (
      <Screen>
        <ErrorState onRetry={() => void quotesQuery.refetch()} />
      </Screen>
    );
  }

  if (favoriteQuotes.length === 0) {
    return (
      <Screen>
        <Text variant="title" style={{ paddingTop: theme.spacing.sm }}>
          {t('favorites.title')}
        </Text>
        <EmptyState
          icon={Heart}
          title={t('favorites.emptyTitle')}
          description={t('favorites.emptyDescription')}
          action={{ label: t('favorites.emptyAction'), onPress: () => router.push('/explore') }}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text variant="title">{t('favorites.title')}</Text>
      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing.lg }}>
        {favoriteQuotes.map((q) => (
          <QuoteCard
            key={q.id}
            quote={q}
            onPress={() => router.push({ pathname: '/quote/[id]', params: { id: q.id } })}
          />
        ))}
      </View>
    </Screen>
  );
}
