/**
 * Fundos de foto para o editor (ESPECIFICACAO §7.4, §9.1 — Premium).
 *
 * As imagens vivem no Supabase **Storage** (bucket público `backgrounds`), para se
 * atualizarem sem nova versão na loja. Sem Supabase configurado, devolve lista vazia
 * (o editor mostra só cores sólidas). Nunca quebra em modo visitante/offline.
 */
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/constants/config';
import { logger } from '@/lib/logger';

export interface PhotoBackground {
  id: string;
  url: string;
}

const BUCKET = 'backgrounds';

export async function fetchPhotoBackgrounds(): Promise<PhotoBackground[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .list('', { limit: 50, sortBy: { column: 'name', order: 'asc' } });
    if (error) {
      logger.error('fetchPhotoBackgrounds falhou', error);
      return [];
    }
    return (data ?? [])
      .filter((f) => f.name && !f.name.startsWith('.'))
      .map((f) => ({
        id: f.id ?? f.name,
        url: supabase.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl,
      }));
  } catch (err) {
    logger.error('fetchPhotoBackgrounds exceção', err);
    return [];
  }
}
