'use client';

import { PrivyProvider } from '@privy-io/react-auth';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PrivyProvider
      appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID!}
      config={{
        appearance: {
          theme: 'light',
          logo: '',  
          landingHeader: 'Welcome to Polymarket Analytics',
          walletList: ['metamask', 'coinbase_wallet', 'phantom', 'wallet_connect'],
        },
        loginMethods: ['google', 'email', 'wallet'],
        
      }}
    >
      {children}
    </PrivyProvider>
  );
} 