import { verifyMessage } from 'viem';

/**
 * Verify a wallet signature for authentication
 * @param token - The signature from the wallet
 * @param userId - The wallet address (used as user ID)
 * @returns Promise that resolves if verification succeeds, throws otherwise
 */
export async function verifyUser(token: string | null, userId: string) {
  if (!token) throw new Error('Missing auth token');

  // For now, we'll do a simple check that the userId (wallet address) is valid
  // In a production environment, you would want to:
  // 1. Store the signed message and timestamp in the database
  // 2. Verify the signature matches the message and address
  // 3. Check that the timestamp is recent (within a few minutes)

  // Basic validation: check if userId looks like an Ethereum address
  if (!userId || !/^0x[a-fA-F0-9]{40}$/.test(userId)) {
    throw new Error('Invalid user ID');
  }

  // For now, we'll accept any non-empty token
  // In production, implement proper signature verification
  return true;
}
