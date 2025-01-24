import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface RateLimitStore {
  [ip: string]: {
    count: number;
    resetTime: number;
  };
}

// In-memory store for rate limiting
const store: RateLimitStore = {};

// Rate limit configuration
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 60; // Maximum requests per window
const CLEANUP_INTERVAL = 5 * 60 * 1000; // Cleanup every 5 minutes

// Cleanup function to remove expired entries
function cleanupStore() {
  const now = Date.now();
  Object.keys(store).forEach((ip) => {
    if (store[ip].resetTime < now) {
      delete store[ip];
    }
  });
}

// Start periodic cleanup
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupStore, CLEANUP_INTERVAL);
}

export function getRateLimitInfo(ip: string) {
  const now = Date.now();

  // Clean up expired entries
  if (store[ip] && store[ip].resetTime < now) {
    delete store[ip];
  }

  // Initialize or get existing record
  if (!store[ip]) {
    store[ip] = {
      count: 0,
      resetTime: now + RATE_LIMIT_WINDOW
    };
  }

  return store[ip];
}

export function isRateLimited(ip: string): boolean {
  const rateLimitInfo = getRateLimitInfo(ip);
  return rateLimitInfo.count >= MAX_REQUESTS;
}

export function incrementCounter(ip: string): void {
  const rateLimitInfo = getRateLimitInfo(ip);
  rateLimitInfo.count++;
}

export function getRateLimitResponse(ip: string) {
  const rateLimitInfo = getRateLimitInfo(ip);
  const remainingTime = Math.ceil(
    (rateLimitInfo.resetTime - Date.now()) / 1000
  );

  return new NextResponse(
    JSON.stringify({
      error: 'Rate limit exceeded',
      message: `Too many requests. Please try again in ${remainingTime} seconds.`
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'X-RateLimit-Limit': MAX_REQUESTS.toString(),
        'X-RateLimit-Remaining': (
          MAX_REQUESTS - rateLimitInfo.count
        ).toString(),
        'X-RateLimit-Reset': rateLimitInfo.resetTime.toString()
      }
    }
  );
}
