/**
 * Favoritos em modo visitante (AsyncStorage) — ESPECIFICACAO §5.4.
 * Na Fase 3, ao autenticar, fazer merge local → Supabase (idempotente).
 */
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { logger } from '@/lib/logger';

const STORAGE_KEY = 'favorites:v1';

interface FavoritesState {
  ids: string[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  isFavorite: (id: string) => boolean;
  toggle: (id: string) => Promise<void>;
}

async function persist(ids: string[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch (err) {
    logger.error('Falha ao guardar favoritos', err);
  }
}

const useFavoritesStore = create<FavoritesState>((set, get) => ({
  ids: [],
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const ids = raw ? (JSON.parse(raw) as string[]) : [];
      set({ ids, hydrated: true });
    } catch (err) {
      logger.error('Falha ao ler favoritos', err);
      set({ hydrated: true });
    }
  },

  isFavorite: (id) => get().ids.includes(id),

  toggle: async (id) => {
    const current = get().ids;
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [id, ...current];
    set({ ids: next });
    await persist(next);
  },
}));

/** Garante hidratação na primeira utilização. */
export function useFavorites() {
  const state = useFavoritesStore();
  useEffect(() => {
    void useFavoritesStore.getState().hydrate();
  }, []);
  return state;
}

export { useFavoritesStore };
