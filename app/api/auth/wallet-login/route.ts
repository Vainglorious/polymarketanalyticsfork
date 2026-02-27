import { NextResponse } from 'next/server';
import { db } from '@/lib/postgres';
import { users, loginDetails } from '@/lib/schemas/users.sql';
import { eq } from 'drizzle-orm';
import { createSessionToken, setSessionCookie } from '@/lib/session';
import { verifyMessage } from 'viem';
import { tryAutoMigrate, assignTierFromPrivy } from '@/lib/autoMigrate';

export async function POST(req: Request) {
  try {
    const { walletAddress, signature, timestamp } = await req.json();

    if (!walletAddress || !/^0x[a-fA-F0-9]{40}$/i.test(walletAddress)) {
      return NextResponse.json(
        { error: 'Invalid wallet address' },
        { status: 400 }
      );
    }

    if (!signature || !timestamp) {
      return NextResponse.json(
        { error: 'Signature and timestamp are required' },
        { status: 400 }
      );
    }

    // Verify timestamp is within 5 minutes
    const signedAt = parseInt(timestamp, 10);
    if (isNaN(signedAt) || Date.now() - signedAt > 5 * 60 * 1000) {
      return NextResponse.json(
        { error: 'Signature expired' },
        { status: 400 }
      );
    }

    // Verify wallet signature
    const message = `Sign in to Polymarket Analytics\nAddress: ${walletAddress}\nTimestamp: ${timestamp}`;
    const isValid = await verifyMessage({
      address: walletAddress as `0x${string}`,
      message,
      signature: signature as `0x${string}`
    });

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    const normalizedAddress = walletAddress.toLowerCase();

    // Find or create user by wallet address
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.walletAddress, normalizedAddress))
      .limit(1);

    if (!user) {
      [user] = await db
        .insert(users)
        .values({ walletAddress: normalizedAddress })
        .returning();
    }

    // Log login details
    try {
      await db.insert(loginDetails).values({
        userId: user.id,
        loginMethod: 'wallet'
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
      const result = await tryAutoMigrate(user.id, { walletAddress: normalizedAddress });
      autoMigrated = { migrated: result.migrated, count: result.count ?? 0 };
    } catch (err) {
      console.error('[Auth] Auto-migrate error (non-fatal):', err);
    }

    // Assign date-based tier from Privy signup (non-fatal)
    try {
      await assignTierFromPrivy(user.id, { walletAddress: normalizedAddress });
    } catch (err) {
      console.error('[Auth] Tier assignment error (non-fatal):', err);
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        walletAddress: user.walletAddress
      },
      autoMigrated
    });
  } catch (error) {
    console.error('[Auth] Error in wallet login:', error);
    return NextResponse.json(
      { error: 'Failed to authenticate wallet' },
      { status: 500 }
    );
  }
}
