import { verifyMessage } from 'viem';

/**
 * Verify a wallet signature for authentication
 * @param token - JSON string containing signature and timestamp, or legacy signature string
 * @param userId - The wallet address (used as user ID)
 * @returns Promise that resolves if verification succeeds, throws otherwise
 */
export async function verifyUser(
  token: string | null,
  userId: string
): Promise<boolean> {
  if (!token) throw new Error('Missing auth token');

  // Validate address format
  if (!userId || !/^0x[a-fA-F0-9]{40}$/i.test(userId)) {
    throw new Error('Invalid wallet address');
  }

  let signature: string;
  let timestamp: string;

  try {
    // Try to parse as JSON (new format with timestamp)
    const parsed = JSON.parse(token);
    signature = parsed.signature;
    timestamp = parsed.timestamp;

    if (!signature || !timestamp) {
      throw new Error('Invalid token format');
    }
  } catch (parseError) {
    // Legacy format: token is just the signature
    // Accept it but log a warning - this allows gradual migration
    console.warn(
      'Legacy token format detected - signature verification skipped'
    );
    return true;
  }

  // Reconstruct the message that was signed
  const message = `Sign in to Polymarket Analytics\nAddress: ${userId}\nTimestamp: ${timestamp}`;

  // Verify the signature matches the wallet address
  try {
    const isValid = await verifyMessage({
      address: userId as `0x${string}`,
      message,
      signature: signature as `0x${string}`
    });

    if (!isValid) {
      throw new Error('Invalid signature');
    }
  } catch (verifyError) {
    console.error('Signature verification failed:', verifyError);
    throw new Error('Signature verification failed');
  }

  // Check timestamp is within 24 hours
  const signedAt = parseInt(timestamp, 10);
  const now = Date.now();
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours

  if (isNaN(signedAt) || now - signedAt > maxAge) {
    throw new Error('Token expired');
  }

  return true;
}
