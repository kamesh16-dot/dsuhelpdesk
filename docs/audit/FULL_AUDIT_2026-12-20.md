# Full project audit (2026-12-20)

Covers the whole of DSU Hostel360: the server (Express 5 + PostgreSQL), the client (React 19 + Vite), all 10 roles and their portals, every module, every API endpoint, every exported function and every button.

Appendices (generated from the code, not written by hand):

- [Appendix A: API endpoint catalog](appendix-a-api-endpoints.md): all 384 endpoints, with the roles that can reach each one
- [Appendix B: Button and menu inventory](appendix-b-buttons.md): all 373 buttons and menu items, by file, with what each one does
- [Appendix C: Function inventory](appendix-c-functions.md): all 1,414 exported functions and constants, with parameters and line numbers

> **Update, same day: the findings are fixed.** Sections 3 to 8 describe the code as it was when audited. Appendices A–C were not regenerated, so they don't list the delete endpoints and buttons added below.
>
> | Finding | Resolution |
> |---|---|
> | F1 | `keyOf` checks the id and answers 400. The error handler also maps any stray Zod error to 400. |
> | F2 | Only a 401/403 from `/auth/refresh` signs the user out. On page load the session restore retries 3 times (1, 2, 4 s) before giving up. |
> | F3 | The 5-failure lock now applies to the account *from that IP* only: someone else can't lock a student out of their own device. A hard account lock remains at 4× the limit (20 failures from any IPs). |
> | F4 | Forgot-password answers at once for every identifier. The reset is sent in the background. |
> | F5 | An estate manager needs at least one hostel or department, or the new "Covers all hostels and departments" box ticked. |
> | F6 / F7 / F8 | "Outpass Notices" is in the warden sidebar. The two items are now "Academic Departments" and "Maintenance Departments". The mentor sidebar has "Forwarded to HOD". |
> | F9 and dead code (§8) | `AcademicHierarchyPage.jsx`, `GET /outpasses/:id/timeline` and the unused exports are removed. The QR Codes page has a "Generate missing room QR codes" button. |
> | 12-07 open items | The `.env.example` URLs are now `localhost`. Client dev dependencies: `npm audit fix`, 0 vulnerabilities. "Deactivate block" asks for confirmation. The complaints CSV export shows a progress state, reports errors, and warns when rows were left out. `hostel.sql` is untracked and ignored, but it **is still in git history**: rewriting history and resetting any real passwords is left to the owner. |
>
> **Full CRUD.** These records had no delete; each one now has one, on the server and in the UI:
>
> - hostels, rooms, staff, management users, student accounts
> - roster entries, academic departments, food sections (state classifications)
> - outpass types, monthly reports, notifications
>
> The server refuses a delete that would break data, returns 409 with the reason, and the dialog shows that reason. Examples:
>
> - a room with occupants;
> - a hostel that still has rooms;
> - a person with open complaints, assignments or pending approvals;
> - an outpass type that has been used;
> - a person still active ("deactivate first").
>
> People are soft-deleted: they can't sign in, their sessions are revoked, and their history stays. [crud-roundtrip.test.js](../../server/tests/crud-roundtrip.test.js) takes each record type through create → read → update → read → delete → gone against the real database (21 tests).

## 1. Summary

**The project is in good shape.** All automated checks pass:

- every test passes
- lint and build are clean
- there are no production vulnerabilities
- in a probe of 4,973 requests, no role could reach another role's data

This audit found **3 new bugs and 6 smaller issues**. None of them exposes data. **5 items from the 2026-12-07 audit are still open**, 2 of which should be fixed before going live: the committed database dump and the personal URLs in `.env.example`.

| | Result |
|---|---|
| Server tests | **279 / 279 passed** (82 suites, 34 s) |
| Client tests | **86 / 86 passed** (8 files) |
| Client lint (ESLint) | Clean |
| Client build (Vite) | Builds without errors |
| `npm audit`, production dependencies | 0 vulnerabilities (client and server) |
| `npm audit`, client including dev tools | 2 vulnerabilities (1 critical, 1 low): still open from 12-07 |
| Endpoint probe | 4,973 requests, 10 roles, 384 endpoints: **0 access leaks**, 3 server errors (500) from one bug (F1) |
| Buttons | 373 found; 0 broken (every one has a handler, a link or a submit) |
| Exported functions | 1,414; 8 are dead code (§7) |
| Database | 14 migrations, 75 tables |

## 2. How the audit was done

1. **Inventory.** The Express router was loaded with its `use`/`get`/`post`/… calls recorded, which listed all 384 real endpoints (Appendix A). Every `.jsx` file was parsed with Babel to list each button, its label, handler, link target and disabled condition (Appendix B). Every source file was parsed to list exports and find the ones nothing imports (Appendix C, §7).
2. **Automated checks.** Server tests, client tests, lint, build and `npm audit`.
3. **Live probe.** The app was started in-process against the `_test` database with the demo data. The probe signed in as each of the 10 roles and called every endpoint of every portal:
   - **GET requests:** valid, missing, non-numeric and out-of-range ids, plus junk query strings (negative pages, bad dates, SQL-like sort values, unknown statuses).
   - **Writes:** empty, oversized, wrongly typed and NUL-containing bodies.
   - **Cross-role calls:** every role also called every other role's endpoints, to check for access leaks.

   The probe script was deleted afterwards. The development database was not touched.
4. **Code review.** Authentication and sessions, role and scope checks, dynamic SQL (injection), file uploads and signed file links, email HTML escaping, client token storage and the newest commits (academic management, email flow).

**Not covered:** real SMTP delivery, browsers other than headless Chrome, load testing, and production server configuration. Pages were not clicked through in a real browser this time (the 12-07 audit did that for 236 pages); the probe and the code inventory cover the API and the wiring.

## 3. New findings

| # | Sev | Finding | Where | Suggested fix |
|---|---|---|---|---|
| F1 | Low (bug) | **Non-numeric id in Academic Management edit/delete returns 500 instead of 400.** `PATCH`/`DELETE /api/admin/academic/programmes/abc` throws a Zod error outside the validation middleware, and the error handler doesn't recognise Zod errors. Admin-only; no data exposed. | [academic.routes.js:57](../../server/src/modules/academic/academic.routes.js#L57) (`keyOf`), [errorHandler.js](../../server/src/middleware/errorHandler.js) | Validate `:key` in `keyParams` per entity, or map `err.name === 'ZodError'` to 400 in `toApiError`. |
| F2 | Low–Med (bug) | **A brief network failure while the session refreshes signs the user out.** Any failed `/auth/refresh` (timeout, offline, 429, 5xx) clears the token and fires "session expired". Reloading the page while offline also lands on the login page. (Listed as "code only" on 12-07; confirmed still present.) | [http.js:82](../../client/src/api/http.js#L82), [AuthProvider.jsx:16](../../client/src/context/AuthProvider.jsx#L16) | Sign out only when the refresh answers 401/403; for network errors or 5xx, reject that one request and keep the session. |
| F3 | Low (security) | **Anyone can lock a known account.** After 5 wrong passwords the account is locked for 15 minutes (`LOGIN_MAX_ATTEMPTS`, `LOGIN_LOCK_MINUTES`). Register numbers follow a pattern (`22CSE1001`…), so someone could lock students out on purpose. The per-IP limit (10 failures / 15 min) slows this but doesn't stop it from several IPs. | [auth.service.js](../../server/src/modules/auth/auth.service.js) `login`, [env.js:37](../../server/src/config/env.js#L37) | Accept as a known trade-off, or use a soft lock (CAPTCHA or longer delay) instead of a hard lock, and alert admins when many accounts lock at once. |
| F4 | Low (security) | **Forgot-password response time differs for real accounts.** For a real account the server writes to the DB and sends the email before answering. For an unknown one it answers at once. The difference in timing shows whether an account exists. | [auth.service.js:197](../../server/src/modules/auth/auth.service.js#L197) | Send the email without awaiting it (queue it), so both paths take about the same time. |
| F5 | Info (design) | **An estate manager with no hostels or departments set sees everything.** By design ("all when none are set"), but a newly created estate manager account has admin-wide complaint visibility until scopes are added. | [scope.js:11](../../server/src/modules/access/scope.js#L11) | Confirm this is wanted. If not, require at least one scope when creating an estate manager. |
| F6 | Low (UI) | **Warden Notices page has no link to it.** `/warden/outpasses/notifications` is routed and its API works, but nothing in the sidebar, dashboard or notifications links there. The admin side of this module was removed on purpose. | [outpassRoutes.jsx:81](../../client/src/routes/outpassRoutes.jsx#L81) | Remove the route, page and `/api/warden/notifications*`, or add it to the warden sidebar. |
| F7 | Low (UI) | **Two admin sidebar items are both called "Departments".** One is the academic departments (Academic Management), the other the maintenance departments (Setup). With search or a folded sidebar they're easy to confuse. | [navigation.js:226](../../client/src/config/navigation.js#L226), [navigation.js:251](../../client/src/config/navigation.js#L251) | Rename to "Academic Departments" and "Maintenance Departments". |
| F8 | Low (UI) | **The mentor sidebar has no "Forwarded to HOD" item**, though the page exists and the mentor dashboard card links to it. HOD and AD sidebars have theirs. | [navigation.js:288](../../client/src/config/navigation.js#L288) | Add `forwarded: 'Forwarded to HOD'` to the mentor's `approverNav` options. |
| F9 | Low (cleanup) | **One page file and two endpoints are unused:** `AcademicHierarchyPage.jsx` (added in the latest commit and imported nowhere), `POST /api/admin/qr-codes/generate-missing` and `GET /api/outpasses/:id/timeline` (no UI calls them; the timeline already comes with `GET /outpasses/:id`). | [AcademicHierarchyPage.jsx](../../client/src/features/academic/AcademicHierarchyPage.jsx), [rooms.admin.routes.js:36](../../server/src/modules/rooms/rooms.admin.routes.js#L36), [outpass.routes.js:98](../../server/src/modules/outpass/outpass.routes.js#L98) | Delete them, or add a "Generate missing QR codes" button on the QR Codes page. |

## 4. Status of the 2026-12-07 audit

All 13 bugs from 12-07 stay fixed, and their regression tests pass. The open items:

| Item | Status |
|---|---|
| Bug 11: date filters use the database timezone | **Fixed.** Every date filter now uses `dayStartSql`/`dayEndSql` in the institution timezone (complaints, reports, audit log, feedback, login activity, email outbox, outpasses). |
| Bug 9: formulas in CSV exports | **Fixed.** [csv.js](../../client/src/utils/csv.js) prefixes `=`, `+`, `-`, `@`, tab and CR. |
| Bug 10: NUL / out-of-range values return 500 | **Fixed** for Postgres errors (`22003`, `22021`, `22P05`). F1 is a separate cause. |
| **`hostel.sql` committed to git** (a `pg_dump` from the initial commit, with user/session/OTP tables) | **Still open.** Its rows were not inspected. If any are real, remove it from history (`git filter-repo`) and reset the affected passwords. |
| **`.env.example` has a personal ngrok URL and a LAN IP** (`CLIENT_URL`, `APP_PUBLIC_URL`) | **Still open.** Replace with `http://localhost:5173`. |
| Client dev-dependency vulnerabilities (`cross-spawn` critical, `minimatch` low) | **Still open.** Dev tools only, not shipped. `npm audit fix --prefix client`. |
| "Deactivate block" acts on one click | **Still open.** [HostelDetailPage.jsx:186](../../client/src/features/admin/pages/HostelDetailPage.jsx#L186). Use the page's existing `ConfirmDialog`. |
| A brief network failure during refresh signs the user out | **Still open:** F2. |
| Complaints CSV export stops at 5,000 rows | Still capped ([analytics.service.js:286](../../server/src/modules/analytics/analytics.service.js#L286)); not rechecked in the UI. |
| Per-IP rate limits (students on shared Wi-Fi) | Unchanged; see also F3. |

## 5. Security review

| Area | Verdict | Notes |
|---|---|---|
| Sign-in tokens | ✅ Good | Access token kept only in memory. Refresh token in an `httpOnly`, `SameSite=strict` cookie limited to `/api/auth`. JWT pinned to HS256 with issuer and audience. Every request re-checks that the session is still live in the DB, so logout and deactivation take effect at once. |
| Refresh rotation | ✅ Good | The refresh token is replaced on every use. A reused old token revokes the session; a 60 s grace window covers two tabs refreshing at once. |
| Passwords | ✅ Good | bcrypt. Login takes the same time whether or not the user exists. Reset links are hashed, used once, expire, carry the token in the URL `#` part, and revoke every session. Changing the password signs out other devices. |
| Registration codes | ✅ Good | An attempt is used up before the code is checked (parallel guesses can't exceed the limit); resends are capped with a cooldown; hourly limit per register number. `DEV_SHOW_OTP` is refused in production. |
| Production config check | ✅ Good | Refuses to start with the example JWT secret, `COOKIE_SECURE=false` or `DEV_SHOW_OTP=true`. |
| Role checks | ✅ Good | Roles are checked at the router for each portal, then narrowed per route. In the probe no role reached another portal's endpoints (0 leaks in 4,973 requests). |
| Data scope | ✅ Good | `access/scope.js` filters every console query and re-checks every action. Out-of-scope ids return 404, so they can't be probed. Outpass lists, counts and exports all go through one `baseQuery`. See F5. |
| SQL injection | ✅ Good | All values are parameters (`add()` / `$n`). Sort columns, report dimensions and time steps come from fixed lists; page sizes are clamped numbers. No user input is pasted into SQL. |
| Uploads | ✅ Good | Held in memory with size, count and part limits. The real type is read from the file's first bytes (magic numbers), not trusted from the client. |
| Protected files | ✅ Good | HMAC-signed, expiring links compared in constant time; `nosniff`, private caching. |
| Email HTML | ✅ Good | All user text is escaped in templates, monthly and analytics emails. |
| Browser security | ✅ Good | No `dangerouslySetInnerHTML` or `eval`; `localStorage` only holds UI preferences. Helmet sets security headers, including a content security policy. CORS only allows listed origins. API responses are `no-store`. |
| Account lockout / forgot-password timing | ⚠️ | F3, F4 |
| Secrets in repo | ⚠️ | `hostel.sql`, `.env.example` (§4) |

## 6. Modules

### 6.1 Server modules (`server/src/modules/`)

| Module | Purpose | Files · lines · exports | Main functions |
|---|---|---|---|
| **auth** | Sign in/out, session refresh, change/forgot/reset password, login attempt log | 6 · 546 · 33 | `login`, `refresh`, `logout`, `changePassword`, `requestPasswordReset`, `resetPassword`, `startSession`, `listLoginAttempts` |
| **users** | User profile and login look-up | 3 · 257 · 12 | `getUserProfile`, `findLoginCandidate`, `recordFailedLogin`, `updatePassword` |
| **registration** | QR self-registration with email code | 6 · 519 · 32 | `resolveQrCode`, `resolveHostelQrCode`, `startRegistration`, `resendCode`, `completeRegistration`, `assertMatchesRegistry` |
| **qr-codes** | QR token look-up, room choices, scan log | 2 · 164 · 12 | `findByTokenWithRoom`, `hostelRoomChoices`, `resolvePlacement` |
| **complaints** | Complaint lifecycle: student submission, console actions, staff work, photos, workflow rules, routing to departments | 18 · 2,643 · 140 | `createStudentComplaint`, `review`, `forward`, `assign`, `accept`, `start`, `complete`, `approve`, `requestRework`, `closeComplaint`, `reject`, `cancel`, `escalate`, `reopenByStudent`, `reopenByAdmin`, `confirmResolution`, `submitFeedback`, `uploadCompletionPhotos`, `assertTransition`, `availableActions`, `routeNewComplaint` |
| **categories** | Complaint categories and problems (ordering, active state) | 5 · 484 · 29 | `listCatalogue`, `createCategory`, `reorderCategories`, `createProblem`, `reorderProblems` |
| **departments** | Maintenance departments, default supervisors, state classifications | 1 · 244 · 7 | `createDepartment`, `deleteDepartment` (refuses to widen access), `createStateClassification` |
| **staff** | Maintenance staff accounts and performance | 5 · 470 · 28 | `listStaff`, `createStaff`, `updateStaff`, `setStaffStatus`, `resetStaffPassword`, `staffPerformance` |
| **management** | Management users (all console and academic roles), supervisors, student lifecycle endpoints, email outbox | 4 · 807 · 64 | `listUsers`, `createUser`, `nextEmployeeCode`, `setUserStatus`, `resetUserPassword`, `listSupervisors` |
| **access** | Data scope per role | 1 · 96 · 6 | `loadScope`, `complaintScopeSql`, `studentScopeSql`, `assertComplaintInScope` |
| **hostels** | Hostels, blocks, floors, hostel QR codes | 5 · 703 · 47 | `createHostel`, `setHostelStatus`, `createBlock`, `deleteBlock`, `createFloor`, `regenerateHostelQr` |
| **rooms** | Rooms, bulk create, assign/transfer/vacate, room QR codes | 6 · 649 · 44 | `createRoomsInBulk`, `assignStudent`, `transferStudent`, `vacateStudent`, `regenerateQr`, `generateMissingQrCodes` |
| **students** | Student directory, roster (not yet registered), add/edit, lifecycle (deactivate, suspend, graduation), exports | 10 · 1,741 · 46 | `listDirectory`, `createStudent`, `updateRosterStudent`, `deactivateStudent`, `bulkDeactivate`, `recommendDeactivation`, `decideDeactivationRequest`, `runGraduationCheck`, `exportStudentReport` |
| **student-import** | Excel/CSV bulk import: upload, sheet, column mapping, validation, corrections, import, retry, rollback | 8 · 2,363 · 70 | `createSession`, `selectSheet`, `autoMap`, `saveMapping`, `validateSession`, `updateRow`, `confirmImport`, `rollbackImport`, `buildTemplate` |
| **academic** | Schools, programmes, departments, batches, sessions, classes, class mentors, student allocation, promotion | 7 · 982 · 25 | `listEntries`, `saveEntry`, `removeEntry`, `createClassRange`, `setClassMentor`, `allocateStudents`, `previewPromotion`, `runPromotion`, `academicSummary` |
| **outpass** | DSU GatePass: applications, dynamic approval route (Mentor → HOD → AD → Dean → Warden), emergency approval, PDF pass, calendar, policy, reports, audit | 16 · 2,848 · 140 | `saveApplication`, `previewWorkflow`, `buildWorkflow`, `assertCanDecide`, `decide`, `cancel`, `revoke`, `reassign`, `expireOutpasses`, `generateDocument`, `listOutpasses`, `dashboard`, `buildReport`, `saveRule` |
| **analytics** | Reports & Analytics: KPIs, 6 report pages, PDF, report queue, schedules, email delivery, retention | 8 · 2,819 · 62 | `getDashboard`, `getComplaintReport`, `getHostelReport`, `getStaffReport`, `getStudentAnalytics`, `renderReportPdf`, `requestReport`, `runDueSchedules`, `processDeliveryQueue` |
| **reports / monthly-reports** | Original reports page; monthly report with PDF/CSV and recipients | 6 · 1,307 · 26 | `getReport`, `generateManualReport`, `runScheduledReport`, `queueReportEmail`, `reportToPdf` |
| **dashboard / admin-insights** | Admin and console dashboards; feedback, audit log, settings endpoints | 5 · 533 · 19 | `getAdminDashboard`, `getManageDashboard` |
| **notifications / email-deliveries** | In-app notifications, email outbox and retry | 5 · 733 · 24 | `notifyUsers`, `complaintEvent`, `markAllRead`, `retryFailedEmailDeliveries` |
| **settings / audit / feedback / files / health / admins** | System settings, admin audit trail, feedback list, signed file links, health check | 10 · 559 · 34 | `getSetting`, `updateSettings`, `recordAdminAction`, `complaintImage` |

**Background jobs** ([scheduler.js](../../server/src/jobs/scheduler.js), every 5 min, one instance at a time via an advisory lock): overdue alerts, auto-close, graduation check, monthly report, report delivery, analytics schedules / queue / deliveries / retention, student-import upkeep, outpass expiry, outpass report scheduling and sending (13 jobs).

### 6.2 Client features (`client/src/features/`)

| Feature | Files · lines | Pages |
|---|---|---|
| auth | 4 · 409 | Login, Forgot password, Reset password, Change password (first sign-in) |
| registration | 10 · 1,019 | Hostel QR register (choose room), Room QR register (fixed room), code step, link room for signed-in students |
| student | 13 · 1,435 | Dashboard, Raise complaint, Submitted, My complaints / History, Complaint detail, Track, Feedback |
| staff | 3 · 431 | Dashboard, Assigned / In progress / Completed, Complaint detail |
| admin | 49 · 8,685 | Dashboard, Complaints + detail, Staff + detail, Students + detail + roster + import wizard + import history, Hostels + detail, Rooms + detail, QR codes, Categories, Departments, Users, Feedback, Reports, Monthly reports, Email outbox, Deactivation requests, Login activity, Audit log, Settings |
| manage | 1 · 228 | Console dashboard (warden, estate manager, supervisor) |
| reports | 16 · 1,961 | Analytics dashboard, Complaint / Hostel / Maintenance / Staff / Feedback / Student reports, Report history, Email report settings |
| outpass | 27 · 2,666 | Outpass dashboard (per role), Apply / edit, Track, Generate, Lists (pending, emergency, approved, rejected, forwarded, history, valid), Detail, Students, Reports, Dean departments & analytics, admin dashboard, Assignments, Policies, Schedules, Audit, University calendar |
| academic | 9 · 1,091 | Academic dashboard, master lists (schools, programmes, departments, batches, sessions, classes), Class detail, Student allocation, Promotion |
| account / notifications / errors | 9 · 627 | Profile (edit mobile, change password), Notifications, 403, 404 |

## 7. Portals: pages, navigation and buttons

Every route in [router.jsx](../../client/src/routes/router.jsx) and [outpassRoutes.jsx](../../client/src/routes/outpassRoutes.jsx) was matched against the sidebar ([navigation.js](../../client/src/config/navigation.js)) and against links inside pages. Each sidebar link goes to a real route. Each page is reachable from the sidebar or from a link inside another page, with two exceptions: F6 (Warden Notices) and the old addresses kept as redirects (`/hierarchy`, `/academic-hierarchy`, `/outpasses/warden-notifications`, `/academic-structure`). The main buttons per page are below; the full list, with line numbers and handlers, is in Appendix B.

### Student (`/student`)
| Page | Main buttons / actions |
|---|---|
| Dashboard | Raise complaint · View all · My profile |
| Raise Complaint | category and problem pickers · priority · photo upload / remove · Submit · Cancel |
| Complaint Submitted | Copy ticket id · Track complaint · Raise another · Back to dashboard |
| My Complaints / History | filters · open row |
| Complaint detail | **Yes, it's fixed** (confirm) · **Not fixed? Reopen** (reason dialog) · feedback stars + comment · photo viewer |
| Track Complaint | Track complaint (by ticket id) |
| Outpass: Dashboard / Apply / Applications / Tracking / Approved / Generate / History / Detail | Apply Outpass · Save draft · Submit application · Delete draft · Edit draft · Cancel application · Apply again · Generate Outpass · Download / Print Outpass |
| Notifications · Feedback · Profile | Mark all as read · Edit mobile · Change password |

### Maintenance staff (`/staff`)
| Page | Main buttons / actions |
|---|---|
| Dashboard · Assigned · In progress · Completed | View all · open row |
| Complaint detail | **Accept complaint** · **Start work** · Upload photo · Add remark · **Mark completed** |
| My Performance | filters (no hostel or staff filter; no PDF export) |

### Admin (`/admin`)
| Area | Pages and main buttons |
|---|---|
| Complaints | List (filters, **Export CSV**) · Detail: **Mark under review · Forward · Assign · Verify work · Request rework · Close · Change priority · Escalate · Reopen · Reject · Cancel** · Add remark |
| Reports | Reports (CSV) · Monthly reports (Preview, Generate, PDF/CSV, Add/Edit/Remove recipient, Retry delivery) · Analytics (7 pages + Email report settings: Save settings, Preview, Download sample, Send test email, Send report now, Save rules) · Report history (View, Resend, Delete) |
| Outpass | Dashboard (Show students) · 10 list views (Approve/Reject/Download/View) · Detail (Reassign approval, Revoke outpass) · Policies (Save policy, Add/Edit type) · University calendar (month nav, Add/Edit/Remove entry) · Reports · Scheduled emails (Add/Edit/Delete) · Audit history |
| Faculty | Mentors / HODs / ADs / Deans / Wardens (Add, Edit, Reset password, Deactivate) · Faculty assignments (Assign, Change, End) |
| Academic | Dashboard · Schools / Programmes / Departments / Batches / Sessions / Classes (Add, Add classes A1–A7…, Edit, Remove) · Class detail (Remove mentor, Add existing students, Import Excel, Add new student, Remove from class) · Staff allocation · Student allocation (Apply, Clear selection) · Promotion (Preview, Apply) |
| People | Management users · Maintenance staff (Add staff, Edit, Reset password) · Students (Add student, Bulk import, Export, column picker) · Student detail (Edit details, Transfer, Vacate, Edit academic record, Suspend / Lift suspension, Deactivate / Reactivate) · Import wizard (Upload, Use this sheet, Accept suggestion, Save mapping and validate, Save/Undo corrections, Import students, Retry failed rows, Roll back, Cancel import, Error report / Summary CSV) · Deactivation requests (Approve, Reject) |
| Setup | Hostels (Add hostel) · Hostel detail (Edit, Add block, Add a floor, Add rooms, Activate/Deactivate block ⚠ no confirm, Delete, QR: Generate / Download / Print / Regenerate) · Rooms + Room detail (Edit room, Assign student, Transfer, Vacate) · QR codes (Print all) · Categories (New category, Add problem, switches, reorder) · Departments (Add department, Add section, Edit, Delete) |
| Insights / Account | Feedback · Email outbox (Retry, Retry all failed) · Login activity · Audit log · Settings (Save settings) · Notifications · Profile |

### Warden (`/warden`)
Console dashboard · Hostel complaints (list + detail; may review, forward, close, reject, escalate, change priority, remark; may **not** assign or verify, as the workflow refuses) · Analytics (7 pages incl. Student Analytics) · Students + detail (read-only; **Recommend deactivation**) · Warden outpass dashboard · Outpass requests / Emergency / Approved / Rejected / Valid (cards) · **Approve / Reject** (final stage) · Student outpass history · Hostel reports.

### Estate manager (`/estate`) and Supervisor (`/supervisor`)
Console dashboard · Complaints (list + detail, limited to their scope) · Analytics (6 pages, no Student Analytics). The estate manager may forward and verify but not assign; the supervisor may assign their own staff, verify and request rework (see the `TRANSITIONS` table in [workflow.js](../../server/src/modules/complaints/workflow.js)).

### Mentor / HOD / AD / Dean (`/mentor`, `/hod`, `/ad`, `/dean`)
Dashboard · Students · Pending · Emergency · Approved · Rejected · Forwarded (HOD, AD; mentor via dashboard card only, F8) · Approval history · Reports · Detail with **Approve / Reject** (reason required for reject; emergency needs remarks). Dean also has All Departments and Analytics. No access to complaints.

## 8. Dead code

Exported, but used nowhere (not even in their own file):

| Item | Where |
|---|---|
| `queryOne` | [db.js:36](../../server/src/config/db.js#L36) |
| `ALL_ROLES` | [constants/roles.js:20](../../server/src/constants/roles.js#L20) |
| `startOverdueMonitor` (replaced by the scheduler) | [overdueMonitor.js:44](../../server/src/jobs/overdueMonitor.js#L44) |
| `addAdminRemark` | [complaintActions.service.js:325](../../server/src/modules/complaints/complaintActions.service.js#L325) |
| `findStudentComplaint` | [complaints.repository.js:122](../../server/src/modules/complaints/complaints.repository.js#L122) |
| `ACCOUNT_STATUSES` | [students.lifecycle.service.js:25](../../server/src/modules/students/students.lifecycle.service.js#L25) |
| `isConsoleRole` | [client constants/roles.js:20](../../client/src/constants/roles.js#L20) |
| `clearAnalyticsCache` (tests only) | [analytics.service.js:544](../../server/src/modules/analytics/analytics.service.js#L544) |
| `AcademicHierarchyPage.jsx` (whole file) | F9 |

Another 69 exports are used only inside their own file; they could be made private, but that's optional.

## 9. Smaller observations

- **Bundle size:** the charts chunk (`recharts`) is 413 kB (118 kB gzipped) and the main chunk 479 kB (152 kB gzipped). Pages already load per route; only chart pages download the charts chunk.
- **The CopyButton fallback** uses `document.execCommand('copy')` on plain-HTTP origins. This is deprecated but still works; fine for LAN testing.
- **Documentation:** this repo has many overlapping status files (`AUDIT_REPORT.md`, `TEST_REPORT.md`, `CHECKLIST.md`, `PROGRESS.md`, `docs/outpass/AUDIT.md`…). Consider pointing them to one index.

## 10. Recommended order of work

1. Before going live: deal with `hostel.sql` and `.env.example` (§4).
2. F2 (stop signing users out on network errors) and F1 (400 instead of 500).
3. Confirmation dialog for "Deactivate block"; F7 and F8 (sidebar labels and the missing link).
4. Decide F3, F4 and F5 (security trade-offs).
5. Cleanup: F6, F9, §8, `npm audit fix --prefix client`.
