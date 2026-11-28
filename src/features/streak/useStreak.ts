/**
 * Sequência de dias (streak) e objetivo diário (ESPECIFICACAO §10 extras).
 *
 * Regista uma "abertura" por dia LOCAL. Se o utilizador abrir em dias consecutivos,
 * o streak sobe; se falhar um dia, reinicia. Guardado localmente (AsyncStorage) para
 * funcionar em modo visitante. Determinístico e idempotente por dia (abrir 2× no mesmo
 * dia não conta duas vezes).
 */
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { logger } from '@/lib/logger';

const STORAGE_KEY = 'streak:v1';

/** Data local como 'YYYY-MM-DD' (sem fuso/UTC). */
function localDayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Diferença em dias de calendário entre duas chaves 'YYYY-MM-DD'. */
function dayDiff(fromKey: string, toKey: string): number {
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  const from = Date.UTC(fy, fm - 1, fd);
  const to = Date.UTC(ty, tm - 1, td);
  return Math.round((to - from) / 86_400_000);
}

interface StreakData {
  current: number;
  longest: number;
  lastDay: string | null;
}

interface StreakState extends StreakData {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  /** Regista a abertura de hoje e atualiza o streak. À prova de falhas. */
  registerOpen: () => Promise<void>;
}

const DEFAULTS: StreakData = { current: 0, longest: 0, lastDay: null };

async function persist(data: StreakData) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    logger.error('Falha ao guardar streak', err);
  }
}

const useStreakStore = create<StreakState>((set, get) => ({
  ...DEFAULTS,
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const data = raw ? ({ ...DEFAULTS, ...JSON.parse(raw) } as StreakData) : DEFAULTS;
      set({ ...data, hydrated: true });
    } catch (err) {
      logger.error('Falha ao ler streak', err);
      set({ hydrated: true });
    }
  },

  registerOpen: async () => {
    if (!get().hydrated) await get().hydrate();
    const today = localDayKey();
    const { lastDay, current, longest } = get();

    if (lastDay === today) return; // já contado hoje

    let nextCurrent: number;
    if (lastDay && dayDiff(lastDay, today) === 1) {
      nextCurrent = current + 1; // dia consecutivo
    } else {
      nextCurrent = 1; // primeiro dia ou quebra
    }
    const nextLongest = Math.max(longest, nextCurrent);
    const data: StreakData = { current: nextCurrent, longest: nextLongest, lastDay: today };
    set({ ...data });
    await persist(data);
  },
}));

export function useStreak() {
  const state = useStreakStore();
  useEffect(() => {
    void useStreakStore.getState().hydrate();
  }, []);
  return state;
}

export { useStreakStore };
