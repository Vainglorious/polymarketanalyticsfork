'use client';

import { useAccount, useDisconnect, useSignMessage } from 'wagmi';
import { useWalletModal } from '@/context/WalletModalContext';
import {
  useRef,
  useCallback,
  useEffect,
  useState,
  createContext,
  useContext
} from 'react';

interface AuthUser {
  id: string;
  email?: string | null;
  wallet?: { address: string };
}

interface AuthContextValue {
  login: () => void;
  logout: () => Promise<void>;
  authenticated: boolean;
  ready: boolean;
  user: AuthUser | null;
  getAccessToken: () => Promise<string | null>;
  autoMigrated: boolean | null;
  needsPrivyMigration: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Provider that runs auth logic once. Wrap your app with this.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { address, isConnected, isConnecting } = useAccount();
  const { disconnect } = useDisconnect();
  const { openModal } = useWalletModal();
  const { signMessageAsync } = useSignMessage();

  // Email session state
  const [emailUser, setEmailUser] = useState<AuthUser | null>(null);
  const [emailChecked, setEmailChecked] = useState(false);

  // Track auto-migration result: true = auto-migrated, false = no match found, null = not checked yet
  const [autoMigrated, setAutoMigrated] = useState<boolean | null>(null);

  // Track if we've already registered the wallet session
  const walletRegisteredRef = useRef<string | null>(null);
  const isSigningRef = useRef(false);
  const signMessageRef = useRef(signMessageAsync);
  signMessageRef.current = signMessageAsync;

  // Check for existing email session on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!cancelled && data.user) {
          setEmailUser(data.user);
        }
      } catch {
        // No session
      } finally {
        if (!cancelled) setEmailChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // When wallet connects, register it with the server to get a cookie session
  useEffect(() => {
    if (
      !isConnected ||
      !address ||
      walletRegisteredRef.current === address ||
      isSigningRef.current
    ) {
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        isSigningRef.current = true;
        const timestamp = Date.now();
        const message = `Sign in to Polymarket Analytics\nAddress: ${address}\nTimestamp: ${timestamp}`;
        const signature = await signMessageRef.current({ message });

        if (cancelled) return;

        const res = await fetch('/api/auth/wallet-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            walletAddress: address,
            signature,
            timestamp: timestamp.toString()
          })
        });

        if (res.ok) {
          const data = await res.json();
          walletRegisteredRef.current = address;
          if (data.user) {
            setEmailUser(data.user);
          }
          // Track if auto-migration happened
          setAutoMigrated(data.autoMigrated?.migrated ?? false);
        }
      } catch (err) {
        console.error('Failed to register wallet session:', err);
      } finally {
        isSigningRef.current = false;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isConnected, address]);

  const login = useCallback(() => {
    openModal();
  }, [openModal]);

  const logout = useCallback(async () => {
    // Clear server session
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }

    setEmailUser(null);
    setAutoMigrated(null);
    walletRegisteredRef.current = null;

    // Disconnect wallet if connected
    if (isConnected) {
      disconnect();
    }
  }, [isConnected, disconnect]);

  // Determine the effective user
  // Priority: server session user (has UUID), then wallet address
  const serverUser = emailUser;
  const walletUser: AuthUser | null = address
    ? {
        id: address,
        wallet: { address }
      }
    : null;

  const user = serverUser || walletUser;
  const authenticated = !!serverUser || isConnected;
  const ready = emailChecked && !isConnecting;

  // Get access token — for cookie-based auth, the cookie is sent automatically.
  // This returns a placeholder for cookie-auth users or a wallet signature for legacy callers.
  const getAccessToken = useCallback(async () => {
    // If we have a server session (cookie), the cookie is sent automatically
    // Return a sentinel value so callers that check for non-null token still work
    if (serverUser) {
      return '__cookie_session__';
    }

    // Fall back to wallet signature for users who haven't registered yet
    if (!address) return null;

    try {
      isSigningRef.current = true;
      const timestamp = Date.now();
      const message = `Sign in to Polymarket Analytics\nAddress: ${address}\nTimestamp: ${timestamp}`;
      const signature = await signMessageRef.current({ message });

      return JSON.stringify({
        signature,
        timestamp: timestamp.toString()
      });
    } catch (error) {
      console.error('Failed to sign message:', error);
      return null;
    } finally {
      isSigningRef.current = false;
    }
  }, [address, serverUser]);

  // needsPrivyMigration: user is authenticated, auto-migration was checked but no match found
  const needsPrivyMigration = authenticated && autoMigrated === false;

  const value: AuthContextValue = {
    login,
    logout,
    authenticated,
    ready,
    user,
    getAccessToken,
    autoMigrated,
    needsPrivyMigration
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Unified auth hook that supports both wallet and email authentication.
 * Reads from the single AuthProvider instance — no duplicate effects.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
