import { NextResponse, type NextRequest } from 'next/server';

const COOKIE = 'admin_auth';

export function middleware(req: NextRequest) {
  const token = process.env.ADMIN_SESSION_SECRET ?? 'dev-session-secret';
  const authed = req.cookies.get(COOKIE)?.value === token;
  const isLogin = req.nextUrl.pathname.startsWith('/login');

  if (!authed && !isLogin) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (authed && isLogin) {
    return NextResponse.redirect(new URL('/quotes', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
