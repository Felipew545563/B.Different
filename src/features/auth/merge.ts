/**
 * Merge visitante → conta (ESPECIFICACAO §5.4, Fase 3).
 * Ao autenticar, empurra favoritos e preferências locais para o Supabase.
 * Idempotente (upsert), para poder correr sempre que há login.
 */
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/constants/config';
import { logger } from '@/lib/logger';
import { useFavoritesStore } from '@/features/favorites/useFavorites';
import { usePreferencesStore } from '@/features/preferences/usePreferences';

export async function mergeGuestData(userId: string): Promise<void> {
  if (!isSupabaseConfigured) return;

  // Favoritos locais → user_favorites (ignora ids que não sejam frases válidas).
  const ids = useFavoritesStore.getState().ids;
  if (ids.length > 0) {
    const rows = ids.map((quote_id) => ({ user_id: userId, quote_id }));
    const { error } = await supabase
      .from('user_favorites')
      .upsert(rows, { onConflict: 'user_id,quote_id', ignoreDuplicates: true });
    if (error) logger.warn('Merge de favoritos parcial/falhou (ids locais?)', error);
  }

  // Preferências locais → user_preferences.
  const prefs = usePreferencesStore.getState();
  const { error: prefErr } = await supabase.from('user_preferences').upsert(
    {
      user_id: userId,
      language: prefs.language,
      theme: prefs.theme,
      interests: prefs.interests,
      onboarding_done: prefs.onboardingDone,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (prefErr) logger.warn('Merge de preferências falhou', prefErr);
}
