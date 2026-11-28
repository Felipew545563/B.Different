/**
 * Livros recomendados + links de afiliado (ESPECIFICACAO §12 Fase 7).
 *
 * Referências reais de livros de desenvolvimento pessoal (título + autor). O link é
 * de PESQUISA (não um produto específico) com a tag de afiliado anexada, para não
 * depender de ASINs e respeitar regiões diferentes. Sem tag configurada, link neutro.
 */
import { config } from '@/constants/config';

export interface BookRec {
  id: string;
  title: string;
  author: string;
  /** Chave i18n para uma breve nota (porquê ler). */
  noteKey: string;
}

export const BOOKS: BookRec[] = [
  { id: 'atomic-habits', title: 'Hábitos Atómicos', author: 'James Clear', noteKey: 'books.notes.habits' },
  { id: 'power-of-habit', title: 'O Poder do Hábito', author: 'Charles Duhigg', noteKey: 'books.notes.power' },
  { id: 'mindset', title: 'Mindset', author: 'Carol Dweck', noteKey: 'books.notes.mindset' },
  { id: 'essentialism', title: 'Essencialismo', author: 'Greg McKeown', noteKey: 'books.notes.essentialism' },
  { id: 'start-with-why', title: 'Começa com o Porquê', author: 'Simon Sinek', noteKey: 'books.notes.why' },
];

/** Constrói o URL de pesquisa Amazon com a tag de afiliado (se configurada). */
export function buildAffiliateUrl(book: BookRec): string {
  const q = encodeURIComponent(`${book.title} ${book.author}`);
  const base = `https://www.amazon.com/s?k=${q}`;
  return config.amazonAffiliateTag
    ? `${base}&tag=${encodeURIComponent(config.amazonAffiliateTag)}`
    : base;
}
