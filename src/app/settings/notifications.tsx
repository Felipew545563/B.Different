import React from 'react';
import { Switch, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, Card, EmptyState, IconButton, Screen, Text } from '@/components/ui';
import { useReminders } from '@/features/notifications/useReminders';
import { requestNotificationPermission } from '@/features/notifications/notifications';
import { usePremium } from '@/features/premium/usePremium';
import { openPaywall } from '@/features/paywall/usePaywallOrigin';
import { localQuotes } from '@/features/quotes/localQuotes';
import { FREE_LIMITS } from '@/constants/limits';
import { useTheme } from '@/theme';

const DEFAULT_TIMES = ['08:00', '12:30', '17:00', '21:00'];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const bodies = () => localQuotes.map((q) => q.text);

export default function NotificationsSettings() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const { reminders, add, remove, toggle, reschedule } = useReminders();

  const maxFree = FREE_LIMITS.remindersPerDay;
  const atLimit = !isPremium && reminders.length >= maxFree;

  const onAdd = async () => {
    if (atLimit) {
      router.push(openPaywall('reminders'));
      return;
    }
    const granted = await requestNotificationPermission();
    if (!granted) return;
    await add({
      timeLocal: DEFAULT_TIMES[reminders.length % DEFAULT_TIMES.length] ?? '09:00',
      daysOfWeek: ALL_DAYS,
      categorySlug: null,
      enabled: true,
    });
    await reschedule(bodies());
  };

  const onToggle = async (id: string) => {
    await toggle(id);
    await reschedule(bodies());
  };

  const onRemove = async (id: string) => {
    await remove(id);
    await reschedule(bodies());
  };

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: t('profile.notifications') }} />

      {reminders.length === 0 ? (
        <View style={{ paddingTop: theme.spacing.xxl }}>
          <EmptyState title={t('profile.noReminders')} />
        </View>
      ) : (
        <View style={{ gap: theme.spacing.md }}>
          {reminders.map((r) => (
            <Card key={r.id}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                <Text variant="title" style={{ flex: 1 }}>
                  {r.timeLocal}
                </Text>
                <Switch value={r.enabled} onValueChange={() => void onToggle(r.id)} />
                <IconButton
                  icon={Trash2}
                  accessibilityLabel="Remover"
                  color="danger"
                  onPress={() => void onRemove(r.id)}
                />
              </View>
              <Text variant="caption" color="textSecondary">
                {r.daysOfWeek.length === 7 ? 'Todos os dias' : `${r.daysOfWeek.length} dias`}
              </Text>
            </Card>
          ))}
        </View>
      )}

      <View style={{ marginTop: theme.spacing.lg }}>
        <Button title={t('profile.addReminder')} onPress={onAdd} />
        {atLimit ? (
          <Text variant="caption" color="textMuted" align="center" style={{ marginTop: theme.spacing.sm }}>
            {t('profile.reminderLimit', { max: maxFree })}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
