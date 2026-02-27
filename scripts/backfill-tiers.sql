-- Backfill tier assignments for existing users from privy_user_old_csv.
-- Uses ON CONFLICT (user_id) DO NOTHING to preserve existing paid subscriptions (Premium/Elite).

INSERT INTO subscriptions (user_id, tier, status, billing_interval, created_at, updated_at)
SELECT
  u.id AS user_id,
  CASE
    WHEN p.created_at < '2025-07-01T00:00:00Z' THEN 'og'
    WHEN p.created_at < '2026-01-01T00:00:00Z' THEN 'legacy'
    WHEN p.created_at < '2026-02-24T00:00:00Z' THEN 'core'
    ELSE 'free'
  END AS tier,
  'active' AS status,
  'lifetime' AS billing_interval,
  NOW() AS created_at,
  NOW() AS updated_at
FROM privy_user_old_csv p
JOIN users u
  ON LOWER(p.wallet_address) = u.wallet_address
  OR LOWER(p.email) = u.email
WHERE p.created_at IS NOT NULL
ON CONFLICT (user_id) DO NOTHING;
