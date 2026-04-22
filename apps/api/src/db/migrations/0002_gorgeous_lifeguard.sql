CREATE TABLE "loan_product_terms" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"term_months" integer NOT NULL,
	"interest_rate" numeric(6, 4) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "loan_applications" ADD COLUMN "term_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "loan_product_terms" ADD CONSTRAINT "loan_product_terms_product_id_loan_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."loan_products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loan_applications" ADD CONSTRAINT "loan_applications_term_id_loan_product_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."loan_product_terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loan_products" DROP COLUMN "min_term_months";--> statement-breakpoint
ALTER TABLE "loan_products" DROP COLUMN "max_term_months";--> statement-breakpoint
ALTER TABLE "loan_products" DROP COLUMN "base_interest_rate";--> statement-breakpoint
ALTER TABLE "loan_applications" DROP COLUMN "requested_term_months";