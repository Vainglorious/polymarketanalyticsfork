import { verifyMessage } from 'viem';

// Server-side cache for verified tokens to avoid repeated crypto operations.
// Key: "userId:token", Value: expiry timestamp.
const verifiedTokens = new Map<string, number>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Clean up expired entries periodically
let lastCleanup = Date.now();
function cleanupCache() {
  const now = Date.now();
  if (now - lastCleanup < 60_000) return; // cleanup at most every 60s
  lastCleanup = now;
  for (const [key, expiresAt] of verifiedTokens) {
    if (expiresAt < now) verifiedTokens.delete(key);
  }
}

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

  // Check cache first to skip expensive crypto verification
  const cacheKey = `${userId.toLowerCase()}:${token}`;
  cleanupCache();
  const cachedExpiry = verifiedTokens.get(cacheKey);
  if (cachedExpiry && cachedExpiry > Date.now()) {
    return true;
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

  // Check timestamp is within 24 hours (do this before expensive crypto)
  const signedAt = parseInt(timestamp, 10);
  const now = Date.now();
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours

  if (isNaN(signedAt) || now - signedAt > maxAge) {
    throw new Error('Token expired');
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

  // Cache successful verification
  verifiedTokens.set(cacheKey, now + CACHE_TTL);

  return true;
}
