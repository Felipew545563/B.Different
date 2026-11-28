/** Hooks de dados (TanStack Query) — única forma de aceder a frases (ESPECIFICACAO §2). */
import { useQuery } from '@tanstack/react-query';
import {
  fetchCategories,
  fetchQuoteById,
  fetchQuotes,
  fetchQuotesByCategory,
  searchQuotes,
  type SearchFilters,
} from './api';

export const quoteKeys = {
  all: ['quotes'] as const,
  list: (lang: string) => ['quotes', 'list', lang] as const,
  byId: (id: string) => ['quotes', 'byId', id] as const,
  byCategory: (slug: string) => ['quotes', 'category', slug] as const,
  categories: ['categories'] as const,
  search: (q: string, filters: SearchFilters = {}) =>
    ['quotes', 'search', q, filters] as const,
};

export function useQuotes(language = 'pt') {
  return useQuery({ queryKey: quoteKeys.list(language), queryFn: () => fetchQuotes(language) });
}

export function useQuote(id: string) {
  return useQuery({ queryKey: quoteKeys.byId(id), queryFn: () => fetchQuoteById(id), enabled: !!id });
}

export function useCategories() {
  return useQuery({ queryKey: quoteKeys.categories, queryFn: fetchCategories });
}

export function useQuotesByCategory(slug: string) {
  return useQuery({
    queryKey: quoteKeys.byCategory(slug),
    queryFn: () => fetchQuotesByCategory(slug),
    enabled: !!slug,
  });
}

export function useSearchQuotes(query: string, filters: SearchFilters = {}) {
  return useQuery({
    queryKey: quoteKeys.search(query, filters),
    queryFn: () => searchQuotes(query, filters),
  });
}
