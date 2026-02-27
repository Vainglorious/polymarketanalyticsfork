'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import Link from 'next/link';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const queryClient = useQueryClient();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  );

  useEffect(() => {
    if (!sessionId) {
      setStatus('error');
      return;
    }

    (async () => {
      try {
        const res = await fetch(
          `/api/stripe/checkout-status?session_id=${sessionId}`
        );
        const data = await res.json();

        if (data.status === 'complete') {
          setStatus('success');
          queryClient.invalidateQueries({ queryKey: ['subscription'] });
          queryClient.invalidateQueries({ queryKey: ['favorites'] });
        } else {
          setStatus('error');
        }
      } catch {
        setStatus('error');
      }
    })();
  }, [sessionId, queryClient]);

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-24 text-center">
        {status === 'loading' && (
          <div>
            <Loader2 className="h-12 w-12 animate-spin text-gray-400 mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-gray-900">
              Confirming your subscription...
            </h1>
            <p className="text-gray-500 mt-2">
              Please wait while we verify your payment.
            </p>
          </div>
        )}

        {status === 'success' && (
          <div>
            <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome to Premium!
            </h1>
            <p className="text-gray-500 mt-2 mb-8">
              Your subscription is now active. Enjoy unlimited favorites and all
              premium features.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/profile">
                <Button className="rounded-xl bg-off-black hover:bg-off-black/90 px-8">
                  Go to Profile
                </Button>
              </Link>
              <Link href="/markets">
                <Button variant="outline" className="rounded-xl px-8">
                  Browse Markets
                </Button>
              </Link>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div>
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-gray-900">
              Something went wrong
            </h1>
            <p className="text-gray-500 mt-2 mb-8">
              We couldn&apos;t verify your payment. If you were charged, please
              contact support.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/pricing">
                <Button className="rounded-xl bg-off-black hover:bg-off-black/90 px-8">
                  Try Again
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function SubscriptionSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
