import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  isRateLimited,
  incrementCounter,
  getRateLimitResponse
} from './app/api/middleware/rateLimit';

export function middleware(request: NextRequest) {
  // Only apply rate limiting to API routes
  if (!request.nextUrl.pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Get IP address from headers or connection
  const ip =
    request.headers.get('x-forwarded-for') ||
    request.ip ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  // Check if rate limited
  if (isRateLimited(ip)) {
    return getRateLimitResponse(ip);
  }

  // Increment counter for this IP
  incrementCounter(ip);

  // Continue with the request
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*'
};
