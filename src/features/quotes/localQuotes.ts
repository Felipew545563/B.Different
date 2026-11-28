/**
 * Dados-semente LOCAIS (ESPECIFICACAO §5.4, Fase 1).
 * Conteúdo ORIGINAL, escrito para esta app — não copiado de terceiros (§0.4).
 * Na Fase 2 estes dados passam a vir do Supabase; a forma é a mesma.
 */
import type { Category, Quote } from '@/types/domain';

export const localCategories: Category[] = [
  { id: 'c1', slug: 'disciplina', name: 'Disciplina', sortOrder: 1, isPremium: false },
  { id: 'c2', slug: 'sucesso', name: 'Sucesso', sortOrder: 2, isPremium: false },
  { id: 'c3', slug: 'autoconfianca', name: 'Autoconfiança', sortOrder: 3, isPremium: false },
  { id: 'c4', slug: 'treino', name: 'Treino', sortOrder: 4, isPremium: false },
  { id: 'c5', slug: 'felicidade', name: 'Felicidade', sortOrder: 5, isPremium: false },
  { id: 'c6', slug: 'desenvolvimento', name: 'Desenvolvimento', sortOrder: 6, isPremium: false },
  { id: 'c7', slug: 'filosofia', name: 'Filosofia', sortOrder: 7, isPremium: true },
];

export const localQuotes: Quote[] = [
  { id: 'q1', text: 'Começa pequeno, mas começa hoje.', authorName: null, categorySlug: 'disciplina', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: true },
  { id: 'q2', text: 'A constância vence o talento quando o talento descansa.', authorName: null, categorySlug: 'disciplina', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q3', text: 'O sucesso é a soma de pequenos esforços repetidos todos os dias.', authorName: null, categorySlug: 'sucesso', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: true },
  { id: 'q4', text: 'Não esperes pela motivação. Cria o hábito e ela aparece.', authorName: null, categorySlug: 'disciplina', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q5', text: 'Acredita primeiro tu; o resto do mundo segue depois.', authorName: null, categorySlug: 'autoconfianca', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q6', text: 'Cada repetição aproxima-te de quem queres ser.', authorName: null, categorySlug: 'treino', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q7', text: 'A felicidade mora nas coisas simples que fazemos com atenção.', authorName: null, categorySlug: 'felicidade', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q8', text: 'Hoje é um bom dia para dar o próximo passo.', authorName: null, categorySlug: 'desenvolvimento', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q9', text: 'Falhar é apenas a forma como aprendes mais depressa.', authorName: null, categorySlug: 'desenvolvimento', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q10', text: 'Disciplina é lembrares-te do que queres quando apetece desistir.', authorName: null, categorySlug: 'disciplina', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q11', text: 'O corpo faz o que a mente acredita ser possível.', authorName: null, categorySlug: 'treino', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q12', text: 'A tua única concorrência és tu de ontem.', authorName: null, categorySlug: 'sucesso', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q13', text: 'Confia no processo mesmo quando não vês o resultado.', authorName: null, categorySlug: 'autoconfianca', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q14', text: 'Gratidão transforma o que tens em suficiente.', authorName: null, categorySlug: 'felicidade', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
  { id: 'q15', text: 'Crescer dói menos do que ficar parado.', authorName: null, categorySlug: 'desenvolvimento', language: 'pt', sourceUrl: null, sourceReference: null, isPremium: false, isFeatured: false },
];
