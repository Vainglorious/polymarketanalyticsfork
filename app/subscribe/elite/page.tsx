'use client';

import { useState, useEffect } from 'react';
import {
  useSendTransaction,
  useWaitForTransactionReceipt,
  useAccount
} from 'wagmi';
import { parseEther } from 'viem';
import { useWallet } from '@/lib/useWallet';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button/Button';
import {
  Loader2,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Wallet
} from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

const RECEIVING_ADDRESS = process.env
  .NEXT_PUBLIC_ELITE_ETH_RECEIVING_ADDRESS as `0x${string}`;
const ETH_AMOUNT = process.env.NEXT_PUBLIC_ELITE_ETH_AMOUNT || '1';

export default function ElitePaymentPage() {
  const { authenticated, ready } = useWallet();
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    sendTransaction,
    data: txHash,
    isPending,
    error: txError
  } = useSendTransaction();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash: txHash });

  const handlePayment = () => {
    setError(null);
    sendTransaction({
      to: RECEIVING_ADDRESS,
      value: parseEther(ETH_AMOUNT)
    });
  };

  // After tx confirms on-chain, verify with backend
  useEffect(() => {
    if (isConfirmed && txHash && !verified && !verifying) {
      (async () => {
        setVerifying(true);
        setError(null);
        try {
          const res = await fetch('/api/eth/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              txHash,
              walletAddress: address
            })
          });
          const data = await res.json();
          if (data.success) {
            setVerified(true);
            queryClient.invalidateQueries({ queryKey: ['subscription'] });
          } else {
            setError(data.error || 'Verification failed');
          }
        } catch {
          setError('Failed to verify transaction');
        } finally {
          setVerifying(false);
        }
      })();
    }
  }, [isConfirmed, txHash, verified, verifying, address, queryClient]);

  if (!ready) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!authenticated) {
    redirect('/pricing');
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <Link
          href="/pricing"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to pricing
        </Link>

        <div className="rounded-2xl border border-gray-200 bg-white p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
              <Wallet className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Elite — Lifetime Access
              </h1>
              <p className="text-sm text-gray-500">
                One-time payment of {ETH_AMOUNT} ETH via MetaMask
              </p>
            </div>
          </div>

          {/* Success state */}
          {verified && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
              <h2 className="text-lg font-semibold text-emerald-900">
                Payment Verified!
              </h2>
              <p className="text-sm text-emerald-700 mt-1">
                You now have lifetime Elite access.
              </p>
              <Link href="/profile">
                <Button className="mt-4 rounded-xl bg-emerald-600 hover:bg-emerald-700">
                  Go to Profile
                </Button>
              </Link>
            </div>
          )}

          {/* Payment flow */}
          {!verified && (
            <div className="space-y-6">
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-semibold text-gray-900">
                    {ETH_AMOUNT} ETH
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Sending to</span>
                  <span className="font-mono text-xs text-gray-600">
                    {RECEIVING_ADDRESS
                      ? `${RECEIVING_ADDRESS.slice(0, 6)}...${RECEIVING_ADDRESS.slice(-4)}`
                      : 'Not configured'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Network</span>
                  <span className="text-gray-900">Ethereum Mainnet</span>
                </div>
              </div>

              {/* Status messages */}
              {isPending && (
                <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 rounded-lg p-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirm the transaction in your wallet...
                </div>
              )}

              {txHash && isConfirming && (
                <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 rounded-lg p-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Waiting for on-chain confirmation...
                </div>
              )}

              {verifying && (
                <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 rounded-lg p-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying transaction with server...
                </div>
              )}

              {(error || txError) && (
                <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{error || txError?.message || 'Transaction failed'}</span>
                </div>
              )}

              <Button
                onClick={handlePayment}
                disabled={isPending || isConfirming || verifying}
                className="w-full rounded-xl bg-off-black hover:bg-off-black/90 py-5 text-sm font-semibold"
              >
                {isPending || isConfirming || verifying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  `Pay ${ETH_AMOUNT} ETH with MetaMask`
                )}
              </Button>

              <p className="text-xs text-center text-gray-400">
                Transaction requires at least 6 block confirmations for
                verification.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
