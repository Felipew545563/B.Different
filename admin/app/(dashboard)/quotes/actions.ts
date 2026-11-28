'use server';

import { revalidatePath } from 'next/cache';
import { getAdminClient } from '@/lib/supabaseAdmin';

function str(form: FormData, key: string): string {
  return String(form.get(key) ?? '').trim();
}
function orNull(v: string): string | null {
  return v.length > 0 ? v : null;
}

export async function createQuote(form: FormData) {
  const text = str(form, 'text');
  if (!text) return;

  const supabase = getAdminClient();
  const { error } = await supabase.from('quotes').insert({
    text,
    author_id: orNull(str(form, 'author_id')),
    category_id: orNull(str(form, 'category_id')),
    language: str(form, 'language') || 'pt',
    source_reference: orNull(str(form, 'source_reference')),
    is_premium: form.get('is_premium') === 'on',
    is_published: form.get('is_published') === 'on',
  });
  if (error) throw new Error(error.message);
  revalidatePath('/quotes');
}

export async function setPublished(form: FormData) {
  const id = str(form, 'id');
  const next = str(form, 'next') === 'true';
  const supabase = getAdminClient();
  const { error } = await supabase
    .from('quotes')
    .update({ is_published: next, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/quotes');
}

export async function setFeatured(form: FormData) {
  const id = str(form, 'id');
  const next = str(form, 'next') === 'true';
  const supabase = getAdminClient();
  const { error } = await supabase
    .from('quotes')
    .update({ is_featured: next, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/quotes');
}

export async function deleteQuote(form: FormData) {
  const id = str(form, 'id');
  const supabase = getAdminClient();
  const { error } = await supabase.from('quotes').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/quotes');
}
