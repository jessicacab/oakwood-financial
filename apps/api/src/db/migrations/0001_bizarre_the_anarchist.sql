CREATE TYPE "public"."loan_status" AS ENUM('PENDING_DISBURSE', 'DISBURSED', 'ACTIVE', 'DELINQUENT', 'CLOSED', 'DEFAULTED');--> statement-breakpoint
CREATE TYPE "public"."document_status" AS ENUM('UPLOADED', 'VERIFIED', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."document_type" AS ENUM('ID', 'PROOF_OF_ADDRESS', 'BANK_STATEMENT', 'CONTRACT', 'OTHER');--> statement-breakpoint
CREATE TABLE "user_loans" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"application_id" text NOT NULL,
	"product_id" text NOT NULL,
	"principal_amount" numeric(15, 2) NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"term_months" integer NOT NULL,
	"interest_rate" numeric(6, 4) NOT NULL,
	"apr" numeric(6, 4),
	"origination_fee" numeric(6, 4) NOT NULL,
	"status" "loan_status" DEFAULT 'PENDING_DISBURSE' NOT NULL,
	"start_date" timestamp,
	"disbursed_at" timestamp,
	"closed_at" timestamp,
	"outstanding_principal" numeric(15, 2) NOT NULL,
	"outstanding_interest" numeric(15, 2) DEFAULT '0' NOT NULL,
	"outstanding_fees" numeric(15, 2) DEFAULT '0' NOT NULL,
	"next_due_date" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_loans_application_id_unique" UNIQUE("application_id")
);
--> statement-breakpoint
CREATE TABLE "loan_documents" (
	"id" text PRIMARY KEY NOT NULL,
	"loan_id" text,
	"application_id" text,
	"type" "document_type" NOT NULL,
	"storage_provider" text NOT NULL,
	"storage_key" text NOT NULL,
	"file_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"checksum" text,
	"status" "document_status" DEFAULT 'UPLOADED' NOT NULL,
	"metadata" jsonb,
	"uploaded_by" text NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_loans" ADD CONSTRAINT "user_loans_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_loans" ADD CONSTRAINT "user_loans_application_id_loan_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."loan_applications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_loans" ADD CONSTRAINT "user_loans_product_id_loan_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."loan_products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loan_documents" ADD CONSTRAINT "loan_documents_loan_id_user_loans_id_fk" FOREIGN KEY ("loan_id") REFERENCES "public"."user_loans"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loan_documents" ADD CONSTRAINT "loan_documents_application_id_loan_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."loan_applications"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loan_documents" ADD CONSTRAINT "loan_documents_uploaded_by_user_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;