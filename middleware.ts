import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simple in-memory store with automatic cleanup
class RateLimiter {
  private windowMs: number;
  private maxRequests: number;
  private cache: Map<string, { count: number; resetTime: number }>;

  constructor(windowMs = 60 * 1000, maxRequests = 60) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.cache = new Map();

    // Clean up expired entries every minute
    setInterval(() => this.cleanup(), 60 * 1000);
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

    if (!this.cache.has(key)) {
      this.cache.set(key, {
        count: 1,
        resetTime: now + this.windowMs
      });
      return true;
    }

    const data = this.cache.get(key)!;

    // Reset if window has expired
    if (now > data.resetTime) {
      this.cache.set(key, {
        count: 1,
        resetTime: now + this.windowMs
      });
      return true;
    }

    // Increment count
    data.count += 1;
    this.cache.set(key, data);

    // Check if over limit
    return data.count <= this.maxRequests;
  }

  // Gets remaining requests in current window
  getRemainingRequests(key: string): number {
    const data = this.cache.get(key);
    if (!data) return this.maxRequests;
    return Math.max(0, this.maxRequests - data.count);
  }
}

// API route rate limiter (more strict)
const apiLimiter = new RateLimiter(60 * 1000, 60); // 60 requests per minute

// General routes rate limiter (more permissive)
const generalLimiter = new RateLimiter(60 * 1000, 15); // 15 requests per minute

export function middleware(request: NextRequest) {
  // Get IP address
  const ip = request.ip || '127.0.0.1';

  // Determine if this is an API request
  const isApiRequest = request.nextUrl.pathname.startsWith('/api/');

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
          'Retry-After': '60'
        }
      }
    );
  }

  // Allow the request with rate limit headers
  const response = NextResponse.next();

  // Add headers to show rate limit info
  response.headers.set('X-RateLimit-Limit', isApiRequest ? '60' : '15');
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
    '/tags',
    '/tags/:path*',
    '/terminal',
    '/creators',
    '/creators/:path*',
    '/markets',
    '/markets/:path*',
    '/traders',
    '/traders/:path*'
  ]
};
