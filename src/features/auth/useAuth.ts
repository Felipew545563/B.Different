/**
 * Sessão de autenticação (ESPECIFICACAO §7.5, Fase 3).
 * A conta é OPCIONAL: sem login, o utilizador é visitante (dados locais).
 */
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/constants/config';
import { logger } from '@/lib/logger';
import { identifyUser, logoutUser } from '@/lib/revenuecat';
import { usePremiumStore } from '@/features/premium/usePremium';
import { mergeGuestData } from './merge';

type Status = 'loading' | 'signedIn' | 'guest';

interface AuthState {
  status: Status;
  userId: string | null;
  email: string | null;
  initialized: boolean;
  init: () => () => void;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  userId: null,
  email: null,
  initialized: false,

  init: () => {
    if (!isSupabaseConfigured) {
      set({ status: 'guest' });
      return () => {};
    }
    if (get().initialized) return () => {};
    set({ initialized: true });

    void supabase.auth.getSession().then(({ data }) => {
      const session = data.session;
      set({
        status: session ? 'signedIn' : 'guest',
        userId: session?.user.id ?? null,
        email: session?.user.email ?? null,
      });
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      set({
        status: session ? 'signedIn' : 'guest',
        userId: session?.user.id ?? null,
        email: session?.user.email ?? null,
      });
      if (session?.user.id) {
        const uid = session.user.id;
        void mergeGuestData(uid).catch((e) => logger.error('mergeGuestData falhou', e));
        // Liga a identidade ao RevenueCat para o webhook saber de quem é a compra (§9.5).
        void identifyUser(uid).then(() => usePremiumStore.getState().refresh());
      } else {
        void logoutUser().then(() => usePremiumStore.getState().refresh());
      }
    });

    return () => sub.subscription.unsubscribe();
  },

  signUp: async (email, password) => {
    if (!isSupabaseConfigured) return { error: 'Supabase não configurado.' };
    const { error } = await supabase.auth.signUp({ email, password });
    return { error: error?.message ?? null };
  },

  signIn: async (email, password) => {
    if (!isSupabaseConfigured) return { error: 'Supabase não configurado.' };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  },

  signOut: async () => {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
  },
}));

export function useAuth() {
  return useAuthStore();
}
