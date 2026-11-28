'use server';

import { redirect } from 'next/navigation';
import { setSession } from '@/lib/auth';

export async function loginAction(formData: FormData) {
  const password = String(formData.get('password') ?? '');
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    redirect('/login?error=config');
  }
  if (password && password === expected) {
    await setSession();
    redirect('/quotes');
  }
  redirect('/login?error=invalid');
}
