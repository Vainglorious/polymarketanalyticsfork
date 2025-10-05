'use client';

import { useAccount, useDisconnect, useSignMessage } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';

/**
 * Custom hook that provides wallet connection functionality
 * This replaces the previous usePrivy hook with RainbowKit/wagmi equivalents
 */
export function useWallet() {
  const { address, isConnected, isConnecting } = useAccount();
  const { disconnect } = useDisconnect();
  const { openConnectModal } = useConnectModal();
  const { signMessageAsync } = useSignMessage();

  const login = () => {
    if (openConnectModal) {
      openConnectModal();
    }
  };

  const logout = () => {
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

  // Get access token - for RainbowKit, we'll use message signing for authentication
  const getAccessToken = async () => {
    if (!address) return null;

    try {
      // Sign a message to prove ownership of the wallet
      const message = `Sign in to Polymarket Analytics\nAddress: ${address}\nTimestamp: ${Date.now()}`;
      const signature = await signMessageAsync({ message });

      // Return a token format similar to what Privy returned
      // You may need to adjust this based on your backend's expectations
      return signature;
    } catch (error) {
      console.error('Failed to sign message:', error);
      return null;
    }
  };

  return {
    login,
    logout,
    authenticated,
    ready,
    user,
    getAccessToken
  };
}
