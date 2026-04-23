# Oakwood Financial — Application Setup Guide and System Overview

This guide covers how to set up and run all four applications in the monorepo:

- **`api`** — Fastify REST API backend (port `3000`)
- **`moderator`** — Express reverse proxy / API gateway (port `3001`)
- **`back-office`** — Admin React/Vite SPA (port `4200`)
- **`loan_client`** — Customer React/Vite SPA (port `4201`)

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Install Dependencies](#install-dependencies)
3. [Environment Variables](#environment-variables)
   - [api](#api-environment)
   - [moderator](#moderator-environment)
4. [Database Setup](#database-setup)
   - [Option A: Docker Compose (Recommended)](#option-a-docker-compose-recommended--no-local-postgresql-required)
   - [Option B: Local PostgreSQL](#option-b-local-postgresql)
5. [Running the Applications](#running-the-applications)
   - [api](#running-api)
   - [moderator](#running-moderator)
   - [back-office](#running-back-office)
   - [loan_client](#running-loan_client)
6. [Running All Apps (Full Stack)](#running-all-apps-full-stack)
7. [Building for Production](#building-for-production)
8. [Docker Builds](#docker-builds)
9. [Additional Commands](#additional-commands)
10. [Architecture Overview](#architecture-overview)
11. [Database Schema](#database-schema)

---

## Prerequisites

Before you begin, make sure the following are installed on your machine:

- **Node.js 20 or higher** — [https://nodejs.org](https://nodejs.org)
- **npm** (comes with Node.js)
- **PostgreSQL** — either a local installation ([https://www.postgresql.org](https://www.postgresql.org)) **or** [Docker Desktop](https://www.docker.com/products/docker-desktop) to run the provided containerized database
- **Verify Node Version** Open Terminal and run
```bash
node -v
```

You do not need to install the Nx CLI globally. All Nx commands are run via `npx nx`.

---

## Install Dependencies

The monorepo uses a single root `package.json`. Running `npm install` from the root installs dependencies for all applications.

**Directory:** repo root (`d:\dev\projects\oakwood-financial`)

```bash
npm install
```

> All subsequent commands assume you are at the repo root unless stated otherwise.

---

## Environment Variables

### api Environment

Create the environment file for the API:

**Directory:** `apps/api/`

```bash
# Create the file
# Windows (PowerShell)
New-Item -Path apps/api/.env -ItemType File

# macOS / Linux
touch apps/api/.env
```

Then populate `apps/api/.env` with the following:

```env
# ─── Core ─────────────────────────────────────────────────────────────────────
NODE_ENV=development
HOST=localhost
PORT=3000

# ─── Database (REQUIRED) ──────────────────────────────────────────────────────
# Replace with your actual PostgreSQL connection string
DATABASE_URL=postgresql://user:password@localhost:5432/oakwood

# ─── Auth (REQUIRED) ──────────────────────────────────────────────────────────
# Must be at least 32 characters long — use a random string generator
BETTER_AUTH_SECRET=your-random-secret-at-least-32-characters-long
BETTER_AUTH_URL=http://localhost:3000

# ─── CORS Origins ─────────────────────────────────────────────────────────────
CLIENT_ORIGIN=http://localhost:4201
MODERATOR_ORIGIN=http://localhost:3001
BACK_OFFICE_ORIGIN=http://localhost:4200

# ─── AWS S3 (optional — required only for document uploads) ───────────────────
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
AWS_S3_BASE_URL=

# ─── Email (REQUIRED for OTP / password reset) ────────────────────────────────
# Providers: nodemailer | sendgrid | resend | smtp-dev
# In development, OTPs are also printed to the console.
EMAIL_PROVIDER=nodemailer
EMAIL_FROM=noreply@example.com
EMAIL_FROM_NAME=Oakwood Financial

# Nodemailer / SMTP
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=

# SendGrid (used when EMAIL_PROVIDER=sendgrid)
SENDGRID_API_KEY=

# Resend (used when EMAIL_PROVIDER=resend)
RESEND_API_KEY=

# smtp.dev (used when EMAIL_PROVIDER=smtp-dev)
SMTPDEV_HOST=send.smtp.dev
SMTPDEV_PORT=587
SMTPDEV_SECURE=false
SMTPDEV_USER=
SMTPDEV_PASS=

# ─── OAuth — Social Login (optional) ──────────────────────────────────────────
# Leave blank to disable. Both ID and SECRET must be set to activate a provider.
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

**Required variables:** `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and at least one email provider configuration.

---

### moderator Environment

Create the environment file for the moderator gateway:

**Directory:** `apps/moderator/`

```bash
# Windows (PowerShell)
New-Item -Path apps/moderator/.env -ItemType File

# macOS / Linux
touch apps/moderator/.env
```

Then populate `apps/moderator/.env`:

```env
NODE_ENV=development
HOST=localhost
PORT=3001

# URL of the running API
API_URL=http://localhost:3000

# The loan_client origin that is allowed to call the moderator
CLIENT_ORIGIN=http://localhost:4201
```

> `back-office` communicates directly with the API on port `3000` and does not go through the moderator.

---

## Database Setup

All database commands are run from the **repo root**.

### Option A: Docker Compose (Recommended — no local PostgreSQL required)

If you do not have PostgreSQL installed locally, use the provided Docker Compose file to spin up a containerized database.

**Prerequisite:** [Docker Desktop](https://www.docker.com/products/docker-desktop) must be installed and running.

The `docker-compose.postgre.yml` file is included in the repo root:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: oakwood-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: <db-admin-username>
      POSTGRES_PASSWORD: <db-admin-password>
      POSTGRES_DB: loan_db
    ports:
      - "5433:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data: {}
```

Replace `<db-admin-username>` and `<db-admin-password>` with your chosen credentials. Make sure they match the `DATABASE_URL` you set in step 2 below.

**1. Start the PostgreSQL container**

```bash
docker compose -f docker-compose.postgre.yml up -d
```

This creates and starts an `oakwood-postgres` container with:

| Setting  | Value                 |
|----------|-----------------------|
| Host     | `localhost`           |
| Port     | `5433`                |
| User     | `<db-admin-username>` |
| Password | `<db-admin-password>` |
| Database | `loan_db`             |

**2. Set `DATABASE_URL` in `apps/api/.env`**

```env
DATABASE_URL="postgresql://<db-admin-username>:<db-admin-password>@localhost:5433/loan_db"
```

> Port `5433` is used to avoid conflicts with any local PostgreSQL installation already running on `5432`.

**3. Run migrations and seed**

```bash
npm run db-generate
npm run db-migrate
npm run db-seed
```

---

#### Troubleshooting Docker Database

**Password authentication failed**

This usually means a stale Docker volume exists with a different password baked in. Reset it:

```bash
docker compose -f docker-compose.postgre.yml down -v
docker compose -f docker-compose.postgre.yml up -d
npm run db-migrate
```

The `-v` flag removes the named volume so PostgreSQL reinitializes with the correct credentials.

**Port conflict (another process on port 5433)**

Check what is using the port:

```bash
# Windows (PowerShell)
netstat -ano | findstr :5433

# macOS / Linux
lsof -i :5433
```

Stop the conflicting process or update the port mapping in `docker-compose.postgre.yml` and `DATABASE_URL` accordingly.

---

### Option B: Local PostgreSQL

If you already have PostgreSQL running locally, set `DATABASE_URL` in `apps/api/.env` to point at your local instance:

```env
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/<database>"
```

Then proceed with migrations and seeding below.

---

### 1. Run Migrations

Applies all pending SQL migration files located in `apps/api/src/db/migrations/`.

```bash
npm run db-migrate
```

### 2. Seed the Database

Populates the database with initial data in the following order:

1. Default users
2. Loan product catalogue
3. Sample loan applications
4. Application and loan number backfill

```bash
npm run db-seed
```

### Optional: Open Drizzle Studio (Database UI)

```bash
npm run db-studio
```

This opens a browser-based UI for browsing and editing database tables directly.

---

## Running the Applications

Each application must be started in its own terminal. All commands are run from the **repo root**.

### Running api

```bash
npx nx serve api
```

- Available at: `http://localhost:3000`
- Swagger/API docs at: `http://localhost:3000/docs`

---

### Running moderator

> The `api` must be running before starting the moderator.

```bash
npx nx serve moderator
```

- Available at: `http://localhost:3001`
- Swagger/API docs (client-facing) at: `http://localhost:3001/docs`
- Health check at: `http://localhost:3001/health`

---

### Running back-office

```bash
npx nx serve back-office
```

- Available at: `http://localhost:4200`
- Communicates directly with the `api` on port `3000`

---

### Running loan_client

```bash
npx nx serve loan_client
```

- Available at: `http://localhost:4201`
- Communicates with the `moderator` gateway on port `3001`

---

## Running All Apps (Full Stack)

Open four separate terminal windows/tabs, all from the **repo root**, and run each command in order:

**Terminal 1 — API**
```bash
npx nx serve api
```

**Terminal 2 — Moderator**
```bash
npx nx serve moderator
```

**Terminal 3 — Back Office**
```bash
npx nx serve back-office
```

**Terminal 4 — Loan Client**
```bash
npx nx serve loan_client
```

### Full Setup Checklist

```
[ ] npm install                                              (repo root)
[ ] Create apps/api/.env                                     (see Environment Variables section)
[ ] Create apps/moderator/.env                               (see Environment Variables section)
[ ] docker compose -f docker-compose.postgre.yml up -d       (or use local PostgreSQL)
[ ] npm run db-migrate                                       (repo root)
[ ] npm run db-seed                                          (repo root)
[ ] npx nx serve api                                         (Terminal 1)
[ ] npx nx serve moderator                                   (Terminal 2)
[ ] npx nx serve back-office                                 (Terminal 3)
[ ] npx nx serve loan_client                                 (Terminal 4)
```

---

## Building for Production

All build commands are run from the **repo root**. Build outputs are placed in each app's `dist/` folder.

```bash
# Build the API
npx nx build api
# Output: apps/api/dist/

# Build the moderator
npx nx build moderator
# Output: apps/moderator/dist/

# Build the back-office admin SPA
npx nx build back-office
# Output: apps/back-office/dist/

# Build the loan client SPA
npx nx build loan_client
# Output: apps/loan_client/dist/
```

---

## Docker Builds

All Docker builds must be run from the **repo root** — the Dockerfiles depend on the root `package.json`, `nx.json`, and `tsconfig.base.json`.

```bash
# Build individual images
npm run docker:api
npm run docker:moderator
npm run docker:back-office
npm run docker:loan-client

# Build all images at once
npm run docker:all
```

| Image tag                 | Exposed port | Runtime            |
|---------------------------|--------------|--------------------|
| `oakwood-api:dev`         | `3000`       | Node.js 20 Alpine  |
| `oakwood-moderator:dev`   | `3001`       | Node.js 20 Alpine  |
| `oakwood-back-office:dev` | `80`         | Nginx Alpine (SPA) |
| `oakwood-loan-client:dev` | `80`         | Nginx Alpine (SPA) |

---

## Additional Commands

### Generate a New Database Migration

Run this after making changes to any schema file in `apps/api/src/db/schema/`:

```bash
npm run db-generate
```

### Regenerate the Auth Schema

Re-generates `apps/api/src/db/schema/auth.schema.ts` from better-auth:

```bash
npm run auth-generate
```

### Clear the Nx Build Cache

If you encounter stale build artifacts or unexpected behavior:

```bash
npx nx reset
```

---

## Architecture Overview

```mermaid
graph TB

    subgraph L1["LAYER 1 — CLIENT"]
        direction LR
        LC["loan_client\nReact 19 + Vite\nTanStack Query + shadcn/ui\nPort 4201"]
        BO["back-office\nReact 19 + Vite\nTanStack Query + shadcn/ui\nPort 4200"]
    end

    subgraph L2["LAYER 2 — API GATEWAY"]
        MOD["moderator\nExpress 4 Reverse Proxy — Port 3001\nSession cookie validation\nRoute obfuscation and mapping\nSingle CORS authority\nSwagger UI at /docs\nHealth check at /health"]
    end

    subgraph L3["LAYER 3 — BACKEND API"]
        API["api\nFastify 5 + Node.js 20 — Port 3000\nREST endpoints\nZod request validation\nDrizzle ORM\nSwagger UI at /docs"]

        subgraph MODS["API Modules"]
            direction LR
            AUTH["Auth\nbetter-auth v1\nEmail + Password\nOAuth + 2FA + Admin"]
            USERS["Users\nManagement\nand Roles"]
            APPS["Loan\nApplications"]
            PRODUCTS["Loan\nProducts"]
            LOANS["Loans\nLifecycle\nManagement"]
            INSTALL["Installments\nAmortization\nSchedule"]
            PAY["Payments\nRecording\nand Tracking"]
            DOCS["Loan\nDocuments\nS3-backed"]
            DISC["Check\nDiscounting"]
            DASH["Dashboard\nAnalytics"]
        end
    end

    subgraph L4["LAYER 4 — DATA PERSISTENCE"]
        direction LR
        DB[("PostgreSQL via Drizzle ORM\n13 migration files\nTables: users, loans,\napplications, products,\ninstallments, payments,\ndocuments, audit-logs,\ncheck-discounting")]
        S3["AWS S3\nDocument Storage\nFile uploads\nPresigned download URLs\nRegion-configurable"]
    end

    subgraph L5["LAYER 5 — EXTERNAL SERVICES"]
        direction LR

        subgraph EMAIL["Email — switchable via EMAIL_PROVIDER"]
            direction LR
            SMTP["SMTP\nNodemailer"]
            SG["SendGrid"]
            RS["Resend"]
            SMTPDEV["smtp.dev"]
        end

        subgraph OAUTHP["OAuth Providers — optional"]
            direction LR
            GH["GitHub OAuth"]
            GL["Google OAuth"]
        end
    end

    LC -->|"All HTTP requests + session cookie"| MOD
    MOD -->|"Validates session\n/products to /api/client/loan-products\n/applications to /api/client/loan-applications\n/my-loans to /api/client/loans/my\n/payments to /api/client/payments\n/check-discounting to /api/client/check-discounting"| API
    BO -->|"Direct admin API calls\nTrusted CORS origin"| API

    API --- AUTH
    API --- USERS
    API --- APPS
    API --- PRODUCTS
    API --- LOANS
    API --- INSTALL
    API --- PAY
    API --- DOCS
    API --- DISC
    API --- DASH

    API -->|"Drizzle ORM SQL queries"| DB
    DOCS -->|"File upload and presigned URLs"| S3

    AUTH -->|"OTP and password reset"| SMTP
    AUTH -->|"OTP and password reset"| SG
    AUTH -->|"OTP and password reset"| RS
    AUTH -->|"OTP and password reset"| SMTPDEV

    AUTH -->|"Social login"| GH
    AUTH -->|"Social login"| GL
    GH -->|"OAuth callback"| AUTH
    GL -->|"OAuth callback"| AUTH

    classDef clientNode  fill:#dbeafe,stroke:#2563eb,stroke-width:2px,color:#1e3a5f
    classDef gatewayNode fill:#fef9c3,stroke:#ca8a04,stroke-width:2px,color:#713f12
    classDef apiNode     fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
    classDef moduleNode  fill:#f0fdf4,stroke:#86efac,stroke-width:1px,color:#166534
    classDef dbNode      fill:#f3e8ff,stroke:#9333ea,stroke-width:2px,color:#581c87
    classDef s3Node      fill:#ede9fe,stroke:#7c3aed,stroke-width:2px,color:#4c1d95
    classDef emailNode   fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#7c2d12
    classDef oauthNode   fill:#fce7f3,stroke:#db2777,stroke-width:2px,color:#831843

    class LC,BO clientNode
    class MOD gatewayNode
    class API apiNode
    class AUTH,USERS,APPS,PRODUCTS,LOANS,INSTALL,PAY,DOCS,DISC,DASH moduleNode
    class DB dbNode
    class S3 s3Node
    class SMTP,SG,RS,SMTPDEV emailNode
    class GH,GL oauthNode
```

### Layer Breakdown

| Layer            | Components                   | Responsibility                                                            |
|------------------|------------------------------|---------------------------------------------------------------------------|
| **1 — Client**   | `loan_client`, `back-office` | User-facing SPAs built with React 19, Vite, TanStack Query, and shadcn/ui |
| **2 — Gateway**  | `moderator`                  | Session validation, route obfuscation, CORS authority for client traffic  |
| **3 — Backend**  | `api` + 10 modules           | All business logic, auth, validation, and REST endpoint handling          |
| **4 — Data**     | PostgreSQL, AWS S3           | Relational data via Drizzle ORM; file/document storage via S3             |
| **5 — External** | Email providers, OAuth       | Swappable email delivery; optional social login via GitHub / Google       |

### Key Architectural Decisions

- **`loan_client`** never calls the `api` directly. All requests are routed through the `moderator` gateway, which validates the session cookie and maps clean client-facing routes to internal API paths.
- **`back-office`** bypasses the moderator and calls the `api` directly as a trusted admin CORS origin (`BACK_OFFICE_ORIGIN`).
- **`moderator`** provides an additional layer of security through route obfuscation — internal API path structures are never exposed to the browser client.
- **Email provider** is swappable at runtime via the `EMAIL_PROVIDER` env var (options: `nodemailer`, `sendgrid`, `resend`, `smtp-dev`). In `development` mode, OTPs are also printed to the console.
- **AWS S3** is optional — only required when document upload features are in use.
- **OAuth** (GitHub, Google) is opt-in — a provider is only activated when both its `CLIENT_ID` and `CLIENT_SECRET` env vars are set.

---

## Database Schema

The following ERD covers all tables defined in `apps/api/src/db/schema/`.

Tables are grouped into four domains:
- **Auth** — user identity, sessions, OAuth accounts, 2FA (managed by better-auth)
- **Loan Products** — product catalogue and term options
- **Loan Lifecycle** — applications, active loans, installments, documents
- **Check Discounting** — check discounting requests, documents, notes, audit logs, notifications

```mermaid
erDiagram
    user {
        text id PK
        text firstName
        text lastName
        text email
        text role
        text idNumber
        text phoneNumber
        boolean emailVerified
        boolean banned
        boolean twoFactorEnabled
        timestamp createdAt
        timestamp updatedAt
    }

    session {
        text id PK
        text userId FK
        text token
        text ipAddress
        text userAgent
        timestamp expiresAt
        timestamp createdAt
        timestamp updatedAt
    }

    account {
        text id PK
        text userId FK
        text accountId
        text providerId
        text accessToken
        text refreshToken
        text password
        timestamp createdAt
        timestamp updatedAt
    }

    two_factor {
        text id PK
        text userId FK
        text secret
        text backupCodes
    }

    verification {
        text id PK
        text identifier
        text value
        timestamp expiresAt
        timestamp createdAt
        timestamp updatedAt
    }

    loan_products {
        text id PK
        text name
        text currency
        numeric minAmount
        numeric maxAmount
        numeric originationFee
        numeric lateFeeFixed
        numeric lateFeeDailyRate
        integer gracePeriodDays
        boolean isActive
        timestamp createdAt
    }

    loan_product_terms {
        text id PK
        text productId FK
        integer termMonths
        numeric interestRate
        boolean isActive
        timestamp createdAt
    }

    loan_applications {
        text id PK
        text applicationNumber
        text userId FK
        text productId FK
        text termId FK
        numeric requestedAmount
        numeric declaredIncome
        numeric declaredExpenses
        text purpose
        text status
        timestamp submittedAt
        timestamp decidedAt
        timestamp createdAt
    }

    application_notes {
        text id PK
        text applicationId FK
        text authorId FK
        text content
        text visibility
        timestamp createdAt
    }

    user_loans {
        text id PK
        text loanNumber
        text userId FK
        text applicationId FK
        text productId FK
        numeric principalAmount
        text currency
        integer termMonths
        numeric interestRate
        numeric apr
        numeric originationFee
        text status
        numeric fixedMonthlyPayment
        numeric outstandingPrincipal
        numeric outstandingInterest
        numeric outstandingFees
        timestamp startDate
        timestamp disbursedAt
        timestamp closedAt
        timestamp nextDueDate
        timestamp createdAt
        timestamp updatedAt
    }

    loan_installments {
        text id PK
        text loanId FK
        integer installmentNumber
        timestamp dueDate
        numeric principalDue
        numeric interestDue
        numeric feesDue
        numeric totalDue
        numeric principalPaid
        numeric interestPaid
        numeric feesPaid
        numeric totalPaid
        text status
        timestamp paidAt
        timestamp createdAt
    }

    loan_documents {
        text id PK
        text loanId FK
        text applicationId FK
        text uploadedBy FK
        text type
        text storageProvider
        text storageKey
        text fileName
        text mimeType
        integer sizeBytes
        text checksum
        text status
        jsonb metadata
        timestamp uploadedAt
    }

    check_discounting_limits {
        text id PK
        text userId FK
        text updatedBy FK
        numeric maxLimit
        text currency
        boolean isBlocked
        text blockedReason
        timestamp createdAt
        timestamp updatedAt
    }

    check_discounting_requests {
        text id PK
        text requestNumber
        text userId FK
        text status
        numeric checkAmount
        text currency
        text checkDate
        text checkNumber
        text checkType
        text issuerName
        text bankName
        text additionalNotes
        numeric limitAtSubmission
        numeric usedAtSubmission
        timestamp createdAt
        timestamp updatedAt
        timestamp resolvedAt
    }

    check_discounting_documents {
        text id PK
        text requestId FK
        text userId FK
        text verifiedBy FK
        text documentType
        text status
        text storageKey
        text fileName
        text mimeType
        integer sizeBytes
        text rejectionReason
        timestamp uploadedAt
        timestamp verifiedAt
    }

    check_discounting_notes {
        text id PK
        text requestId FK
        text authorId FK
        text taskDoneBy FK
        text content
        text visibility
        boolean isTask
        text taskDueDate
        boolean taskDone
        timestamp taskDoneAt
        timestamp createdAt
    }

    check_discounting_audit_logs {
        text id PK
        text requestId FK
        text actorId FK
        text event
        jsonb metadata
        timestamp createdAt
    }

    check_discounting_notifications {
        text id PK
        text requestId FK
        text userId FK
        text channel
        text subject
        text body
        boolean isRead
        timestamp readAt
        timestamp sentAt
    }

    %% Auth relationships
    user ||--o{ session : "has"
    user ||--o{ account : "has"
    user ||--o| two_factor : "has"

    %% Loan product relationships
    loan_products ||--o{ loan_product_terms : "has terms"

    %% Loan application relationships
    user ||--o{ loan_applications : "submits"
    loan_products ||--o{ loan_applications : "applied for"
    loan_product_terms ||--o{ loan_applications : "selected in"
    loan_applications ||--o{ application_notes : "has"
    user ||--o{ application_notes : "authors"

    %% Loan lifecycle relationships
    loan_applications ||--o| user_loans : "becomes"
    user ||--o{ user_loans : "holds"
    loan_products ||--o{ user_loans : "funds"
    user_loans ||--o{ loan_installments : "has"

    %% Document relationships
    user_loans ||--o{ loan_documents : "has"
    loan_applications ||--o{ loan_documents : "has"
    user ||--o{ loan_documents : "uploads"

    %% Check discounting relationships
    user ||--o| check_discounting_limits : "has limit"
    user ||--o{ check_discounting_requests : "submits"
    check_discounting_requests ||--o{ check_discounting_documents : "has"
    check_discounting_requests ||--o{ check_discounting_notes : "has"
    check_discounting_requests ||--o{ check_discounting_audit_logs : "logs"
    check_discounting_requests ||--o{ check_discounting_notifications : "triggers"
    user ||--o{ check_discounting_documents : "uploads"
    user ||--o{ check_discounting_notes : "authors"
```
