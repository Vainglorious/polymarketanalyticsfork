import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookie } from '@/lib/session';
import { stripe } from '@/lib/stripe-server';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sessionId = request.nextUrl.searchParams.get('session_id');
    if (!sessionId) {
      return NextResponse.json(
        { error: 'Missing session_id' },
        { status: 400 }
      );
    }

    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);

    return NextResponse.json({
      status: checkoutSession.status,
      customerEmail: checkoutSession.customer_details?.email
    });
  } catch (error) {
    console.error('[Stripe] Error checking checkout status:', error);
    return NextResponse.json(
      { error: 'Failed to check checkout status' },
      { status: 500 }
    );
  }
}
