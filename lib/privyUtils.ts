import { PrivyClient } from '@privy-io/server-auth';

const privy = new PrivyClient(
  process.env.NEXT_PUBLIC_PRIVY_APP_ID!,
  process.env.PRIVY_APP_SECRET!
);

export async function verifyUser(token: string | null, userId: string) {
  if (!token) throw new Error('Missing auth token');
  const claims = await privy.verifyAuthToken(token);
  if (claims.userId !== userId) throw new Error('Unauthorized');
} 