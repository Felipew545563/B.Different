/**
 * Preferências do utilizador (ESPECIFICACAO §5, §8).
 * Guardadas localmente (AsyncStorage) para funcionar em modo visitante.
 * Na autenticação, são sincronizadas com Supabase (ver features/auth/merge.ts).
 */
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import i18n from '@/i18n';
import { logger } from '@/lib/logger';
import { track } from '@/features/analytics/analytics';
import type { ColorSchemePreference } from '@/theme';

const STORAGE_KEY = 'preferences:v1';

export interface PreferencesData {
  language: string;
  theme: ColorSchemePreference;
  interests: string[];
  onboardingDone: boolean;
}

const DEFAULTS: PreferencesData = {
  language: 'pt',
  theme: 'system',
  interests: [],
  onboardingDone: false,
};

interface PreferencesState extends PreferencesData {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setTheme: (theme: ColorSchemePreference) => Promise<void>;
  setLanguage: (language: string) => Promise<void>;
  setInterests: (interests: string[]) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  replaceAll: (data: Partial<PreferencesData>) => Promise<void>;
}

async function persist(data: PreferencesData) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    logger.error('Falha ao guardar preferências', err);
  }
}

function snapshot(s: PreferencesState): PreferencesData {
  return {
    language: s.language,
    theme: s.theme,
    interests: s.interests,
    onboardingDone: s.onboardingDone,
  };
}

const usePreferencesStore = create<PreferencesState>((set, get) => ({
  ...DEFAULTS,
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const data = raw ? ({ ...DEFAULTS, ...JSON.parse(raw) } as PreferencesData) : DEFAULTS;
      set({ ...data, hydrated: true });
      if (data.language !== i18n.language) await i18n.changeLanguage(data.language);
    } catch (err) {
      logger.error('Falha ao ler preferências', err);
      set({ hydrated: true });
    }
  },

  setTheme: async (theme) => {
    set({ theme });
    await persist(snapshot(get()));
  },

  setLanguage: async (language) => {
    set({ language });
    await i18n.changeLanguage(language);
    await persist(snapshot(get()));
  },

  setInterests: async (interests) => {
    set({ interests });
    await persist(snapshot(get()));
  },

  completeOnboarding: async () => {
    set({ onboardingDone: true });
    track({ name: 'onboarding_complete' });
    await persist(snapshot(get()));
  },

  replaceAll: async (data) => {
    set({ ...data });
    await persist(snapshot(get()));
  },
}));

export function usePreferences() {
  const state = usePreferencesStore();
  useEffect(() => {
    void usePreferencesStore.getState().hydrate();
  }, []);
  return state;
}

export { usePreferencesStore };
