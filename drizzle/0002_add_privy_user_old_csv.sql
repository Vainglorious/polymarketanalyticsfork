DROP TABLE IF EXISTS "privy_user_old_csv";
--> statement-breakpoint
CREATE TABLE "privy_user_old_csv" (
  "id" text PRIMARY KEY NOT NULL,
  "wallet_address" text,
  "email" text,
  "migrated" text DEFAULT 'false'
);
--> statement-breakpoint
CREATE INDEX "privy_old_wallet_idx" ON "privy_user_old_csv" USING btree ("wallet_address");
--> statement-breakpoint
CREATE INDEX "privy_old_email_idx" ON "privy_user_old_csv" USING btree ("email");
