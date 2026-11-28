import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Screen, Tag, Text } from '@/components/ui';
import { Progress } from '@/components/onboarding/Progress';
import { useCategories } from '@/features/quotes/useQuotes';
import { usePreferences } from '@/features/preferences/usePreferences';
import { useTheme } from '@/theme';

export default function Goals() {
  const theme = useTheme();
  const { t } = useTranslation();
  const categories = useCategories();
  const { setInterests } = usePreferences();
  const [selected, setSelected] = useState<string[]>([]);

  // Interesses apenas das categorias não-Premium (ESPECIFICACAO §8).
  const options = (categories.data ?? []).filter((c) => !c.isPremium);

  const toggle = (slug: string) =>
    setSelected((cur) =>
      cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug],
    );

  const onNext = async () => {
    await setInterests(selected);
    router.push('/onboarding/personalize');
  };

  return (
    <Screen scroll>
      <Progress step={2} />
      <Text variant="title">{t('onboarding.goalsTitle')}</Text>
      <Text variant="body" color="textSecondary" style={{ marginTop: theme.spacing.xs }}>
        {t('onboarding.goalsBody')}
      </Text>

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: theme.spacing.sm,
          marginTop: theme.spacing.xl,
        }}
      >
        {options.map((c) => (
          <Tag
            key={c.id}
            label={c.name}
            selected={selected.includes(c.slug)}
            onPress={() => toggle(c.slug)}
          />
        ))}
      </View>

      <View style={{ marginTop: theme.spacing.xxl }}>
        <Button
          title={t('onboarding.next')}
          disabled={selected.length === 0}
          onPress={onNext}
        />
        {selected.length === 0 ? (
          <Text variant="caption" color="textMuted" align="center" style={{ marginTop: theme.spacing.sm }}>
            {t('onboarding.goalsMin')}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
