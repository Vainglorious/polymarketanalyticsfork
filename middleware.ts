import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const API_LIMIT = 200;
const GENERAL_LIMIT = 60;

// Simple in-memory store with automatic cleanup
class RateLimiter {
  private windowMs: number;
  private maxRequests: number;
  private cache: Map<string, { count: number; resetTime: number }>;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(windowMs = 60 * 1000, maxRequests = 60) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.cache = new Map();

    // Only set up cleanup interval in environments where it makes sense
    if (
      typeof globalThis !== 'undefined' &&
      typeof setInterval === 'function'
    ) {
      // Clean up expired entries every minute, but not more often than half the window time
      const cleanupTime = Math.max(60 * 1000, this.windowMs / 2);
      this.cleanupInterval = setInterval(() => this.cleanup(), cleanupTime);

      // Prevent keeping the process alive
      if (this.cleanupInterval && this.cleanupInterval.unref) {
        this.cleanupInterval.unref();
      }
    }
  }

  cleanup() {
    const now = Date.now();
    for (const [key, data] of this.cache.entries()) {
      if (now > data.resetTime) {
        this.cache.delete(key);
      }
    }
  }

  // Returns true if request should be allowed, false if it exceeds rate limit
  allowRequest(key: string): boolean {
    const now = Date.now();

    // Opportunistic cleanup - check and remove current key if expired
    const existing = this.cache.get(key);
    if (existing && now > existing.resetTime) {
      this.cache.delete(key);
    }

    if (!this.cache.has(key)) {
      this.cache.set(key, {
        count: 1,
        resetTime: now + this.windowMs
      });
      return true;
    }

    const data = this.cache.get(key)!;

    // Increment count
    data.count += 1;

    // Check if over limit
    return data.count <= this.maxRequests;
  }

  // Gets remaining requests in current window
  getRemainingRequests(key: string): number {
    const data = this.cache.get(key);
    if (!data || Date.now() > data.resetTime) return this.maxRequests;
    return Math.max(0, this.maxRequests - data.count);
  }
}

// Create limiters with singleton pattern to ensure they're only created once
let apiLimiter: RateLimiter;
let generalLimiter: RateLimiter;

// Initialize the limiters
function getLimiters() {
  if (!apiLimiter) {
    apiLimiter = new RateLimiter(60 * 1000, API_LIMIT); // 200 requests per minute
  }
  if (!generalLimiter) {
    generalLimiter = new RateLimiter(60 * 1000, GENERAL_LIMIT); // 60 requests per minute
  }
  return { apiLimiter, generalLimiter };
}

export function middleware(request: NextRequest) {
  // Get IP address with fallbacks
  const ip =
    request.ip ||
    request.headers.get('x-forwarded-for')?.split(',')[0] ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1';

  // Check if request is from Google crawler
  const userAgent = request.headers.get('user-agent') || '';
  const isGoogleCrawler =
    userAgent.toLowerCase().includes('googlebot') ||
    userAgent.toLowerCase().includes('google-webmaster-tools');

  // If it's a Google crawler, allow the request without rate limiting
  if (isGoogleCrawler) {
    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Limit', 'unlimited');
    response.headers.set('X-RateLimit-Remaining', 'unlimited');
    return response;
  }

  // Determine if this is an API request
  const isApiRequest = request.nextUrl.pathname.startsWith('/api/');

  // Get limiters
  const { apiLimiter, generalLimiter } = getLimiters();

  // Choose appropriate limiter
  const limiter = isApiRequest ? apiLimiter : generalLimiter;

  // Create a unique key based on IP and whether it's an API request
  const key = `${ip}:${isApiRequest ? 'api' : 'general'}`;

  // Check if request is allowed
  const allowed = limiter.allowRequest(key);

  if (!allowed) {
    // Return 429 Too Many Requests
    return new NextResponse(
      JSON.stringify({
        success: false,
        message: 'Too many requests, please try again later.'
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': '30',
          'X-RateLimit-Limit': isApiRequest ? API_LIMIT.toString() : GENERAL_LIMIT.toString(),
          'X-RateLimit-Remaining': '0',
          // Add cache control to prevent caching the 429 response
          'Cache-Control':
            'no-store, no-cache, must-revalidate, proxy-revalidate',
          Pragma: 'no-cache',
          Expires: '0'
        }
      }
    );
  }

  // Allow the request with rate limit headers
  const response = NextResponse.next();

  // Add headers to show rate limit info
  response.headers.set('X-RateLimit-Limit', isApiRequest ? API_LIMIT.toString() : GENERAL_LIMIT.toString());
  response.headers.set(
    'X-RateLimit-Remaining',
    limiter.getRemainingRequests(key).toString()
  );

  return response;
}

// Configure which paths this middleware runs on
export const config = {
  matcher: [
    // Apply to all API routes
    '/api/:path*',
    // Apply to specific pages that might be targeted
    '/tags/:path*',
    '/terminal',
    '/creators/:path*',
    '/markets/:path*',
    '/traders/:path*'
  ]
};
