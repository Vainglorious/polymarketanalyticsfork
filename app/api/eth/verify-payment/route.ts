import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookie } from '@/lib/session';
import { createPublicClient, http, parseEther } from 'viem';
import { mainnet } from 'viem/chains';
import { db } from '@/lib/postgres';
import { subscriptions } from '@/lib/schemas/subscriptions.sql';
import { payments } from '@/lib/schemas/payments.sql';
import { eq } from 'drizzle-orm';
import { stripe } from '@/lib/stripe-server';

const RECEIVING_ADDRESS = (
  process.env.ELITE_ETH_RECEIVING_ADDRESS || ''
).toLowerCase();
const ETH_AMOUNT = process.env.NEXT_PUBLIC_ELITE_ETH_AMOUNT || '1';

const publicClient = createPublicClient({
  chain: mainnet,
  transport: http()
});

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.sub;
    const { txHash, walletAddress } = await request.json();

    if (!txHash || !walletAddress) {
      return NextResponse.json(
        { error: 'Missing txHash or walletAddress' },
        { status: 400 }
      );
    }

    // Check if this transaction has already been used
    const [existingPayment] = await db
      .select()
      .from(payments)
      .where(eq(payments.ethTxHash, txHash));

    if (existingPayment) {
      return NextResponse.json(
        { success: false, error: 'Transaction already used' },
        { status: 400 }
      );
    }

    // Fetch transaction and receipt from chain
    const [tx, receipt, currentBlock] = await Promise.all([
      publicClient.getTransaction({ hash: txHash as `0x${string}` }),
      publicClient.getTransactionReceipt({ hash: txHash as `0x${string}` }),
      publicClient.getBlockNumber()
    ]);

    // Validate transaction status
    if (receipt.status !== 'success') {
      return NextResponse.json(
        { success: false, error: 'Transaction failed on chain' },
        { status: 400 }
      );
    }

    // Validate recipient
    if (tx.to?.toLowerCase() !== RECEIVING_ADDRESS) {
      return NextResponse.json(
        { success: false, error: 'Transaction sent to wrong address' },
        { status: 400 }
      );
    }

    // Validate amount
    const requiredAmount = parseEther(ETH_AMOUNT);
    if (tx.value < requiredAmount) {
      return NextResponse.json(
        { success: false, error: 'Insufficient ETH amount' },
        { status: 400 }
      );
    }

    // Validate sender
    if (tx.from.toLowerCase() !== walletAddress.toLowerCase()) {
      return NextResponse.json(
        { success: false, error: 'Sender address mismatch' },
        { status: 400 }
      );
    }

    // Ensure enough confirmations (at least 6)
    if (currentBlock - receipt.blockNumber < 6n) {
      return NextResponse.json(
        { success: false, error: 'Waiting for confirmations (need at least 6)' },
        { status: 400 }
      );
    }

    // If user has active Stripe subscription, cancel it
    const [existingSub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));

    if (existingSub?.stripeSubscriptionId && existingSub.status === 'active') {
      try {
        await stripe.subscriptions.cancel(existingSub.stripeSubscriptionId);
      } catch (err) {
        console.error('[ETH] Error canceling Stripe subscription:', err);
      }
    }

    const now = new Date();

    // Upsert subscription to Elite
    await db
      .insert(subscriptions)
      .values({
        userId,
        tier: 'elite',
        status: 'active',
        billingInterval: 'lifetime',
        ethTxHash: txHash,
        ethWalletAddress: walletAddress,
        createdAt: now,
        updatedAt: now
      })
      .onConflictDoUpdate({
        target: subscriptions.userId,
        set: {
          tier: 'elite',
          status: 'active',
          billingInterval: 'lifetime',
          ethTxHash: txHash,
          ethWalletAddress: walletAddress,
          updatedAt: now
        }
      });

    // Record payment
    await db.insert(payments).values({
      userId,
      method: 'eth',
      status: 'succeeded',
      amount: ETH_AMOUNT,
      currency: 'eth',
      ethTxHash: txHash,
      ethFromAddress: walletAddress,
      ethBlockNumber: String(receipt.blockNumber),
      metadata: { tier: 'elite', chain: 'mainnet' }
    });

    return NextResponse.json({ success: true, tier: 'elite' });
  } catch (error) {
    console.error('[ETH] Error verifying payment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify transaction' },
      { status: 500 }
    );
  }
}
