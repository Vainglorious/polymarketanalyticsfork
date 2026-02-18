import { NextResponse } from 'next/server';
import { db } from '@/lib/postgres';
import { emailOtps } from '@/lib/schemas/users.sql';
import { eq } from 'drizzle-orm';
import { sendOtpEmail } from '@/lib/ses';
import crypto from 'crypto';

// In-memory rate limiter: email -> timestamps of recent sends
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX = 3;

function isRateLimited(email: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(email) || [];
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW);
  rateLimitMap.set(email, recent);
  return recent.length >= RATE_LIMIT_MAX;
}

function recordSend(email: string) {
  const timestamps = rateLimitMap.get(email) || [];
  timestamps.push(Date.now());
  rateLimitMap.set(email, timestamps);
}

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isRateLimited(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Generate 6-digit OTP
    const code = crypto.randomInt(100000, 999999).toString();
    // console.log("code",code)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete existing OTPs for this email, then insert new one
    await db.delete(emailOtps).where(eq(emailOtps.email, normalizedEmail));
    await db.insert(emailOtps).values({
      email: normalizedEmail,
      code,
      expiresAt
    });

    // Send email via SES
    await sendOtpEmail(normalizedEmail, code);

    recordSend(normalizedEmail);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Auth] Error sending OTP:', error);
    return NextResponse.json(
      { error: 'Failed to send verification code' },
      { status: 500 }
    );
  }
}
