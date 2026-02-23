'use client';

import { PrivyProvider } from '@privy-io/react-auth';
import { MigrationModal } from './MigrationModal';

/**
 * Wrapper component that provides Privy context just for the migration flow.
 * This keeps Privy isolated to only the migration feature.
 */
export function MigrationProvider() {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

  // Don't render if Privy app ID is not configured
  if (!appId) {
    console.warn('NEXT_PUBLIC_PRIVY_APP_ID not configured - migration disabled');
    return null;
  }

  return (
    <PrivyProvider
      appId={appId}
      config={{
        appearance: {
          theme: 'light',
          logo: '/polymarketanalytics.svg',
          landingHeader: 'Sign in to migrate your data',
          loginMessage: 'Sign in with your old account to migrate your favorites and saved views to your new wallet.',
          walletList: ['metamask', 'coinbase_wallet', 'rainbow', 'wallet_connect']
        },
        loginMethods: ['email', 'wallet', 'google'],
        embeddedWallets: {
          createOnLogin: 'off'
        }
      }}
    >
      <MigrationModal />
    </PrivyProvider>
  );
}
