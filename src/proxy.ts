import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { rateLimit, getClientIp } from './lib/rateLimit';
import { getToken } from 'next-auth/jwt';

const intlMiddleware = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Apply rate limiting to sensitive API routes
  if (
    pathname === '/api/signup' ||
    pathname.startsWith('/api/auth/callback/credentials') ||
    pathname === '/api/checkout' ||
    pathname === '/api/user/avatar'
  ) {
    const ip = getClientIp(request);

    // Checkout: max 5 requests per minute
    if (pathname === '/api/checkout') {
      const isAllowed = rateLimit(ip, 5, 60000);
      if (!isAllowed) {
        return new NextResponse(
          JSON.stringify({ message: "Too many requests. Please try again in a minute." }),
          { status: 429, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }
    // Avatar upload: max 1 requests per 15 minutes
    else if (pathname === '/api/user/avatar') {
      const isAllowed = rateLimit(ip, 1, 15 * 60000);
      if (!isAllowed) {
        return new NextResponse(
          JSON.stringify({ message: "Too many avatar uploads. Please wait before trying again." }),
          { status: 429, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }
    // Signup / Login: max 5 requests per minute
    else {
      const isAllowed = rateLimit(ip, 5, 60000);
      if (!isAllowed) {
        return new NextResponse(
          JSON.stringify({ message: "Too many requests. Please try again in a minute." }),
          { status: 429, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }
  }

  // Handle all API routes
  if (pathname.startsWith('/api/')) {
    // Exceptions for pending_deletion check
    const isExcludedFromDeletionCheck =
      pathname.startsWith('/api/auth/') ||
      pathname === '/api/user/restore' ||
      pathname === '/api/health' ||
      pathname.startsWith('/api/cron/');

    if (!isExcludedFromDeletionCheck) {
      const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
      
      // If user is logged in but pending deletion, block API usage
      if (token && token.status === "pending_deletion") {
        return new NextResponse(
          JSON.stringify({ error: "Account is pending deletion. Please restore your account to continue." }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/',
    '/(en|th)/:path*',
    '/api/:path*'
  ]
};
