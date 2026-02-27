'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@/lib/useWallet';
import type { SubscriptionInfo } from '@/lib/subscription';

export function useSubscription() {
  const { authenticated, user } = useWallet();
  const queryClient = useQueryClient();

  const subscriptionQuery = useQuery<SubscriptionInfo>({
    queryKey: ['subscription', user?.id],
    queryFn: async () => {
      const res = await fetch('/api/subscription');
      if (!res.ok) throw new Error('Failed to fetch subscription');
      return res.json();
    },
    enabled: authenticated,
    staleTime: 1000 * 60, // 1 minute
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    refetchOnReconnect: false
  });

  const cancelMutation = useMutation({
    mutationFn: async (action: 'cancel' | 'reactivate') => {
      const res = await fetch('/api/stripe/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      if (!res.ok) throw new Error('Failed to update subscription');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription'] });
    }
  });

  return {
    subscription: subscriptionQuery.data,
    isLoading: subscriptionQuery.isLoading,
    tier: subscriptionQuery.data?.tier || 'free',
    cancelSubscription: () => cancelMutation.mutate('cancel'),
    reactivateSubscription: () => cancelMutation.mutate('reactivate'),
    isCanceling: cancelMutation.isPending,
    refetch: subscriptionQuery.refetch
  };
}
