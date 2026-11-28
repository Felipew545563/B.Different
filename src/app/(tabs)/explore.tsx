import React, { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { EmptyState, ErrorState, Screen, Skeleton, Tag, Text } from '@/components/ui';
import { QuoteCard } from '@/components/quote/QuoteCard';
import { AdBanner } from '@/components/ads/AdBanner';
import { useCategories, useSearchQuotes } from '@/features/quotes/useQuotes';
import { usePremium } from '@/features/premium/usePremium';
import { openPaywall } from '@/features/paywall/usePaywallOrigin';
import type { SearchFilters } from '@/features/quotes/api';
import { useTheme } from '@/theme';

const LANGUAGES = ['pt', 'en', 'es', 'fr'] as const;

export default function ExploreScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const categoriesQuery = useCategories();

  const [query, setQuery] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [author, setAuthor] = useState('');
  const [categorySlug, setCategorySlug] = useState<string | null>(null);
  const [language, setLanguage] = useState<string>('pt');

  // Filtros avançados só se aplicam a Premium (§7.2); gratuito usa só o texto.
  const filters: SearchFilters =
    isPremium && showAdvanced
      ? { author: author || null, categorySlug, language }
      : {};
  const search = useSearchQuotes(query, filters);
  const results = search.data ?? [];

  const onToggleAdvanced = () => {
    if (!isPremium) {
      router.push(openPaywall('advanced_search'));
      return;
    }
    setShowAdvanced((v) => !v);
  };

  return (
    <Screen scroll>
      <Text variant="title">{t('explore.title')}</Text>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.sm,
          marginTop: theme.spacing.md,
          paddingHorizontal: theme.spacing.md,
          height: 48,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surfaceRaised,
          borderWidth: 1,
          borderColor: theme.colors.border,
        }}
      >
        <Search size={20} color={theme.colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('explore.searchPlaceholder')}
          placeholderTextColor={theme.colors.textMuted}
          style={{ flex: 1, color: theme.colors.textPrimary, fontSize: 16 }}
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>

      {/* Alternar pesquisa avançada (Premium) */}
      <View style={{ marginTop: theme.spacing.md }}>
        <Tag
          label={t('explore.advanced')}
          selected={isPremium && showAdvanced}
          locked={!isPremium}
          onPress={onToggleAdvanced}
        />
      </View>

      {isPremium && showAdvanced ? (
        <View style={{ marginTop: theme.spacing.md, gap: theme.spacing.md }}>
          {/* Autor */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.sm,
              paddingHorizontal: theme.spacing.md,
              height: 44,
              borderRadius: theme.radius.md,
              backgroundColor: theme.colors.surfaceRaised,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <SlidersHorizontal size={18} color={theme.colors.textSecondary} />
            <TextInput
              value={author}
              onChangeText={setAuthor}
              placeholder={t('explore.filterAuthor')}
              placeholderTextColor={theme.colors.textMuted}
              style={{ flex: 1, color: theme.colors.textPrimary, fontSize: 15 }}
              autoCorrect={false}
            />
          </View>

          {/* Categoria */}
          <Text variant="caption" color="textSecondary">
            {t('explore.filterCategory')}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: theme.spacing.sm }}
          >
            <Tag
              label={t('explore.allCategories')}
              selected={categorySlug === null}
              onPress={() => setCategorySlug(null)}
            />
            {(categoriesQuery.data ?? []).map((c) => (
              <Tag
                key={c.id}
                label={c.name}
                selected={categorySlug === c.slug}
                onPress={() => setCategorySlug(c.slug)}
              />
            ))}
          </ScrollView>

          {/* Idioma */}
          <Text variant="caption" color="textSecondary">
            {t('explore.filterLanguage')}
          </Text>
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            {LANGUAGES.map((lng) => (
              <Tag
                key={lng}
                label={lng.toUpperCase()}
                selected={language === lng}
                onPress={() => setLanguage(lng)}
              />
            ))}
          </View>
        </View>
      ) : null}

      <View style={{ marginTop: theme.spacing.lg }}>
        {search.isPending ? (
          <View style={{ gap: theme.spacing.md }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={90} radius={theme.radius.md} />
            ))}
          </View>
        ) : search.isError ? (
          <ErrorState onRetry={() => void search.refetch()} />
        ) : results.length === 0 ? (
          <View style={{ paddingTop: theme.spacing.xxl }}>
            <EmptyState icon={Search} title={t('explore.noResults', { query })} />
          </View>
        ) : (
          <View style={{ gap: theme.spacing.md }}>
            {results.map((q) => (
              <QuoteCard
                key={q.id}
                quote={q}
                onPress={() => router.push({ pathname: '/quote/[id]', params: { id: q.id } })}
              />
            ))}
          </View>
        )}
      </View>

      <AdBanner />
    </Screen>
  );
}
