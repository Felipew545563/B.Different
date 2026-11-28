import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, Screen, Text } from '@/components/ui';
import { Progress } from '@/components/onboarding/Progress';
import { useTheme } from '@/theme';

export default function Welcome() {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <Screen>
      <Progress step={1} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: theme.spacing.lg }}>
        <Sparkles size={48} color={theme.colors.primary} />
        <Text variant="display" align="center">
          {t('onboarding.welcomeTitle')}
        </Text>
        <Text variant="body" color="textSecondary" align="center">
          {t('onboarding.welcomeBody')}
        </Text>
      </View>
      <Button title={t('onboarding.start')} onPress={() => router.push('/onboarding/goals')} />
    </Screen>
  );
}
