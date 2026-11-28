'use server';

import { revalidatePath } from 'next/cache';
import { getAdminClient } from '@/lib/supabaseAdmin';

function str(form: FormData, key: string): string {
  return String(form.get(key) ?? '').trim();
}

export async function createAuthor(form: FormData) {
  const name = str(form, 'name');
  if (!name) return;
  const supabase = getAdminClient();
  const { error } = await supabase.from('authors').insert({
    name,
    bio: str(form, 'bio') || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath('/authors');
  revalidatePath('/quotes');
}

export async function deleteAuthor(form: FormData) {
  const id = str(form, 'id');
  const supabase = getAdminClient();
  // on delete set null em quotes.author_id — as frases ficam sem autor, não são apagadas.
  const { error } = await supabase.from('authors').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/authors');
  revalidatePath('/quotes');
}
