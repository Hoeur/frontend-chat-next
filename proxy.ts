import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login', '/register'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  // A non-HttpOnly session indicator cookie set by the client on login
  const isLoggedIn = request.cookies.has('chat-session');

  if (!isPublic && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (isPublic && isLoggedIn) {
    return NextResponse.redirect(new URL('/chat', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
