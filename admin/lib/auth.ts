import 'server-only';
import { cookies } from 'next/headers';

const COOKIE = 'admin_auth';

export function sessionToken(): string {
  return process.env.ADMIN_SESSION_SECRET ?? 'dev-session-secret';
}

export async function isAuthed(): Promise<boolean> {
  const store = await cookies();
  return store.get(COOKIE)?.value === sessionToken();
}

export async function setSession(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 8, // 8h
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}
