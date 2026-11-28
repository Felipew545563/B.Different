import React, { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme';
import { usePreferences } from '@/features/preferences/usePreferences';
import { useAuth } from '@/features/auth/useAuth';
import { initializeAds } from '@/lib/ads';
import { useStreakStore } from '@/features/streak/useStreak';
import { track, useAnalyticsConsent } from '@/features/analytics/analytics';
import { logger } from '@/lib/logger';
import '@/i18n';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 60_000, refetchOnWindowFocus: false },
  },
});

function ThemedStack() {
  const prefs = usePreferences();
  const auth = useAuth();

  // Inicializa a sessão Supabase uma vez (ouvinte de auth).
  useEffect(() => {
    const unsub = auth.init();
    // AdMob + ATT (Fase 5): à prova de falhas, não bloqueia o arranque.
    void initializeAds();
    // Streak diário (Fase 7): regista a abertura de hoje.
    void useStreakStore.getState().registerOpen();
    // Analytics (Fase 8): consentimento + app_open.
    void useAnalyticsConsent
      .getState()
      .hydrate()
      .then(() => track({ name: 'app_open' }));

    // notification_opened: tocar numa notificação abre a frase (deep link §10).
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as { quoteId?: string } | undefined;
      track({ name: 'notification_opened', quoteId: data?.quoteId });
      if (data?.quoteId) {
        try {
          router.push({ pathname: '/quote/[id]', params: { id: data.quoteId } });
        } catch (err) {
          logger.warn('Falha ao abrir frase da notificação', err);
        }
      }
    });

    return () => {
      unsub?.();
      sub.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ThemeProvider preference={prefs.hydrated ? prefs.theme : 'system'}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="auth" options={{ presentation: 'modal' }} />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
        <Stack.Screen name="quote/[id]" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="category/[slug]" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="books" options={{ headerShown: true, title: '' }} />
        <Stack.Screen name="settings/notifications" options={{ headerShown: true, title: '' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <ThemedStack />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
