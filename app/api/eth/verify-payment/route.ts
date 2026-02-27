import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromCookie } from '@/lib/session';
import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';
import { db } from '@/lib/postgres';
import { users } from '@/lib/schemas/users.sql';
import { subscriptions } from '@/lib/schemas/subscriptions.sql';
import { payments } from '@/lib/schemas/payments.sql';
import { eq } from 'drizzle-orm';
import { stripe } from '@/lib/stripe-server';

const SEADROP_ADDRESS = (
  process.env.NEXT_PUBLIC_SEADROP_ADDRESS || ''
).toLowerCase();
const NFT_CONTRACT_ADDRESS = (
  process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS || ''
).toLowerCase();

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

    // Validate tx.to is the SeaDrop contract
    if (tx.to?.toLowerCase() !== SEADROP_ADDRESS) {
      return NextResponse.json(
        { success: false, error: 'Transaction not sent to SeaDrop contract' },
        { status: 400 }
      );
    }

    // Validate sender matches claimed wallet
    if (tx.from.toLowerCase() !== walletAddress.toLowerCase()) {
      return NextResponse.json(
        { success: false, error: 'Sender address mismatch' },
        { status: 400 }
      );
    }

    // Verify receipt logs contain a log from the NFT contract (confirms correct collection mint)
    const hasNftLog = receipt.logs.some(
      (log) => log.address.toLowerCase() === NFT_CONTRACT_ADDRESS
    );
    if (!hasNftLog) {
      return NextResponse.json(
        { success: false, error: 'Transaction did not mint from the correct NFT collection' },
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

    // Store wallet address on user profile if not already set
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (user && !user.walletAddress) {
      await db
        .update(users)
        .set({
          walletAddress: walletAddress.toLowerCase(),
          updatedAt: now
        })
        .where(eq(users.id, userId));
    }

    // Record payment
    await db.insert(payments).values({
      userId,
      method: 'eth',
      status: 'succeeded',
      amount: '0.0001',
      currency: 'eth',
      ethTxHash: txHash,
      ethFromAddress: walletAddress,
      ethBlockNumber: String(receipt.blockNumber),
      metadata: { tier: 'elite', chain: 'mainnet', method: 'seadrop-mint' }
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
