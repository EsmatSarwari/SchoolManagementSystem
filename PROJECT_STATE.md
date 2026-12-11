# Project State

## Production release status

Source release candidate complete. **Do not deploy to production yet.** Release approval requires the live verification gates below in a disposable Supabase project and Vercel Preview, followed by a production smoke test.

## Current phase

- Current phase: attendance reporting display repair is complete in source and requires browser verification in a disposable Supabase project.
- Last completed prompt: show current attendance correctly on the operational reports page.
- In progress: validate the announcement workflow against a disposable Supabase project. Live Supabase, browser E2E, accessibility, responsive visual, backup/restore, and deployment verification remain pending.

## Branch and release commits

- Current branch: `codex/fix-reports-attendance-display`
- Current feature commit: `a6bead1` (`fix: repair fee management workflow`).
- Last code merge: `d217248` (`Merge pull request #15 from ShoaibShuja/feat/dashboard-visual-refresh`)
- Previous feature commit: `4104219` (`feat: add persistent dark mode`)
- Release code baseline: `2b3d21c` (`chore: update release dependencies`)
- Handover documentation: `b41e7a9` and `c7fc8e1`.

## Latest important changes

- Admin record deletion: Students and teachers now have a confirmation-protected Delete action in their respective admin tables. A forward-only migration adds administrator-only deletion workflows. They remove records created in error while retaining security and history: student deletion is blocked for login accounts and attendance, grade, or fee history; teacher deletion is blocked for login accounts, assignments, or timetable history. The interface directs administrators to deactivate protected records instead.

- Attendance reports repair: Admin → Reports now displays the current Kabul school day&apos;s attendance totals (marked, present, absent, late, and rate) and the first ten matching student records. The existing attendance page remains the place for filtering and corrections.

- Announcement workflow repair: class, section, and academic-year audience selections now accept PostgreSQL-compatible legacy UUIDs used by the existing database and demo seed. Role selections validate against the four fixed roles rather than UUIDs. The announcement form now presents readable role names and tells users how to make a multiple selection. This is an application validation repair; it needs no database migration.

- Fee workflow repair: added migration `20261108001400_secure_fee_type_workflow.sql`, which supplies the missing administrator-only RPC for fee-type writes. The page now uses that RPC rather than a direct RLS-rejected insert. Fee creation pre-fills the selected type's usual amount, lists terms only for the chosen academic year, refreshes fee records after saves, and lets a newly created type be used without reloading. Payment entry defaults to cash and the selected balance while preserving the required, unique receipt reference and server-side overpayment prevention. Safe validation errors are now returned to the fee UI without exposing arbitrary database errors.

- Password recovery: added a generic-response forgot-password request screen, a Supabase Auth recovery callback redirect, and a session-protected new-password screen. Users are signed out after setting a password and must sign in again. Supabase Auth must allow each deployment origin's `/auth/callback` URL.

- Attendance roster validation repair: attendance roster and save requests now accept the PostgreSQL-compatible legacy UUID IDs used by existing academic setup records. This resolves the attendance-page roster HTTP 400 error caused by Zod's stricter UUID validator.

- Exams and results temporarily disabled: navigation entries, dashboard shortcuts/copy, and the admin reports link are removed; the original page code is preserved as non-routable `page.disabled.tsx` files and results APIs return unavailable. Restore the pages by renaming those files to `page.tsx` and setting `resultsFeatureEnabled` to `true`.

- Students list query repair: search, status, academic-year, section, and page are now URL-backed and restored on reload/navigation. Changing any filter resets to page 1 while pagination preserves all active criteria. The server page uses the same validated query contract as the API, and the API now rejects unsupported student statuses before querying Postgres.
- Students search follow-up: changing a Students filter now updates the address through the browser history API instead of triggering a concurrent App Router navigation. This prevents the server page from resetting in-flight client list queries while users type.
- Students list validation repair: the current academic-year ID uses a PostgreSQL-compatible legacy UUID with version nibble `0`; Zod's stricter UUID validator rejected it and returned HTTP 400 for every filtered API request. Admin record/query validation now accepts the database's UUID shape while retaining structural validation.

- Dashboard visual refresh: refreshed the authenticated shell and Admin, Teacher, Student, and Parent dashboards with centralized semantic dashboard tokens, a responsive briefing layout, colorful metric cards, and touch-friendly shortcut cards. Existing role scopes, API contracts, and server-rendered data access are unchanged.
- Persistent color theme: added a token-driven premium dark palette and an accessible light/dark toggle in signed-in and public access screens. The first visit follows the device preference; an explicit choice is saved in browser storage as `jahan-color-theme` and applied before rendering to avoid a color flash.
- Fictional demo seed: replaced the minimal local seed with a SQL Editor-ready, repeatable fictional Afghan school dataset. It covers fixed-role Auth accounts, Grade 7-9 academic setup, 48 students and guardians, eight teachers, enrollment, assignments, conflict-free timetable lessons, attendance, published and draft gradebooks, fee records/payments, and announcements. It is explicitly limited to disposable development or Preview projects.
- Collision-safe demo seed: resolves academic years, terms, classes, sections, subjects, exams, and fee types through their business keys before dependent rows are written. It therefore reuses an existing `2026-2027` academic year instead of failing when that name was created by the earlier lightweight seed.
- Grade-entry validation repair: migration 013 renames the trigger-local academic-year variable, removing the PostgreSQL column/variable ambiguity that blocked grade inserts. The seed applies the same idempotent function definition as a compatibility guard for projects already migrated through 012.
- SQL Editor seed compatibility: the seed now creates, RLS-protects, and drops its business-key reference table in `public` rather than relying on a temporary table that can disappear when the SQL Editor splits statements across connections.
- `432c341` / `7ab2f3d`: kept migration 011 limited to privileged fee and announcement workflows; private Storage policies remain in migration 004.
- `5251efe` / `ef7a114`: corrected the Storage policy owner-id cast.
- `b33cf57`: allows React's development-only CSP evaluation without adding `'unsafe-eval'` to production.

## Feature summary

- Fixed Admin, Teacher, Student, and Parent roles with server authorization and Supabase RLS.
- Student and teacher records; classes, sections, academic years, terms, subjects, assignments, and enrollments.
- Attendance, timetable, and announcements. Exams, gradebooks, published results, and private PDF report cards are preserved in source but currently disabled.
- Read-only student and linked-child parent portals.
- Admin-only manual fee records and payment history, including overpayment prevention and due-date-aware statuses.
- Admin dashboard with active totals, attendance rate, fee status, and announcements.

Excluded features remain excluded: online payments, library, transport, hostel, payroll/full HR, inventory, multi-school, LMS, video conferencing, SMS, biometric/RFID attendance, AI, predictive analytics, native apps, configurable permissions, and i18n.

## Migration status

- Source migrations: present and ordered from `20260802000100_create_school_schema.sql` through `20261108001400_secure_fee_type_workflow.sql`. Storage buckets and policies belong exclusively to migration `20260802000400_create_private_storage_policies.sql`; `20260804001100_harden_privileged_workflows.sql` contains only fee and announcement workflow hardening.
- Live status: unverified. Apply all 14 migrations only in timestamp order; never edit an applied migration.
- pgTAP gates: `supabase/tests/database_foundation.test.sql` and `supabase/tests/production_hardening.test.sql`; execution requires a linked disposable Supabase database.

## Test status, latest 2026-12-11

- Admin record deletion checks on 2026-12-11: `npm run lint`, `npm run typecheck`, and `git diff --check` passed. `npm run test` could not start because the host Node runtime returned `ENOMEM` from `uv_os_get_passwd`. `npm run build` could not fetch the existing Google-hosted Geist fonts in this network-restricted environment. Migration application and browser role-workflow checks remain pending in a disposable Supabase project.

- Announcement workflow repair checks on 2026-11-08: `npm run lint`, `npm run typecheck`, and `git diff --check` passed. `npm run test` could not start because the host Node runtime returned `ENOMEM` from `uv_os_get_passwd`. `npm run build` reached the production build but could not fetch the existing Google-hosted Geist fonts in this network-restricted environment. Browser role-workflow checks remain pending a disposable Supabase project.

- Password-recovery source checks on 2026-11-08: `npm run lint` and `npm run typecheck` passed. `npm run test` could not start because the local Node runtime returned `ENOMEM` from `uv_os_get_passwd`. Production builds could not complete in this environment: Turbopack exited without a source diagnostic, and the webpack retry was blocked while fetching the existing `next/font` Google Geist assets. Validate the complete reset email flow and retry the test/build gates in Preview before release.

- Vercel authentication configuration checks on 2026-08-06: Production environment values were added, the deployment completed successfully, and both live aliases returned `/login` without the authentication-configuration fallback. Local `npm run lint`, `npm run typecheck`, `npm run test` (28/28), and `npm run build` passed.
- `npm ci --ignore-scripts`: passed; 0 vulnerabilities reported.
- `npm audit --omit=dev`: passed; 0 vulnerabilities.
- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm run test`: passed, 31/31 tests (including Students list query regression coverage).
- Exams/results temporary-hide checks on 2026-09-21: `npm run lint`, `npm run typecheck`, `npm run test` (32/32), and `npm run build` passed.
- Students list query repair checks: `npm run typecheck`, `npm run lint`, `npm run test` (31/31), and `npm run build` passed.
- `npm run test:e2e -- --list`: passed; 3 role-access tests collected.
- `npm run build`: passed with Next.js 16.3.0.
- Dashboard visual-refresh checks on 2026-08-04: `npm run lint`, `npm run typecheck`, `npm run test` (28/28), and `npm run build` all passed.
- Dark-mode checks on 2026-08-04: `npm run lint`, `npm run typecheck`, `npm run test` (28/28), and `npm run build` passed. A local Chrome mobile check at 390px confirmed dark-mode persistence through a page reload.
- Demo-seed source checks on 2026-08-04: `git diff --check`, `npm run lint`, `npm run typecheck`, `npm run test` (28/28), and `npm run build` passed. SQL execution is still pending a disposable Supabase database.
- `20260804001100_harden_privileged_workflows.sql` was statically checked after removing its redundant Storage policy redefinition; live migration verification remains pending a linked disposable database.
- Development CSP allows React's required `'unsafe-eval'` only when `NODE_ENV=development`; production does not include it.
- Live migration/pgTAP, Auth/RLS/Storage isolation, browser E2E, accessibility scan, mobile visual QA, and deployment smoke testing: pending a disposable environment and fictional accounts.
- The expanded `supabase/seed.sql` has source-level validation only. Execute it in a disposable Supabase project after migrations 001-013 and record the SQL Editor confirmation counts before relying on it for browser testing.

## Deployment status

- `vercel.json` and GitHub Actions are present and source-reviewed.
- Vercel Production has `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, and a server-only `SUPABASE_SERVICE_ROLE_KEY`. It was redeployed successfully on 2026-08-06; the live `/login` page no longer shows the authentication-configuration fallback.
- Configure separate Supabase projects and environment values for Preview. Public `NEXT_PUBLIC_*` values are embedded at build time and must match the target environment.
- Before launch, configure Supabase Auth redirect URLs, private Storage buckets, Vercel Firewall rate limits for report-card and invitation endpoints, backups/PITR, and the custom domain.

## Known limitations and maintenance priorities

1. Complete the pending live release gates before approving production.
2. Process-local API throttling is supplementary only; retain Vercel Firewall controls.
3. Announcement email is intentionally inactive until recipient, opt-out, retry, and abuse policies are approved.
4. Review dependencies monthly, back up before every migration or bulk change, and test restore quarterly.

## Recommended next action

Provision a disposable Supabase project and Vercel Preview; apply migrations 001-014 and `supabase/seed.sql`; execute pgTAP, RLS/Storage isolation, fictional-account Playwright, accessibility, mobile visual, and rollback smoke tests. Specifically verify that an admin can create a fee type, add a fee record, and record a payment. Approve production only when each gate has recorded evidence.
