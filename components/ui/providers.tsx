'use client';

import { PrivyProvider } from '@privy-io/react-auth';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { CopyTradeProvider } from '@/lib/ads/use-copy-trade';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false
    }
  }
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <PrivyProvider
        appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID!}
        config={{
          appearance: {
            theme: 'light',
            logo: '',
            landingHeader: 'Welcome to Polymarket Analytics',
            walletList: [
              'metamask',
              'coinbase_wallet',
              'phantom',
              'wallet_connect'
            ]
          },
          loginMethods: ['email', 'wallet']
        }}
      >
        <CopyTradeProvider>
          {children}
        </CopyTradeProvider>

        {process.env.NODE_ENV === 'development' && (
          <ReactQueryDevtools initialIsOpen={false} />
        )}
      </PrivyProvider>
    </QueryClientProvider>
  );
}
