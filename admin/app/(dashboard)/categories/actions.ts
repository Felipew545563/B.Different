'use server';

import { revalidatePath } from 'next/cache';
import { getAdminClient } from '@/lib/supabaseAdmin';

function str(form: FormData, key: string): string {
  return String(form.get(key) ?? '').trim();
}

export async function createCategory(form: FormData) {
  const slug = str(form, 'slug').toLowerCase();
  const name = str(form, 'name');
  if (!slug || !name) return;

  const supabase = getAdminClient();
  const { error } = await supabase.from('categories').insert({
    slug,
    name,
    sort_order: Number(str(form, 'sort_order')) || 0,
    is_premium: form.get('is_premium') === 'on',
  });
  if (error) throw new Error(error.message);
  revalidatePath('/categories');
  revalidatePath('/quotes');
}

export async function setCategoryPremium(form: FormData) {
  const id = str(form, 'id');
  const next = str(form, 'next') === 'true';
  const supabase = getAdminClient();
  const { error } = await supabase
    .from('categories')
    .update({ is_premium: next })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/categories');
}

export async function deleteCategory(form: FormData) {
  const id = str(form, 'id');
  const supabase = getAdminClient();
  // on delete set null em quotes.category_id — as frases ficam sem categoria, não são apagadas.
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/categories');
  revalidatePath('/quotes');
}
