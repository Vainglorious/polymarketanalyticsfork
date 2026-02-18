import { NextResponse } from 'next/server';
import { db } from '@/lib/postgres';
import { users } from '@/lib/schemas/users.sql';
import { eq } from 'drizzle-orm';
import { getSessionFromCookie } from '@/lib/session';

export async function GET() {
  try {
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, session.sub))
      .limit(1);

    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        walletAddress: user.walletAddress
      }
    });
  } catch (error) {
    console.error('[Auth] Error fetching session:', error);
    return NextResponse.json({ user: null });
  }
}
