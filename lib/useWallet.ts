'use client';

// Re-export useAuth as useWallet for backwards compatibility.
// All 15+ files that import `useWallet` continue to work unchanged.
export { useAuth as useWallet } from './useAuth';
