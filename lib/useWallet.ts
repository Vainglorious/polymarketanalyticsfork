'use client';

import { useAccount, useDisconnect, useSignMessage } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { useRef, useCallback } from 'react';

// Token cache stored outside component to persist across renders
// Format: { [address: string]: { token: string, expiresAt: number } }
const tokenCache: Record<string, { token: string; expiresAt: number }> = {};

/**
 * Custom hook that provides wallet connection functionality
 * This replaces the previous usePrivy hook with RainbowKit/wagmi equivalents
 */
export function useWallet() {
  const { address, isConnected, isConnecting } = useAccount();
  const { disconnect } = useDisconnect();
  const { openConnectModal } = useConnectModal();
  const { signMessageAsync } = useSignMessage();

  // Track if we're currently signing to prevent duplicate requests
  const isSigningRef = useRef(false);

  const login = () => {
    if (openConnectModal) {
      openConnectModal();
    }
  };

  const logout = () => {
    // Clear token cache for this address on logout
    if (address && tokenCache[address]) {
      delete tokenCache[address];
    }
    disconnect();
  };

  // For compatibility with code that checks for authentication
  const authenticated = isConnected;
  const ready = !isConnecting;

  // User object for compatibility (simplified)
  const user = address
    ? {
        id: address, // Use wallet address as user ID
        wallet: {
          address: address
        }
      }
    : null;

  // Get access token with caching and expiration (24 hours)
  const getAccessToken = useCallback(async () => {
    if (!address) return null;

    // Check if we have a valid cached token
    const cached = tokenCache[address];
    if (cached && cached.expiresAt > Date.now()) {
      return cached.token;
    }

    // Prevent duplicate signing requests
    if (isSigningRef.current) {
      // Wait for the current signing to complete
      return new Promise<string | null>((resolve) => {
        const checkInterval = setInterval(() => {
          if (!isSigningRef.current) {
            clearInterval(checkInterval);
            const newCached = tokenCache[address];
            resolve(newCached?.token || null);
          }
        }, 100);

        // Timeout after 30 seconds
        setTimeout(() => {
          clearInterval(checkInterval);
          resolve(null);
        }, 30000);
      });
    }

    try {
      isSigningRef.current = true;

      // Sign a message to prove ownership of the wallet
      const timestamp = Date.now();
      const message = `Sign in to Polymarket Analytics\nAddress: ${address}\nTimestamp: ${timestamp}`;
      const signature = await signMessageAsync({ message });

      // Create token with signature and timestamp for server verification
      const token = JSON.stringify({
        signature,
        timestamp: timestamp.toString()
      });

      // Cache the token with 24-hour expiration
      const expiresAt = timestamp + 24 * 60 * 60 * 1000; // 24 hours
      tokenCache[address] = {
        token,
        expiresAt
      };

      return token;
    } catch (error) {
      console.error('Failed to sign message:', error);
      return null;
    } finally {
      isSigningRef.current = false;
    }
  }, [address, signMessageAsync]);

  return {
    login,
    logout,
    authenticated,
    ready,
    user,
    getAccessToken
  };
}
