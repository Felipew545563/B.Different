/** Conversão de linhas Supabase → tipos de domínio (ESPECIFICACAO §5). */
import type { Category, Quote } from '@/types/domain';

/** Forma devolvida pelo select com joins (autor e categoria). */
export interface RawQuoteRow {
  id: string;
  text: string;
  language: string;
  source_url: string | null;
  source_reference: string | null;
  is_premium: boolean;
  is_featured: boolean;
  authors: { name: string } | { name: string }[] | null;
  categories: { slug: string } | { slug: string }[] | null;
}

export interface RawCategoryRow {
  id: string;
  slug: string;
  name: string;
  sort_order: number;
  is_premium: boolean;
}

/** Relações to-one podem vir como objeto ou como array de um elemento. */
function one<T>(rel: T | T[] | null): T | null {
  if (rel == null) return null;
  return Array.isArray(rel) ? (rel[0] ?? null) : rel;
}

export function mapQuote(row: RawQuoteRow): Quote {
  return {
    id: row.id,
    text: row.text,
    authorName: one(row.authors)?.name ?? null,
    categorySlug: one(row.categories)?.slug ?? null,
    language: row.language,
    sourceUrl: row.source_url,
    sourceReference: row.source_reference,
    isPremium: row.is_premium,
    isFeatured: row.is_featured,
  };
}

export function mapCategory(row: RawCategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    sortOrder: row.sort_order,
    isPremium: row.is_premium,
  };
}

export const QUOTE_SELECT =
  'id,text,language,source_url,source_reference,is_premium,is_featured,authors(name),categories(slug)';
