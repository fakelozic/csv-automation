# Fullstack CSV Automation Application Plan

This document outlines the architecture and implementation steps for building a full-stack application featuring an Admin Dashboard, a User Dashboard, Email/Password authentication using `better-auth`, and a robust CSV parsing and upload pipeline to a Neon database.

## 1. Authentication & Authorization (`better-auth`)

We will implement secure email/password authentication using `better-auth`, distinguishing between standard Users and Administrators.

*   **Setup `better-auth`**: Configure the auth server at `src/lib/auth.ts` and set up the corresponding API route at `src/app/api/auth/[...all]/route.ts`.
*   **Database Schema for Auth**: Create the necessary tables required by `better-auth` (Users, Sessions, Accounts, Verifications) in `src/db/schema.ts`.
*   **Role-Based Access Control (RBAC)**: Extend the base `users` table to include a `role` column (`admin` | `user`).
*   **Middleware Protection**: Use Next.js Middleware (`src/middleware.ts`) to secure routes:
    *   `/admin/*` routes are strictly for users with the `admin` role.
    *   `/dashboard/*` routes are for logged-in standard `user`s.
    *   Unauthenticated users are redirected to `/login`.

## 2. Database Schema (Drizzle ORM)

We will use Drizzle ORM to define the schema for both Authentication and the CSV Data.

*   **File:** `src/db/schema.ts`
*   **Tables:**
    1.  **Auth Tables**: Users (with `role`), Sessions, etc.
    2.  **Calls Table**: Derived from `Schema.jsonc` (e.g., `id`, `numberCalled`, `callerId`, `totalDurationSec`, `dateTime`, `revenue`, `cost`, etc.).
    3.  *(Optional)* **Upload Jobs Table**: To track when a CSV was uploaded, by whom, and its processing status.

## 3. CSV Parsing & Upload Pipeline

The core logic for processing CSV files based on `Schema.jsonc` and saving them to the Neon database.

*   **Dependencies**: Install `papaparse` for CSV parsing.
*   **Validation Schema (Zod)**: Create a schema (`src/lib/validations/csv.ts`) to validate incoming CSV rows, ensuring types match (e.g., converting "Yes"/"No" to booleans, parsing dates).
*   **Upload API Route (`src/app/api/upload/route.ts`)**:
    *   **Security**: Verify the user's session and role using `better-auth` before accepting the file (Admin only).
    *   **Parsing**: Use `papaparse` to stream or parse the CSV data from the `FormData`.
    *   **Validation & Cleaning**: Run the parsed rows through the Zod schema.
    *   **Database Insertion**: Use Drizzle ORM's batch inserts (`db.insert(schema.calls).values(data)`) to write the data efficiently to the Neon database.

## 4. Frontend Architecture & UI

We will build distinct views for Admins and Users using Next.js App Router and Shadcn UI components.

*   **Authentication Pages**: `/login` and `/register` pages with form validation.
*   **Admin Dashboard (`/admin`)**:
    *   **Overview**: Key metrics (total calls, revenue, etc.).
    *   **CSV Uploader**: A drag-and-drop component (`src/components/admin/CsvUploader.tsx`) to upload the lead data.
    *   **Data Table**: A view to see and filter the uploaded records.
    *   **User Management**: View and manage registered users.
*   **User Dashboard (`/dashboard`)**:
    *   **Data View**: A restricted view of the data (perhaps filtered by user/affiliate, depending on business logic).
    *   **Profile Settings**: Ability to manage their account.

## Implementation Phases

- **Phase 1: Setup Drizzle Schema & Better Auth**
  Define auth tables and the `Calls` table in `schema.ts`. Generate and run the database migrations. Implement the `better-auth` client and server configuration.
- **Phase 2: Authentication UI**
  Build the Login and Register pages. Implement route protection middleware.
- **Phase 3: The CSV Uploader**
  Build the Next.js API route for file processing using PapaParse and Zod. Build the Admin Drag-and-Drop UI.
- **Phase 4: Dashboards**
  Flesh out the Admin and User dashboard views to display the parsed data.
- **Phase 5: AI Processing & Export**
  Implement an AI pipeline to process the raw call records from the database and generate a clean, "usable data" CSV for export.
