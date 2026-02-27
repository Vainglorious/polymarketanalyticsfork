import { NextResponse } from 'next/server';
import { db } from '@/lib/postgres';
import { emailOtps, users, loginDetails } from '@/lib/schemas/users.sql';
import { eq } from 'drizzle-orm';
import { createSessionToken, setSessionCookie } from '@/lib/session';
import { tryAutoMigrate, assignTierFromPrivy } from '@/lib/autoMigrate';

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email and code are required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Look up OTP record
    const [otpRecord] = await db
      .select()
      .from(emailOtps)
      .where(eq(emailOtps.email, normalizedEmail))
      .limit(1);

    if (!otpRecord) {
      return NextResponse.json(
        { error: 'No verification code found. Please request a new one.' },
        { status: 400 }
      );
    }

    // Check expiry
    if (new Date() > otpRecord.expiresAt) {
      await db.delete(emailOtps).where(eq(emailOtps.email, normalizedEmail));
      return NextResponse.json(
        { error: 'Code expired. Please request a new one.' },
        { status: 400 }
      );
    }

    // Check attempts
    if ((otpRecord.attempts ?? 0) >= 5) {
      await db.delete(emailOtps).where(eq(emailOtps.email, normalizedEmail));
      return NextResponse.json(
        { error: 'Too many failed attempts. Please request a new code.' },
        { status: 400 }
      );
    }

    // Verify code
    if (otpRecord.code !== code) {
      await db
        .update(emailOtps)
        .set({ attempts: (otpRecord.attempts ?? 0) + 1 })
        .where(eq(emailOtps.email, normalizedEmail));
      return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
    }

    // Success — delete OTP
    await db.delete(emailOtps).where(eq(emailOtps.email, normalizedEmail));

    // Find or create user by email
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (!user) {
      [user] = await db
        .insert(users)
        .values({ email: normalizedEmail })
        .returning();
    }

    // Log login details
    try {
      await db.insert(loginDetails).values({
        userId: user.id,
        loginMethod: 'email'
      });
    } catch (err) {
      console.error('[Auth] Failed to log login details (non-fatal):', err);
    }

    // Create session and set cookie
    const token = await createSessionToken(user.id);
    await setSessionCookie(token);

    // Try auto-migrate from old Privy data
    let autoMigrated = { migrated: false, count: 0 };
    try {
      const result = await tryAutoMigrate(user.id, { email: normalizedEmail });
      autoMigrated = { migrated: result.migrated, count: result.count ?? 0 };
    } catch (err) {
      console.error('[Auth] Auto-migrate error (non-fatal):', err);
    }

    // Assign date-based tier from Privy signup (non-fatal)
    try {
      await assignTierFromPrivy(user.id, { email: normalizedEmail });
    } catch (err) {
      console.error('[Auth] Tier assignment error (non-fatal):', err);
    }

    return NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email },
      autoMigrated
    });
  } catch (error) {
    console.error('[Auth] Error verifying OTP:', error);
    return NextResponse.json(
      { error: 'Failed to verify code' },
      { status: 500 }
    );
  }
}
