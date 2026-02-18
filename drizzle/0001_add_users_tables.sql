-- Drop old tables if they exist (from previous incomplete attempts)
DROP TABLE IF EXISTS "email_otps" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;
--> statement-breakpoint
CREATE TABLE "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" text,
  "wallet_address" text,
  "created_at" timestamp DEFAULT now(),
  "updated_at" timestamp DEFAULT now(),
  CONSTRAINT "email_or_wallet_required" CHECK ("email" IS NOT NULL OR "wallet_address" IS NOT NULL)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "unique_user_email" ON "users" USING btree ("email");
--> statement-breakpoint
CREATE UNIQUE INDEX "unique_user_wallet" ON "users" USING btree ("wallet_address");
--> statement-breakpoint
CREATE TABLE "email_otps" (
  "id" serial PRIMARY KEY NOT NULL,
  "email" text NOT NULL,
  "code" text NOT NULL,
  "expires_at" timestamp NOT NULL,
  "attempts" integer DEFAULT 0,
  "created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX "unique_otp_email" ON "email_otps" USING btree ("email");
