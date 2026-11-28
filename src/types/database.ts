/**
 * Formas das linhas da base de dados Supabase (ESPECIFICACAO §5.2).
 * Quando o projeto Supabase estiver criado, substituir por tipos gerados:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 */
export interface DbQuote {
  id: string;
  text: string;
  author_id: string | null;
  category_id: string | null;
  language: string;
  source_url: string | null;
  source_reference: string | null;
  is_premium: boolean;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbCategory {
  id: string;
  slug: string;
  name: string;
  sort_order: number;
  is_premium: boolean;
  created_at: string;
}

export interface DbAuthor {
  id: string;
  name: string;
  bio: string | null;
  created_at: string;
}

export interface DbUserEntitlement {
  user_id: string;
  is_premium: boolean;
  product_id: string | null;
  expires_at: string | null;
  updated_at: string;
}
