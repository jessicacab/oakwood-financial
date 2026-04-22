CREATE TYPE "public"."check_audit_event" AS ENUM('REQUEST_CREATED', 'REQUEST_UPDATED', 'STATUS_CHANGED', 'NOTE_ADDED', 'DOCUMENT_UPLOADED', 'DOCUMENT_VERIFIED', 'DOCUMENT_REJECTED', 'DOCUMENT_REQUESTED', 'LIMIT_EXCEEDED', 'LIMIT_UPDATED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED', 'NOTIFICATION_SENT');--> statement-breakpoint
CREATE TYPE "public"."check_discounting_status" AS ENUM('PENDING', 'IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'FOLLOW_UP_LATER', 'LIMIT_EXCEEDED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."check_document_status" AS ENUM('UPLOADED', 'VERIFIED', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."check_document_type" AS ENUM('CHECK_SCAN', 'ID_DOCUMENT', 'BUSINESS_LICENSE', 'BANK_STATEMENT', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."check_note_visibility" AS ENUM('INTERNAL', 'CUSTOMER');--> statement-breakpoint
CREATE TYPE "public"."check_notification_channel" AS ENUM('IN_APP', 'EMAIL', 'SMS');--> statement-breakpoint
CREATE TYPE "public"."check_type" AS ENUM('PERSONAL', 'BUSINESS');--> statement-breakpoint
CREATE TABLE "check_discounting_audit_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text,
	"actor_id" text,
	"event" "check_audit_event" NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "check_discounting_documents" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"user_id" text NOT NULL,
	"document_type" "check_document_type" DEFAULT 'OTHER' NOT NULL,
	"status" "check_document_status" DEFAULT 'UPLOADED' NOT NULL,
	"storage_key" text NOT NULL,
	"file_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"rejection_reason" text,
	"verified_by" text,
	"uploaded_at" timestamp DEFAULT now() NOT NULL,
	"verified_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "check_discounting_limits" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"max_limit" numeric(15, 2) DEFAULT '0' NOT NULL,
	"currency" text DEFAULT 'ILS' NOT NULL,
	"is_blocked" boolean DEFAULT false NOT NULL,
	"blocked_reason" text,
	"updated_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "check_discounting_limits_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "check_discounting_notes" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"author_id" text NOT NULL,
	"content" text NOT NULL,
	"visibility" "check_note_visibility" DEFAULT 'INTERNAL' NOT NULL,
	"is_task" boolean DEFAULT false NOT NULL,
	"task_due_date" text,
	"task_done" boolean DEFAULT false NOT NULL,
	"task_done_at" timestamp,
	"task_done_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "check_discounting_notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"request_id" text,
	"user_id" text NOT NULL,
	"channel" "check_notification_channel" DEFAULT 'IN_APP' NOT NULL,
	"subject" text NOT NULL,
	"body" text NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"read_at" timestamp,
	"sent_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "check_discounting_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"request_number" text NOT NULL,
	"user_id" text NOT NULL,
	"status" "check_discounting_status" DEFAULT 'PENDING' NOT NULL,
	"check_amount" numeric(15, 2) NOT NULL,
	"currency" text DEFAULT 'ILS' NOT NULL,
	"check_date" text NOT NULL,
	"check_number" text NOT NULL,
	"check_type" "check_type" NOT NULL,
	"issuer_name" text NOT NULL,
	"bank_name" text NOT NULL,
	"additional_notes" text,
	"limit_at_submission" numeric(15, 2),
	"used_at_submission" numeric(15, 2),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"resolved_at" timestamp,
	CONSTRAINT "check_discounting_requests_request_number_unique" UNIQUE("request_number")
);
--> statement-breakpoint
ALTER TABLE "check_discounting_audit_logs" ADD CONSTRAINT "check_discounting_audit_logs_request_id_check_discounting_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."check_discounting_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_audit_logs" ADD CONSTRAINT "check_discounting_audit_logs_actor_id_user_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_documents" ADD CONSTRAINT "check_discounting_documents_request_id_check_discounting_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."check_discounting_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_documents" ADD CONSTRAINT "check_discounting_documents_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_documents" ADD CONSTRAINT "check_discounting_documents_verified_by_user_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_limits" ADD CONSTRAINT "check_discounting_limits_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_limits" ADD CONSTRAINT "check_discounting_limits_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_notes" ADD CONSTRAINT "check_discounting_notes_request_id_check_discounting_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."check_discounting_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_notes" ADD CONSTRAINT "check_discounting_notes_author_id_user_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_notes" ADD CONSTRAINT "check_discounting_notes_task_done_by_user_id_fk" FOREIGN KEY ("task_done_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_notifications" ADD CONSTRAINT "check_discounting_notifications_request_id_check_discounting_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."check_discounting_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_notifications" ADD CONSTRAINT "check_discounting_notifications_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "check_discounting_requests" ADD CONSTRAINT "check_discounting_requests_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;