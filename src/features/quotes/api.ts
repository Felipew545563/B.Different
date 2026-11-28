/**
 * Camada de acesso a dados de frases (ESPECIFICACAO §5, §9.1 conteúdo dinâmico).
 *
 * Estratégia: se o Supabase estiver configurado (.env), lê de lá (conteúdo dinâmico,
 * sem precisar de nova versão na loja — §9). Caso contrário, usa a seed LOCAL, para
 * a app continuar funcional em modo visitante/offline (§5.4, §4.1 estado offline).
 * As assinaturas são iguais às da Fase 1 — os ecrãs não mudam.
 */
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/constants/config';
import { logger } from '@/lib/logger';
import type { Category, Quote } from '@/types/domain';
import {
  mapCategory,
  mapQuote,
  QUOTE_SELECT,
  type RawCategoryRow,
  type RawQuoteRow,
} from './mappers';
import { localCategories, localQuotes } from './localQuotes';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function fetchQuotes(language = 'pt'): Promise<Quote[]> {
  if (!isSupabaseConfigured) {
    await delay(200);
    return localQuotes.filter((q) => q.language === language);
  }
  const { data, error } = await supabase
    .from('quotes')
    .select(QUOTE_SELECT)
    .eq('is_published', true)
    .eq('language', language);
  if (error) {
    logger.error('fetchQuotes falhou', error);
    throw error;
  }
  return (data as unknown as RawQuoteRow[]).map(mapQuote);
}

export async function fetchQuoteById(id: string): Promise<Quote | null> {
  if (!isSupabaseConfigured) {
    await delay(120);
    return localQuotes.find((q) => q.id === id) ?? null;
  }
  const { data, error } = await supabase
    .from('quotes')
    .select(QUOTE_SELECT)
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle();
  if (error) {
    logger.error('fetchQuoteById falhou', error);
    throw error;
  }
  return data ? mapQuote(data as unknown as RawQuoteRow) : null;
}

export async function fetchCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) {
    await delay(120);
    return [...localCategories].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const { data, error } = await supabase
    .from('categories')
    .select('id,slug,name,sort_order,is_premium')
    .order('sort_order', { ascending: true });
  if (error) {
    logger.error('fetchCategories falhou', error);
    throw error;
  }
  return (data as RawCategoryRow[]).map(mapCategory);
}

/**
 * Filtros de pesquisa (ESPECIFICACAO §7.2).
 * Básico (gratuito): só `query` de texto. Avançado (Premium): autor, idioma, categoria.
 * O gating Premium é feito na UI (ecrã Explorar) via usePremium() — a API é neutra.
 */
export interface SearchFilters {
  /** Idioma das frases. */
  language?: string;
  /** Nome (ou parte) do autor. */
  author?: string | null;
  /** Slug de categoria. */
  categorySlug?: string | null;
}

export async function searchQuotes(
  query: string,
  filters: SearchFilters = {},
): Promise<Quote[]> {
  const q = query.trim();
  const language = filters.language ?? 'pt';
  const author = filters.author?.trim() || null;
  const categorySlug = filters.categorySlug || null;

  if (!isSupabaseConfigured) {
    await delay(180);
    let base = localQuotes.filter((it) => it.language === language);
    if (q.length > 0) {
      const lower = q.toLowerCase();
      base = base.filter((it) => it.text.toLowerCase().includes(lower));
    }
    if (author) {
      const lowerA = author.toLowerCase();
      base = base.filter((it) => (it.authorName ?? '').toLowerCase().includes(lowerA));
    }
    if (categorySlug) base = base.filter((it) => it.categorySlug === categorySlug);
    return base;
  }

  // Joins `!inner` quando filtramos por relação (autor/categoria).
  let select = QUOTE_SELECT;
  if (categorySlug) select = select.replace('categories(slug)', 'categories!inner(slug)');
  if (author) select = select.replace('authors(name)', 'authors!inner(name)');

  let builder = supabase
    .from('quotes')
    .select(select)
    .eq('is_published', true)
    .eq('language', language);
  if (q.length > 0) builder = builder.ilike('text', `%${q}%`);
  if (author) builder = builder.ilike('authors.name', `%${author}%`);
  if (categorySlug) builder = builder.eq('categories.slug', categorySlug);

  const { data, error } = await builder;
  if (error) {
    logger.error('searchQuotes falhou', error);
    throw error;
  }
  return (data as unknown as RawQuoteRow[]).map(mapQuote);
}

export async function fetchQuotesByCategory(
  slug: string,
  language = 'pt',
): Promise<Quote[]> {
  if (!isSupabaseConfigured) {
    await delay(180);
    return localQuotes.filter((q) => q.language === language && q.categorySlug === slug);
  }
  const { data, error } = await supabase
    .from('quotes')
    .select(`${QUOTE_SELECT.replace('categories(slug)', 'categories!inner(slug)')}`)
    .eq('is_published', true)
    .eq('language', language)
    .eq('categories.slug', slug);
  if (error) {
    logger.error('fetchQuotesByCategory falhou', error);
    throw error;
  }
  return (data as unknown as RawQuoteRow[]).map(mapQuote);
}
