# Database Analysis — Anugrah Accounting

## 1. Original MySQL Database (`anugrah_accounting (3).sql`)
- **Engine:** MySQL 5.6 / InnoDB (`utf8mb4` & `latin1` mixed charsets)
- **Tables (25 tables + 1 view + 1 trigger + 1 stored procedure):**
  - Core Auth & Users: `users`, `admin_users`, `otp_verifications`
  - 8 Service Tables: `accounting_services`, `income_tax_returns`, `gst_registrations`, `gst_returns`, `fssai_licences`, `msme_registrations`, `cma_data`, `tax_planning`, plus `service_applications`
  - Documents & Logs: `documents`, `document_categories`, `activity_log`, `service_activity_log`
  - Communication: `contact_messages`, `feedback`, `admin_notifications`, `user_notifications`, `notification_preferences`, `scheduled_notifications`, `bulk_emails`, `bulk_messages`, `whatsapp_messages`
  - View: `fssai_applications_view`
  - Trigger: `auto_determine_licence_type` on `fssai_licences`

## 2. Current PostgreSQL Baseline (`server/db/schema.sql`)
- Converted all 25 tables + `app_settings` to PostgreSQL (`SERIAL`, `BOOLEAN`, `NUMERIC(15,2)`, `TIMESTAMP`).
- Uses raw `pg` Pool queries without an ORM or versioned migrations.

## 3. Target Prisma + PostgreSQL Architecture (Phase 02+)
To achieve clean relational integrity, type-safety, and migration tracking while **preserving existing data**:
- Adopt **Prisma ORM** with `prisma/schema.prisma` and versioned migrations (`prisma migrate`).
- Add required relational tables from Phase 15:
  - **Auth & RBAC:** `roles`, `permissions`, `role_permissions`, `sessions` (alongside `users` and hashed `otp_verifications`).
  - **Consultations:** `consultations`, `appointment_slots` (with conflict prevention constraints).
  - **Document Security:** `document_requests`, `document_access_logs` (tracking downloads/views).
  - **CMS & Comms:** `faqs`, `website_settings`, `email_logs`, `audit_logs`.
- Preserve all 8 existing service domain tables/records via a structured migration script so zero historical client applications are lost.
