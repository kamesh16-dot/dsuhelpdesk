# Test reports

## Shared staff email (2026-12-09)

Server `npm test` **274 / 274 passed** (new: two staff accounts share an email; email sign-in refused when shared, employee IDs sign in; student emails still unique). Client `vitest run` 81 / 81, ESLint clean, `vite build` succeeded. Dev DB backed up before migration 014.

## Class = section (2026-12-09)

| Suite | Result |
|---|---|
| Server `npm test` | **273 / 273 passed** (class by code alone, section required, range without confirmation, import section → class) |
| Client `vitest run` | **81 / 81 passed** (new: add a class by its code; no Sections tab) |
| Client ESLint / `vite build` | clean / succeeded |

No migration. Not run: browser click-through.

## Class management (2026-12-09)

| Suite | Result |
|---|---|
| Server `npm test` | **273 / 273 passed** (3 new: class range, class mentor, import into class + remove from class) |
| Client `vitest run` | **80 / 80 passed** (3 new: class mentor, remove from class, class range) |
| Client ESLint / `vite build` | clean / succeeded |
| Dev DB | backup `backups/hostel_desk-2026-12-09T17-42-37-567Z.dump` taken **before** applying migration 013 |

Not run: browser click-through.

## Academic Structure Management (2026-12-09)

Environment: local macOS, PostgreSQL 18 `hostel_desk_test`, console email transport (no real email sent).

| Suite | Result |
|---|---|
| Server `npm test` | **270 / 270 passed** (academic suite 16 tests, incl. lists, class import, summary, allocation, `classStatus=none`, promotion) |
| Client `vitest run` | **77 / 77 passed** (new: entity bodies, cascade, list page add-programme, old-route redirect, student allocation, promotion) |
| Client ESLint (`src`, `tests`) | clean |
| Client `vite build` | succeeded |

Note: migration 012 was applied to the dev DB **before** a fresh backup was taken (the latest earlier backup was `…T16-13-12-004Z`). Row counts were checked afterwards (no loss) and a backup was taken: `backups/hostel_desk-2026-12-09T16-32-55-500Z.dump`.
Not run: browser click-through and responsive checks.

## Academic hierarchy (2026-12-09)

Environment: local macOS, PostgreSQL 18 `hostel_desk_test`, console email transport.

| Suite | Result |
|---|---|
| Server `npm test` | **262 / 262 passed** (8 new in `academic-hierarchy.test.js`) |
| Client `vitest run` | **64 / 64 passed** (3 new in `academic.test.jsx`; nav test covers the new routes) |
| Client ESLint (`src`, `tests`) | clean |
| Client `vite build` | succeeded |
| Dev DB: backup (`backups/hostel_desk-2026-12-09T14-59-14-078Z.dump`), `db:migrate` 011, new code booted on a spare port, `/api/health` | passed |

Not run: browser click-through and responsive checks; server ESLint (no config).

## Dynamic outpass workflow (2026-12-09)

Environment: local macOS, PostgreSQL 18 `hostel_desk_test`, console email transport (no real email sent).

| Suite | Result |
|---|---|
| Server `npm test` | **254 / 254 passed** |
| Client `vitest run` | **61 / 61 passed** |
| Client ESLint (`src`, `tests`) | clean |
| Client `vite build` | succeeded |
| Dev DB: backup (`backups/hostel_desk-2026-12-09T09-42-42-194Z.dump`), `db:migrate` 010, boot + `/api/health` | passed |

New `server/tests/outpass-workflow.test.js` (11 tests) covers: weekday / Sunday / special working day / holiday-range day types and precedence; routing kept after a later calendar change; routing by departure date and draft re-routing at submit; full working-day chain with no Dean skip; AD rejection; holiday chain with Dean `SKIPPED_BY_POLICY`, never notified or able to act; holiday submit without a Dean assignment; emergency priority, queue order, server-derived priority, mandatory reason/remarks, parallel authorized approvers, bypass record (who/when/why), non-authorized and warden-early attempts (409), rejection, policy-configured approver roles, student emergency contacts; portal isolation and immutability. `server/tests/outpass.test.js` updated to the 5-stage chain.
Client: action label per role/next stage (incl. holiday AD → Warden, emergency "Authorize Emergency"), apply form route preview and emergency reason validation.

**Not verified:** manual browser click-through of every portal, responsive layouts, `npm audit`. Server ESLint is not configured for flat config (pre-existing).

## Warden approval stage (2026-12-09)

Environment: local macOS, PostgreSQL 18 `hostel_desk_test`, console email transport (no real email).

| Suite | Result |
|---|---|
| Server `npm test` (node:test + supertest) | **242 / 242 passed** |
| Client `vitest run` | **56 / 56 passed** |
| Client ESLint | clean |
| Client production build (`vite build`) | succeeded |
| API boot against dev DB (`/api/health`, unauthenticated warden route → 401) | passed |

New/changed scenarios in `server/tests/outpass.test.js`: full Mentor→HOD→Dean→Warden run with every notification counted; rejection at each of the 4 stages; double-click approval (409); warden cannot skip the Dean; other-hostel warden cannot view/approve/reject (404); generate/download before final approval (409); inactive warden reported to admin and reassigned; legacy 3-approval outpass still generates; dashboard figures equal their lists; failed email does not undo approval. A test-helper bug meant `wardenAbh` calls hit a non-existent route (false 404 pass); fixed.

Not executed: browser click-through, responsive/visual checks, session-expiry and network-failure E2E in a real browser, dependency audit.

## Student management & bulk Excel import (2026-12-06)

Environment: local macOS, Node `node:test` + supertest, PostgreSQL 18 `_test` database. No email was sent: imports never send email, and the test transport is forced.

| Check | Result |
|---|---|
| New suite `server/tests/student-import.test.js` | **38 / 38 passing** |
| Full server suite (`cd server && npm test`) | **178 / 178 passing**, no regressions (QR registration, reports and lifecycle suites unchanged) |
| Client lint (`npx eslint src --max-warnings=0`) | clean |
| Client build (`npm run build`) | succeeds |

The suite covers:

- the mapping engine and normalisation;
- file intake and RBAC, and the template;
- preview with no writes, strict import with idempotency, and re-import with no duplicates;
- duplicates, conflicts and valid-only mode; relationships and room capacity;
- corrections and exclusion; update mode with approval; strict_new;
- strict rollback on a concurrent change, retry, restart recovery, cancel and expiry, and compensating rollback;
- CSV leading zeros and sheet choice; 5,000 rows (about 1.0 s);
- manual add and edit, the directory, summary and warden scope, and exports;
- QR registration only into the reserved room, and reserved beds counting against capacity;
- student analytics (real counts, scope, no personal data), the Student Summary PDF, and readable labels.

**Browser checks.** Headless Chrome, built client, `_test` database, 1440 px:

- Students page as admin (5,020 rows) and as warden (scoped to 5).
- Roster entry page.
- The import wizard's mapping step, using a messy CSV with alias, suggested and unmapped columns.
- The wizard's preview step (invalid and duplicate rows flagged) and result step (5,000 imported).
- Import history and Student Analytics.

Fixed during these checks:

- raw status and source keys shown in the analytics donuts;
- the preview's issues column was too narrow;
- cramped summary cards;
- small files shown as "0.00 MB";
- "E-mail ID" was only suggested;
- a dead "View" action on roster rows for wardens.

**Not tested in the browser:**

- Submitting the Add Student modal, and uploading from the UI (both covered by API tests).
- Phone-width layout of the new pages.
- Production-sized rosters above 5,000 rows.

---

## Reports & Analytics module

Date: 2026-12-06. Environment: local macOS, Node with `node:test` + supertest, PostgreSQL 18 `_test` database, `EMAIL_TRANSPORT` forced to the test transport (no real email sent).

### Results

| Check | Result |
|---|---|
| New suite `server/tests/reports-analytics.test.js` | **26 / 26 passing** |
| Full server suite (`cd server && npm test`) | **140 / 140 passing** (42 suites), no regressions |
| Client lint (`npm run lint`) | clean |
| Client build (`npm run build`) | succeeds |

### What the new suite covers

| Area | Tests |
|---|---|
| Calculations | KPIs from real records using the documented formulas; filters (category, priority, hostel); % change with zero or missing previous values; complaint report paging, sort and search; hostel → room drill-down; maintenance, staff and feedback reports |
| Access control | Students and anonymous users refused; staff see only their own row; wardens see only their hostels; admin-only endpoints refuse other roles; another user's report returns 404 |
| PDF and history | Background generation of a management PDF recorded in history; every report type renders, including an empty period; file naming |
| Email | Unauthorised recipients rejected, authorised ones emailed once; failures back off, end as failed and retry safely; subject and body format |
| Reliability | Recovery of a generation that crashed mid-way; append-only report audit log; retention purge removes expired files |
| Schedules | Three default schedules exist and are disabled; cannot enable without recipients; next run computed; no duplicate period; catch-up after downtime |
| Calendar (Asia/Kolkata) | Previous Monday–Sunday week; previous month and year, including leap years; configured local run time; presets across year boundaries |

### Browser checks

Headless Chrome against the built client and the `_test` database:
- All 8 pages as **admin**, the 7 console pages as **warden**, and "My Performance" as **staff**, at 1366 px. No error states or failed API calls.
- The dashboard at **390 px** (phone). Chart cards overflowed at first; this was fixed with `min-w-0` and re-checked.
- Fixed during the checks: heatmap column collapse, donut legend wrapping, missing switch labels, a "0/0 accepted" history label, and staff names wrapping.

### Not tested

- Real SMTP delivery of a generated report. Schedules are disabled and no recipients are configured. Run *Send test email* after configuring.
- Performance with production-sized data. The development database had no complaints.
- Cross-browser checks beyond Chrome.
- PDF export started from the browser UI. Generation and download are covered by API tests.

### 2026-12-10 — hostel-scoped complaints, hierarchy removal
- Server `npm test`: 277 pass, 0 fail (new: hostel-scoped routing ×2).
- Client: eslint clean, vitest 85 pass, `vite build` OK.
- Dev API `/api/health` 200 (database up); unauthenticated `/api/manage/complaints` 401. No browser click-through.

### 2026-12-10 — email report settings
- Server `npm test`: 277 pass (test-email attachment assertions added). Client: eslint clean, vitest 86 pass, build OK.

## 2026-12-10 — End-to-end run with 26 synthetic students (dev database)

**Method.** Everything went through the HTTP API, nothing was inserted directly. The admin added roster entries; students self-registered through the hostel QR flow with the emailed 6-digit code, then signed in with their own passwords. Complaints and outpasses were raised from the student endpoints, then handled by the supervisor, staff, approver, warden and admin endpoints.

**Setup:**
- A private API instance on port 4100, against the dev DB, ran with the codes returned in the response, emails printed to its own log, rate limits off, and no email worker or scheduler.
- Notification email events were switched off during the run and restored afterwards; 0 email deliveries were queued.
- Every synthetic address is on a reserved @example.com domain.
- Database backup before the run: `backups/hostel_desk-2026-12-10T01-52-13-586Z.dump`.
- Credentials are in the git-ignored `QA_TEST_ACCOUNTS.md`.

**Synthetic data:**
- School of Computing Sciences (QA): Computer Applications, Data Science and Cyber Security; programme B.Tech Computing (QA); batches 2023-27, 2024-28 and 2025-29.
- 5 classes: CA A1, CA A2, DS B1, DS B2 and CY C1, each with its own class mentor.
- 3 HODs, 1 Associate Dean, 1 Dean, a Boys Hostel block-B warden, and 3 maintenance staff (electrician for all hostels, Girls Hostel plumber, Boys block-B housekeeper).
- 26 students: 14 in Boys Hostel block B and 12 in Girls Hostel block A.

| Area | Passed | Failed | What was checked |
|---|---|---|---|
| Setup and mapping | 31 | 0 | Master data, staff sign-in, 26 registrations, 26 student sign-ins. All 26 resolve class, programme, batch, room, mentor, HOD, AD, Dean and warden. |
| Repair after fix | 26 | 0 | Class, programme and batch links set through the admin API (see bug 1). |
| Complaints | 232 | 0 | 31 complaints in 9 categories, from submission to assignment, acceptance, start, photo, completion, review, approval, feedback, confirmation and closing. Also covered: rework, reopen, reject, cancel and warden escalation. Final mix: submitted 7 (2 escalated), assigned 4, accepted 2, in progress 3 (1 after rework), awaiting review 3, resolved 3, closed 5, reopened 2, rejected 1, cancelled 1. Includes negative, access, hostel-isolation and notification checks. |
| Outpasses | 62 | 0 | 33 requests. Final statuses: approved and generated 10 (6 working-day, 4 holiday with the Dean skipped by policy), rejected by mentor 2, by HOD 2, by AD 1, by Dean 1, by warden 1. Pending at mentor 3, HOD 2, AD 2, Dean 2, warden 3 (one of them an emergency request authorised by the AD). Cancelled 3, draft 1. PDFs downloaded. Negative and scope checks included (see below). |
| Dashboards and reports | 63 | 0 | Admin complaint cards and charts, admin outpass summary, all 26 student dashboards, 7 approvers' pending lists and unread counts all equal database counts. The 30-day CSV report row count equals the database. |
| Real stack (Vite 5173 → API 4000) | 41 | 0 | 26 students and 14 staff sign in through the proxy and their dashboards load; a wrong password is refused. |
| Cleanup | 1 | 0 | Email events restored. |
| **Total** | **456** | **0** | |

Outpass negative and scope checks: past exit, return before exit, more than 90 days ahead, 4th pending request, overlapping dates, another student's request, a student using the approver API, wrong-class or wrong-department mentor, wrong-department HOD, warden before Dean, generating before approval, Dean on a holiday request (409/404), short rejection reason, double approval, approving after a rejection. Mentor, HOD and warden lists hold only their own students.

The first outpass script run stopped on a scripting error after creating the requests and running the approval steps. Its per-step results were not saved; the final status and timeline of every request were then checked in the second run, which is the 62 above.

**Bug found and fixed:**
1. A student who registered by QR lost the class, programme, batch, session and roll number the admin had given them on the roster. Only the text fields were copied to the account. Fixed in `students.repository.js` `createStudent`. Regression test in `academic-hierarchy.test.js`; it fails without the fix and passes with it. None of the 4 existing students was affected. Server suite: 278 pass.

**Not tested:**
- Browser click-through of the portals; the UI is covered by the vitest suites and the build.
- Real SMTP delivery (deliberately suppressed).
- Load and rate-limit behaviour under many users.

### 2026-12-10 — monthly report student summary
- Server `npm test`: 278 pass. New assertions fail on the old code. The Nov and 1–10 Dec reports were rendered from dev data (10 and 11 pages); the PDFs were not inspected visually here (no PDF viewer tooling).
- Report period choice: `periodFor(..., "current")` unit checks plus current-period test email and preview in `reports-analytics.test.js`. Server 278 pass, client 86 pass, build OK.
