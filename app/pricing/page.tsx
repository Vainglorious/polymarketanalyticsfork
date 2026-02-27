'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  useAccount,
  useSwitchChain,
  useWriteContract,
  useWaitForTransactionReceipt,
  useReadContract
} from 'wagmi';
import { parseEther } from 'viem';
import { mainnet } from 'wagmi/chains';
import { useWallet } from '@/lib/useWallet';
import { useWalletModal } from '@/context/WalletModalContext';
import { useSubscription } from '@/hooks/useSubscription';
import { useQueryClient } from '@tanstack/react-query';
import { PricingCard } from '@/components/subscription/PricingCard';
import {
  SEADROP_ADDRESS,
  NFT_CONTRACT_ADDRESS,
  FEE_RECIPIENT_ADDRESS,
  MINT_PRICE_ETH,
  ELITE_TELEGRAM_LINK,
  SEADROP_ABI,
  NFT_ABI
} from '@/lib/contracts/seadrop';
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink
} from 'lucide-react';

const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as const;

/** Returns true if the error is a user-initiated wallet rejection. */
function isUserRejection(err: Error | null | undefined): boolean {
  if (!err) return false;
  const msg = err.message?.toLowerCase() ?? '';
  return (
    msg.includes('user rejected') ||
    msg.includes('user denied') ||
    msg.includes('rejected the request') ||
    (err as any)?.code === 4001
  );
}

export default function PricingPage() {
  const router = useRouter();
  const { authenticated, login } = useWallet();
  const { address, chainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { openModal } = useWalletModal();
  const { tier, isLoading } = useSubscription();
  const queryClient = useQueryClient();
  const [interval, setInterval] = useState<'month' | 'year'>('month');
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Read mint stats from NFT contract
  const { data: mintStats } = useReadContract({
    address: NFT_CONTRACT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'getMintStats',
    args: [ZERO_ADDRESS],
    chainId: mainnet.id
  });

  const currentTotalSupply = mintStats?.[1];
  const maxSupply = mintStats?.[2];
  const remaining =
    maxSupply !== undefined && currentTotalSupply !== undefined
      ? maxSupply - currentTotalSupply
      : undefined;
  const isSoldOut = remaining !== undefined && remaining <= 0n;

  // Mint via SeaDrop
  const {
    writeContract,
    data: txHash,
    isPending: isMintPending,
    error: txError,
    reset: resetTx
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash: txHash, confirmations: 6 });

  const handlePremiumCta = () => {
    if (!authenticated) {
      login();
      return;
    }
    router.push(`/subscribe/premium?interval=${interval}`);
  };

  const handleEliteCta = async () => {
    setError(null);

    if (!authenticated) {
      login();
      return;
    }

    if (!address) {
      openModal();
      return;
    }

    try {
      // Switch to mainnet if not already on it
      if (chainId !== mainnet.id) {
        await switchChainAsync({ chainId: mainnet.id });
      }

      writeContract({
        address: SEADROP_ADDRESS,
        abi: SEADROP_ABI,
        functionName: 'mintPublic',
        args: [NFT_CONTRACT_ADDRESS, FEE_RECIPIENT_ADDRESS, ZERO_ADDRESS, 1n],
        value: parseEther(MINT_PRICE_ETH),
        chainId: mainnet.id
      });
    } catch (err: any) {
      // User rejected chain switch or it failed
      if (err?.code !== 4001) {
        setError(err?.message || 'Failed to switch to Ethereum mainnet');
      }
    }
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
            body: JSON.stringify({ txHash, walletAddress: address })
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

  // Build Elite subtitle
  const eliteSubtitle =
    remaining !== undefined && maxSupply !== undefined
      ? isSoldOut
        ? 'Sold Out'
        : `${remaining.toString()} / ${maxSupply.toString()} currently available`
      : undefined;

  // Build Elite CTA label and pending state
  const eliteBusy = isMintPending || isConfirming || verifying;
  const eliteCtaLabel = isMintPending
    ? 'Confirm in wallet...'
    : isConfirming
      ? 'Waiting for confirmation...'
      : verifying
        ? 'Verifying...'
        : verified
          ? 'Elite activated!'
          : 'Purchase';

  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      {/* Header */}
      <div className="bg-off-black">
        <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h1 className="text-4xl font-bold text-white font-display">
            Choose Your Plan
          </h1>
          <p className="text-white/70 text-lg mt-3 max-w-2xl mx-auto">
            Unlock unlimited favorites and premium analytics features to
            supercharge your Polymarket insights.
          </p>
        </section>
      </div>

      <div className="bg-gray-50 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Billing toggle */}
          <div className="flex items-center justify-center mb-12">
            <div className="inline-flex rounded-full bg-gray-100 p-1">
              <button
                onClick={() => setInterval('month')}
                className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${
                  interval === 'month'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setInterval('year')}
                className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${
                  interval === 'year'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Yearly
                <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Save 37%
                </span>
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <PricingCard
                tier="free"
                title="Free"
                price="$0"
                priceSubtext="/forever"
                features={[
                  '7 favorite markets',
                  '7 favorite traders',
                  '7 favorite tags',
                  '7 favorite creators',
                  'Full market analytics',
                  'Trader leaderboards'
                ]}
                currentTier={tier}
                ctaLabel="Get Started"
                onCta={() => {
                  if (!authenticated) login();
                }}
              />

              <PricingCard
                tier="premium"
                title="Premium"
                price={interval === 'month' ? '$20' : '$150'}
                priceSubtext={interval === 'month' ? '/month' : '/year'}
                features={[
                  '1000+ favorites',
                  '1000+ saved views',
                  'Priority data refresh',
                  'Advanced portfolio tracking',
                  'All Free features included',
                  'Early access to new features',
                ]}
                currentTier={tier}
                highlighted
                ctaLabel="Subscribe"
                onCta={handlePremiumCta}
              />

              <PricingCard
                tier="elite"
                title="Elite"
                price={`${MINT_PRICE_ETH} ETH`}
                priceSubtext="/lifetime"
                subtitle={eliteSubtitle}
                features={[
                  'Everything in Premium',
                  'Lifetime access',
                  'One-time purchase',
                  'Private Telegram group',
                  'Early access to new features',
                  'Priority support'
                ]}
                currentTier={tier}
                ctaLabel={eliteCtaLabel}
                onCta={handleEliteCta}
                disabled={isSoldOut || verified}
                isPending={eliteBusy}
              />
            </div>
          )}

          {/* Mint status messages below the cards */}
          {(error || (txError && !isUserRejection(txError))) && (
            <div className="max-w-md mx-auto mt-6 flex items-start gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <span>
                  {error || 'Transaction failed. Please try again.'}
                </span>
                <button
                  onClick={() => {
                    setError(null);
                    resetTx();
                  }}
                  className="ml-2 underline hover:no-underline"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Success popup with Telegram link */}
      {verified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
            <CheckCircle2 className="h-14 w-14 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900">
              Welcome to Elite!
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Your NFT has been minted and Elite access is now active.
            </p>

            {ELITE_TELEGRAM_LINK && (
              <a
                href={ELITE_TELEGRAM_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#229ED9] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1e8ec4] transition-colors"
              >
                Join Private Telegram
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            <button
              onClick={() => setVerified(false)}
              className="mt-4 block w-full text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
