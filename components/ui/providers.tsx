'use client';

import '@/lib/patchCustomElements';
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { polygon, mainnet } from 'wagmi/chains';
import { walletConnect, coinbaseWallet } from 'wagmi/connectors';
import { MigrationProvider } from '@/components/ui/Migration/MigrationProvider';
import { WalletModalProvider } from '@/context/WalletModalContext';
import { WalletModal } from '@/components/ui/WalletModal/WalletModal';
import { AuthProvider } from '@/lib/useAuth';

const projectId =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID';

// Lazy-init on first client render to avoid SSR errors (indexedDB, etc.).
// Cache on globalThis to survive HMR (WalletConnect custom-element re-registration).
function getConfig() {
  if (typeof window === 'undefined') {
    // Return a minimal config for SSR — WagmiProvider needs one, but it
    // won't actually run connector logic on the server.
    return createConfig({
      chains: [polygon, mainnet],
      connectors: [],
      transports: { [polygon.id]: http(), [mainnet.id]: http() },
      ssr: true
    });
  }

  const key = '__wagmiConfig';
  if ((globalThis as any)[key]) return (globalThis as any)[key];

  const c = createConfig({
    chains: [polygon, mainnet],
    connectors: [
      walletConnect({ projectId }),
      coinbaseWallet({ appName: 'Polymarket Analytics' })
    ],
    transports: { [polygon.id]: http(), [mainnet.id]: http() },
    ssr: true,
    // EIP-6963 auto-discovers MetaMask, Rabby, and other injected wallets
    // without pulling in their SDKs — avoids React Native / indexedDB issues.
    multiInjectedProviderDiscovery: true
  });

  (globalThis as any)[key] = c;
  return c;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false
          }
        }
      })
  );

  const [config] = useState(getConfig);

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <WalletModalProvider>
          <AuthProvider>
            {children}
            <WalletModal />
            <MigrationProvider />

            {process.env.NODE_ENV === 'development' && (
              <ReactQueryDevtools initialIsOpen={false} />
            )}
          </AuthProvider>
        </WalletModalProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
