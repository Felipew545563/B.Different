import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import {
  BarChart3,
  Bell,
  BookOpen,
  ChevronRight,
  Crown,
  Flame,
  LogIn,
  LogOut,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, Card, Screen, Text } from '@/components/ui';
import { usePremium } from '@/features/premium/usePremium';
import { useAuth } from '@/features/auth/useAuth';
import { useStreak } from '@/features/streak/useStreak';
import { useFavorites } from '@/features/favorites/useFavorites';
import { useAnalyticsConsent } from '@/features/analytics/analytics';
import { openPaywall } from '@/features/paywall/usePaywallOrigin';
import { config } from '@/constants/config';
import { useTheme } from '@/theme';

function Row({
  icon: Icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <Card padding="md">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Icon size={20} color={theme.colors.textSecondary} />
          <Text variant="body" style={{ flex: 1 }}>
            {label}
          </Text>
          <ChevronRight size={18} color={theme.colors.textMuted} />
        </View>
      </Card>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isPremium, isLoading, restore } = usePremium();
  const auth = useAuth();
  const streak = useStreak();
  const favorites = useFavorites();
  const analyticsConsent = useAnalyticsConsent();

  const onRestore = async () => {
    const status = await restore();
    Alert.alert(
      config.appName,
      status.isPremium ? t('profile.premiumActive') : t('premium.lockedDescription'),
    );
  };

  return (
    <Screen scroll>
      <Text variant="title">{t('profile.title')}</Text>

      <Card elevated style={{ marginTop: theme.spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Crown size={28} color={isPremium ? theme.colors.primary : theme.colors.textMuted} />
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">
              {isPremium ? t('profile.premiumActive') : t('profile.guest')}
            </Text>
            <Text variant="caption" color="textSecondary">
              {isLoading
                ? t('common.loading')
                : auth.status === 'signedIn'
                  ? `${t('profile.signedInAs')}: ${auth.email ?? ''}`
                  : config.appName}
            </Text>
          </View>
        </View>
      </Card>

      {/* Resumo (Fase 7): streak + favoritos */}
      <Card style={{ marginTop: theme.spacing.md }}>
        <Text variant="overline" color="textSecondary">
          {t('profile.summary')}
        </Text>
        <View style={{ flexDirection: 'row', marginTop: theme.spacing.md }}>
          <View style={{ flex: 1, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: theme.spacing.xs }}>
            <Flame size={18} color={theme.colors.warning} />
            <Text variant="bodyStrong">{t('profile.streakDays', { count: streak.current })}</Text>
          </View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text variant="bodyStrong">{streak.longest}</Text>
            <Text variant="caption" color="textSecondary">{t('profile.bestStreak')}</Text>
          </View>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text variant="bodyStrong">{favorites.ids.length}</Text>
            <Text variant="caption" color="textSecondary">{t('profile.favoritesCount')}</Text>
          </View>
        </View>
      </Card>

      {!isPremium ? (
        <View style={{ marginTop: theme.spacing.lg }}>
          <Button
            title={t('profile.goPremium')}
            icon={Crown}
            onPress={() => router.push(openPaywall('profile'))}
          />
        </View>
      ) : null}

      <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
        <Row
          icon={Bell}
          label={t('profile.remindersManage')}
          onPress={() => router.push('/settings/notifications')}
        />
        <Row icon={BookOpen} label={t('profile.books')} onPress={() => router.push('/books')} />
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: analyticsConsent.granted }}
          onPress={() => void analyticsConsent.setGranted(!analyticsConsent.granted)}
        >
          <Card padding="md">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <BarChart3 size={20} color={theme.colors.textSecondary} />
              <Text variant="body" style={{ flex: 1 }}>
                {t('profile.analytics')}
              </Text>
              <Text variant="caption" color={analyticsConsent.granted ? 'primary' : 'textMuted'}>
                {analyticsConsent.granted ? t('profile.on') : t('profile.off')}
              </Text>
            </View>
          </Card>
        </Pressable>
        {auth.status === 'signedIn' ? (
          <Row icon={LogOut} label={t('profile.logout')} onPress={() => void auth.signOut()} />
        ) : (
          <Row icon={LogIn} label={t('profile.login')} onPress={() => router.push('/auth')} />
        )}
      </View>

      <View style={{ marginTop: theme.spacing.md }}>
        <Button title={t('profile.restore')} variant="ghost" onPress={onRestore} />
      </View>

      <Text variant="caption" color="textMuted" style={{ marginTop: theme.spacing.xl }}>
        {t('profile.version')} 0.1.0
      </Text>
    </Screen>
  );
}
