CREATE TYPE "public"."installment_status" AS ENUM('UPCOMING', 'DUE', 'PARTIAL', 'PAID', 'LATE', 'WAIVED');--> statement-breakpoint
CREATE TABLE "loan_installments" (
	"id" text PRIMARY KEY NOT NULL,
	"loan_id" text NOT NULL,
	"installment_number" integer NOT NULL,
	"due_date" timestamp NOT NULL,
	"principal_due" numeric(15, 2) NOT NULL,
	"interest_due" numeric(15, 2) NOT NULL,
	"fees_due" numeric(15, 2) DEFAULT '0' NOT NULL,
	"total_due" numeric(15, 2) NOT NULL,
	"principal_paid" numeric(15, 2) DEFAULT '0' NOT NULL,
	"interest_paid" numeric(15, 2) DEFAULT '0' NOT NULL,
	"fees_paid" numeric(15, 2) DEFAULT '0' NOT NULL,
	"total_paid" numeric(15, 2) DEFAULT '0' NOT NULL,
	"status" "installment_status" DEFAULT 'UPCOMING' NOT NULL,
	"paid_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "loan_installments" ADD CONSTRAINT "loan_installments_loan_id_user_loans_id_fk" FOREIGN KEY ("loan_id") REFERENCES "public"."user_loans"("id") ON DELETE cascade ON UPDATE no action;