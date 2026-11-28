import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Screen, Tag, Text } from '@/components/ui';
import { Progress } from '@/components/onboarding/Progress';
import { useReminders } from '@/features/notifications/useReminders';
import { requestNotificationPermission } from '@/features/notifications/notifications';
import { usePremium } from '@/features/premium/usePremium';
import { openPaywall } from '@/features/paywall/usePaywallOrigin';
import { localQuotes } from '@/features/quotes/localQuotes';
import { FREE_LIMITS } from '@/constants/limits';
import { useTheme } from '@/theme';

const DEFAULT_TIMES = ['08:00', '12:30', '17:00', '21:00'];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export default function NotificationsStep() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const { add, reschedule } = useReminders();
  const [count, setCount] = useState(2);
  const [denied, setDenied] = useState(false);

  const maxFree = FREE_LIMITS.remindersPerDay;

  const onEnable = async () => {
    const granted = await requestNotificationPermission();
    if (!granted) {
      setDenied(true);
      return;
    }
    for (let i = 0; i < count; i++) {
      await add({
        timeLocal: DEFAULT_TIMES[i] ?? '09:00',
        daysOfWeek: ALL_DAYS,
        categorySlug: null,
        enabled: true,
      });
    }
    await reschedule(localQuotes.map((q) => q.text));
    router.push('/onboarding/first-quote');
  };

  return (
    <Screen scroll>
      <Progress step={4} />
      <Text variant="title">{t('onboarding.notificationsTitle')}</Text>
      <Text variant="body" color="textSecondary" style={{ marginTop: theme.spacing.xs }}>
        {t('onboarding.notificationsBody')}
      </Text>

      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
        {[0, 1, 2, 3, 4].map((n) => {
          const locked = !isPremium && n > maxFree;
          return (
            <Tag
              key={n}
              label={String(n)}
              selected={count === n}
              locked={locked}
              onPress={() => (locked ? router.push(openPaywall('onboarding')) : setCount(n))}
            />
          );
        })}
      </View>

      {denied ? (
        <Text variant="caption" color="danger" style={{ marginTop: theme.spacing.md }}>
          {t('onboarding.permissionDenied')}
        </Text>
      ) : null}

      <View style={{ marginTop: theme.spacing.xxl, gap: theme.spacing.sm }}>
        <Button
          title={t('onboarding.enable')}
          disabled={count === 0}
          onPress={onEnable}
        />
        <Button
          title={t('onboarding.later')}
          variant="ghost"
          onPress={() => router.push('/onboarding/first-quote')}
        />
      </View>
    </Screen>
  );
}
