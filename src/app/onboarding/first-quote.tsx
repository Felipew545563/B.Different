import React, { useMemo } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Screen, Text } from '@/components/ui';
import { Progress } from '@/components/onboarding/Progress';
import { QuoteCard } from '@/components/quote/QuoteCard';
import { useQuotes } from '@/features/quotes/useQuotes';
import { pickQuoteOfTheDay } from '@/features/quotes/quoteOfTheDay';
import { usePreferences } from '@/features/preferences/usePreferences';
import { useTheme } from '@/theme';

export default function FirstQuote() {
  const theme = useTheme();
  const { t } = useTranslation();
  const quotesQuery = useQuotes();
  const { completeOnboarding, interests } = usePreferences();

  // Prefere uma frase de um dos interesses escolhidos, se existir.
  const quote = useMemo(() => {
    const all = quotesQuery.data ?? [];
    const scoped = all.filter(
      (q) => q.categorySlug && interests.includes(q.categorySlug),
    );
    return pickQuoteOfTheDay(scoped.length > 0 ? scoped : all, 'guest');
  }, [quotesQuery.data, interests]);

  const onFinish = async () => {
    await completeOnboarding();
    router.replace('/home');
  };

  return (
    <Screen scroll>
      <Progress step={5} />
      <Text variant="title">{t('onboarding.firstQuoteTitle')}</Text>
      <Text variant="body" color="textSecondary" style={{ marginTop: theme.spacing.xs }}>
        {t('onboarding.firstQuoteBody')}
      </Text>

      <View style={{ marginTop: theme.spacing.xl }}>
        {quote ? <QuoteCard quote={quote} variant="featured" /> : null}
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <Button title={t('onboarding.finish')} onPress={onFinish} />
      </View>
    </Screen>
  );
}
