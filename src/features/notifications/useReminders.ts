/**
 * Store de lembretes (ESPECIFICACAO §10). Persistidos localmente.
 * Após cada alteração, chamar `reschedule(bodies)` para reagendar no dispositivo.
 */
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { logger } from '@/lib/logger';
import type { Reminder } from '@/types/domain';
import { scheduleReminders } from './notifications';

const STORAGE_KEY = 'reminders:v1';

interface RemindersState {
  reminders: Reminder[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  add: (data: Omit<Reminder, 'id'>) => Promise<Reminder>;
  remove: (id: string) => Promise<void>;
  toggle: (id: string) => Promise<void>;
  reschedule: (bodies: string[]) => Promise<void>;
}

async function persist(reminders: Reminder[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
  } catch (err) {
    logger.error('Falha ao guardar lembretes', err);
  }
}

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const useRemindersStore = create<RemindersState>((set, get) => ({
  reminders: [],
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const reminders = raw ? (JSON.parse(raw) as Reminder[]) : [];
      set({ reminders, hydrated: true });
    } catch (err) {
      logger.error('Falha ao ler lembretes', err);
      set({ hydrated: true });
    }
  },

  add: async (data) => {
    const reminder: Reminder = { id: newId(), ...data };
    const next = [...get().reminders, reminder];
    set({ reminders: next });
    await persist(next);
    return reminder;
  },

  remove: async (id) => {
    const next = get().reminders.filter((r) => r.id !== id);
    set({ reminders: next });
    await persist(next);
  },

  toggle: async (id) => {
    const next = get().reminders.map((r) =>
      r.id === id ? { ...r, enabled: !r.enabled } : r,
    );
    set({ reminders: next });
    await persist(next);
  },

  reschedule: async (bodies) => {
    await scheduleReminders(get().reminders, bodies);
  },
}));

export function useReminders() {
  const state = useRemindersStore();
  useEffect(() => {
    void useRemindersStore.getState().hydrate();
  }, []);
  return state;
}

export { useRemindersStore };
