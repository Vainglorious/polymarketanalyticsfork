CREATE TABLE "login_details" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id"),
  "login_method" text NOT NULL,
  "login_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "login_details_user_id_idx" ON "login_details" USING btree ("user_id");
