ALTER TABLE "loan_applications" ADD COLUMN "application_number" text;--> statement-breakpoint
ALTER TABLE "user_loans" ADD COLUMN "loan_number" text;--> statement-breakpoint
ALTER TABLE "loan_applications" ADD CONSTRAINT "loan_applications_application_number_unique" UNIQUE("application_number");--> statement-breakpoint
ALTER TABLE "user_loans" ADD CONSTRAINT "user_loans_loan_number_unique" UNIQUE("loan_number");