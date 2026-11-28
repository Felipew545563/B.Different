/**
 * Notificações locais (ESPECIFICACAO §10, §14.3).
 * Agenda lembretes semanais por dia-da-semana + hora LOCAL. Reagenda sempre do zero
 * (cancela antes) para não duplicar. Não precisa de servidor push no MVP.
 */
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { config } from '@/constants/config';
import { logger } from '@/lib/logger';
import type { Reminder } from '@/types/domain';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const ANDROID_CHANNEL = 'reminders';

export async function setupAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
    name: 'Lembretes',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

/** Pré-permissão com contexto já foi mostrada pela UI antes de chamar isto. */
export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

function pickBody(bodies: string[]): string {
  if (bodies.length === 0) return 'Um momento para ti.';
  return bodies[Math.floor(Math.random() * bodies.length)] ?? bodies[0]!;
}

/**
 * Reagenda todos os lembretes ativos. `bodies` = textos de frases a mostrar.
 * (Nota §10: o conteúdo é escolhido no agendamento; conteúdo por disparo exigiria push.)
 */
export async function scheduleReminders(
  reminders: Reminder[],
  bodies: string[],
): Promise<void> {
  try {
    await cancelAllReminders();
    await setupAndroidChannel();

    for (const r of reminders.filter((x) => x.enabled)) {
      const [hStr, mStr] = r.timeLocal.split(':');
      const hour = Number(hStr);
      const minute = Number(mStr);
      if (Number.isNaN(hour) || Number.isNaN(minute)) continue;

      for (const day of r.daysOfWeek) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: config.appName,
            body: pickBody(bodies),
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: day + 1, // expo: 1=domingo … 7=sábado; nosso: 0=domingo
            hour,
            minute,
            channelId: ANDROID_CHANNEL,
          },
        });
      }
    }
  } catch (err) {
    logger.error('Falha ao agendar lembretes', err);
  }
}
