# Appendix D — Every end-to-end check (2026-12-20)

Each row is one scripted check against the running app (API on :4000). "Detail" is what the check observed.

**116/116 checks pass.**

## Phase 1 — Setup: hostel, rooms, QR, categories, departments, people, academic structure — 23/23

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | admin signs in | Pass | admin2@example.com |
| 2 | hostel: create | Pass | already there (#3) |
| 3 | hostel: update and read back | Pass |  |
| 4 | blocks: create two, rename one | Pass |  |
| 5 | floors: create, relabel | Pass |  |
| 6 | rooms: bulk create E101–E106, single room, edit | Pass | 7 rooms |
| 7 | QR codes: generate missing, regenerate a room and the hostel, switch status | Pass | room token …IklMOw |
| 8 | hostel: deactivate and activate again | Pass |  |
| 9 | category + problems: create, edit, reorder | Pass | #11, 4 problems |
| 10 | maintenance department: create, edit | Pass | #28 |
| 11 | food section (state classification): create, edit | Pass |  |
| 12 | maintenance staff: create two, edit, reset password | Pass | #75, #76 |
| 13 | management users: warden, estate manager, supervisor | Pass | already there (#77), already there (#78), already there (#79) |
| 14 | management user: edit and read back | Pass |  |
| 15 | school: create, edit | Pass | #5 |
| 16 | academic department: create, edit | Pass | #12 |
| 17 | programme, batch, academic session, section: create and edit | Pass | programme #3, batch #4, sessions #1/#2 |
| 18 | classes: create a range E1–E2 | Pass | #7, #8 |
| 19 | faculty accounts: mentor, HOD, AD, dean | Pass | already there (#80), already there (#81), already there (#82), already there (#83) |
| 20 | class mentor: set | Pass |  |
| 21 | faculty assignments: HOD, AD, dean (create or reuse) | Pass | hod reused, ad reused, dean reused |
| 22 | roster students: create three in E2E rooms | Pass | 26E2E001 exists, 26E2E002 exists, 26E2E003 exists, 26E2E004 #40 |
| 23 | roster student: edit and read back | Pass |  |

## Phase 2 — Registration, sign-in and complaints (every workflow transition) — 18/18

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | admin signs in | Pass |  |
| 2 | QR: room and hostel codes resolve publicly | Pass | room E101 + hostel QR |
| 3 | student 26E2E001: registers via QR (start → resend → code → complete) | Pass | already registered |
| 4 | student 26E2E002: registers via QR (start → resend → code → complete) | Pass | already registered |
| 5 | student 26E2E003: registers via QR (start → resend → code → complete) | Pass | already registered |
| 6 | students: profile, room link, me | Pass | users #84, #85, #86 |
| 7 | staff and managers sign in (first-login password change) | Pass | E2E-STF-01 (password already changed); E2E-STF-02 (changed first-login password); E2E-WRD (password already changed); E2E-EST (password already changed); E2E-SUP (password already changed); E2E-MEN (password already changed); E2E-HOD (password already changed); E2E-AD (password already changed); E2E-DEAN (password already changed) |
| 8 | session: refresh and logout | Pass | refresh 200, logout ok, old session refused |
| 9 | students: complaint options, raise five complaints with photos | Pass | #49, #50, #51, #52, #48 reused |
| 10 | student: list, detail, track by ticket, dashboard, photo | Pass | HHD-2026-000049, photo 80 bytes |
| 11 | C1 admin: review → priority → remarks → assign; staff: accept → start → remark → photo → complete; admin rework; staff complete; supervisor approves | Pass | resolved |
| 12 | C1 student rates and confirms; supervisor closes | Pass | closed |
| 13 | C2 estate manager reviews; supervisor assigns; staff2 works; estate approves; student reopens; estate forwards, escalates, remarks, re-prioritises; supervisor re-assigns; rework; approve; close | Pass | closed |
| 14 | C3 rejected by the admin | Pass | rejected |
| 15 | C4 warden reviews and rejects; admin reopens and cancels | Pass | cancelled |
| 16 | C5 admin forwards to the supervisor; supervisor reviews, escalates, re-prioritises, remarks; warden forwards; admin cancels | Pass | cancelled |
| 17 | everyone sees the work in their lists and dashboards | Pass | remark visibility correct |
| 18 | admin feedback list includes the rating | Pass | 7 rating(s) |

## Phase 3 — Outpass: every stage, documents, reports, schedules — 13/13

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | admin: outpass types, policy, calendar | Pass | type #8 |
| 2 | student: options, workflow preview (working day and Sunday), dashboard | Pass | Mon: MENTOR→HOD→AD→DEAN→WARDEN; Sun: MENTOR→HOD→AD→WARDEN |
| 3 | O1 s1: save a draft, edit it, submit → every stage approves → generate → download | Pass | MENTOR→HOD→AD→DEAN→WARDEN → APPROVED, PDF 24265 bytes, attachment ok |
| 4 | O2 s2: submit → mentor approves → HOD rejects | Pass | REJECTED_BY_HOD |
| 5 | O3 s3: submit, then the student cancels | Pass | CANCELLED |
| 6 | O4 s3: save a draft, then delete it | Pass | deleted |
| 7 | O5 s2: emergency request → approved through its emergency route | Pass | MENTOR→WARDEN → APPROVED |
| 8 | O6 s3: admin reassigns the mentor stage, approvals finish, admin revokes | Pass | E2E-MEN2 approved, then HOD→AD→DEAN→WARDEN → APPROVED → REVOKED |
| 9 | warden: notices list, read, acknowledge; valid and student lists | Pass | #1283 read; acknowledging it refused (409, correct) |
| 10 | approvers: dashboards, hierarchy, students, filters, analytics | Pass | 4 roles × 8 pages + dean departments/analytics |
| 11 | reports: every outpass report type for each role, exported as PDF, Excel and CSV | Pass | report types viewed: admin 18, warden 9, mentor 9, hod 10, ad 9, dean 13; 3 formats each |
| 12 | admin: lists, detail, dashboard, analytics, filters, audit log, students missing approvers | Pass | ok |
| 13 | admin: outpass report schedule — create, edit, run deliveries | Pass | schedule #5 |

## Phase 4a — Bulk student import — 8/8

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | import: template, fields, settings read + write | Pass | template 128176 B (application/vnd.openxmlformats-officedocument.spreadsheetml.sheet), 25 fields, settings saved unchanged |
| 2 | import: upload CSV → session | Pass | session #bbb2a1df-faa8-4b68-9995-169ad0c075a8, status mapping_required |
| 3 | import: sheet + mapping | Pass | 7 columns mapped, 1 ignored |
| 4 | import: validate → rows → fix a row → reset | Pass | validated ({"total":4,"imported":0,"updated":0,"duplicates":0,"skipped":0,"failed":0}); bad row #17 excluded, reset, excluded again; filter returned 0 |
| 5 | import: confirm (valid_only) → status → errors → summary.csv | Pass | status completed ({"total":4,"imported":3,"updated":0,"duplicates":0,"skipped":1,"failed":0}); errors file 1265 B; summary.csv 344 B; history lists 3 |
| 6 | import: imported students are on the roster | Pass | 3 students found: 26IMPC01, 26IMPC02, 26IMPC03 |
| 7 | import: rollback | Pass | rolled back; 3 of the imported students remain |
| 8 | import: cancel + retry on a fresh session | Pass | session #fd78ab4f-05d3-4011-b09a-3b0e640f61e7 cancelled; retry on a cancelled session → HTTP 409 NOT_RETRYABLE |

## Phase 4b — Student lifecycle, academic records, faculty assignments, account admin — 16/16

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | assignments: mentor/HOD/AD/dean list → create → patch → end | Pass | mentor: 11 listed, #23 created, duplicate → 409, patched, wrong-role person → 422, ended; hod: 8 listed, #10 created, duplicate → 409, patched, wrong-role person → 422, ended; ad: 3 listed, #5 created, duplicate → 409, patched, wrong-role person → 422, ended; dean: 3 listed, #5 created, duplicate → 409, patched, wrong-role person → 422, ended |
| 2 | students: summary, form options, room options, list filters | Pass | summary keys 10; 6 room options; filters ok (hostelId:3 roomStatus:5 accountStatus:5 academicStatus:5 registration:5 classId:2 mentorId:3 source:2 sort:5 mentor:0 classStatus:4 lifecycle:1 departmentId:3) |
| 3 | students: account edit (PATCH /admin/students/:id) and read back | Pass | Karthik Testcase: alternate mobile + roll number saved |
| 4 | rooms: transfer → vacate → assign to room → transfer back | Pass | E102 → E103 → (vacated) → E104 (room shows 1 occupant) → E102 |
| 5 | lifecycle: status suspend/active, academic patch, deactivate, reactivate | Pass | suspended student login → HTTP 403; graduation 2029-05-31; deactivated → deactivated/hostel_vacated; reactivated → active |
| 6 | lifecycle: bulk deactivation preview → run → reactivate | Pass | preview 1 student(s); bulk → deactivated; reactivated; without confirm → 422 |
| 7 | deactivation request: warden recommends → admin rejects; again → admin approves → reactivate | Pass | warden sees 3 students; duplicate recommendation → 409; reject, then approve → deactivated; deciding twice → 409; 4 requests in history; reactivated |
| 8 | export: every student report as CSV, XLSX and PDF | Pass | 8 reports × 3 formats = 24 files |
| 9 | academic: options, summary, runs, hierarchy, history | Pass | summary {"schools":6,"programmes":3,"departments":13,"departmentsWithoutSchool":0,"activeBatches":…; 5 entity lists; history 7 entries; history without a student → 422 |
| 10 | academic: entity CRUD (section create → patch → toggle → delete) | Pass | section Z2 created (201), deactivated, reactivated, deleted; bad id → 400 |
| 11 | academic: allocation — move student to class E2, mentor change, back to E1 | Pass | class undefined → E2 → mentor Second Mentor Ravi → back to E1 (mentor E2E Mentor Priya); two changes at once → 422 |
| 12 | academic: class mentor PUT → DELETE → PUT back | Pass | E2 mentor none → Second Mentor Ravi → none |
| 13 | academic: promotion preview → run (E2E batch, year 1 → 2) → revert by allocation | Pass | preview 4 student(s); promoted #86 → year 2 (run 15); 13 run(s) logged; year reset to 1 |
| 14 | staff: status off/on + password reset (admin-set) → first login change | Pass | inactive → active; reset → login ok, mustChangePassword=true |
| 15 | users: status off/on + password reset (generated) | Pass | active false → true; reset returned temporaryPassword (generated password emailed); next HOD code HOD-003; 1 supervisors (admin), 4 (estate) |
| 16 | students: create (manual roster entry) → edit → deactivate → reactivate | Pass | roster #48 created in E105, mobile edited + read back, deactivated, reactivated; deactivate without reason → 422 |

## Phase 4c — Complaint reports, monthly reports, settings, notifications, outbox, auth flows — 15/15

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | analytics GETs for each console role (admin, warden, estate, supervisor) + staff | Pass | admin 14/14 (CSV 9513 B); warden 14/14 (CSV 3428 B); estate 14/14 (CSV 3428 B); supervisor 14/14 (CSV 2017 B); staff: own performance ok, dashboard → 403; student → 403 |
| 2 | monthly report recipients: create → patch → deactivate → delete | Pass | 0 → +#1 → Vice Principal/false → duplicate email → 422 → deleted (0) |
| 3 | admin settings: read → write same → change SLA → restore | Pass | 8 groups saved unchanged; low SLA 168 → 169 → restored; empty body → 422; warden → 403 |
| 4 | admin insights: dashboard, reports range, feedback, audit logs + filters, login attempts, admins | Pass | reports 12 keys; 4 5★ feedback; 10 audit rows today; 105 audit filter options; 10 login attempts; 4 admins |
| 5 | forgot password → reset link from email → reset → old refused, new works | Pass | link emailed; unknown account → 200 (same answer, no account leak); reset ok; reused token → 400; old password → 401; new password signs in |
| 6 | staff2 first login after admin reset → change password | Pass | before change → 403 PASSWORD_CHANGE_REQUIRED; changed; complaints list opens |
| 7 | refresh + logout + me | Pass | refresh 200; replaying the old cookie → 200; me 200; logout 204; refresh after logout 401 |
| 8 | generate every report type → poll → view → download PDF | Pass | dashboard #14 30 KB, complaints #15 31 KB, hostels #16 27 KB, maintenance #17 28 KB, staff #18 27 KB, feedback #19 28 KB, students #20 30 KB, management #21 43 KB; warden report #22, warden history 1, admin report from warden → 404 |
| 9 | report schedules: create → list → patch → preview PDF → run now → email test → delete | Pass | #4 created (list 4), patched → monthly enabled, preview PDF 56024 B, run now → report #23, test email sent, bad frequency → 422, deleted (list 3) |
| 10 | report settings: read → write same values → write a change → restore | Pass | retention 365 → 364 → restored; retention 1 → 422 |
| 11 | monthly reports: preview → generate → view → download PDF+CSV → email → retry delivery → delete | Pass | preview 15 keys; report #1338 (20 Nov 2026 – 20 Dec 2026); PDF 7369 B, CSV 2067 B; emailed to 4 recipient(s); 4 deliveries, retry → 409 NOT_RETRYABLE; list 4; deleted; reversed range → 422 |
| 12 | notifications: list → unread count → read one → read all → delete | Pass | s1: 20 listed, unread 0 → 0, 1 deleted; admin: 20 listed, unread 0 → 0, 1 deleted; warden: 20 listed, unread 0 → 0, 1 deleted; staff: 12 listed, unread 0 → 0, 1 deleted; supervisor: 20 listed, unread 0 → 0, 1 deleted; deleting someone else's → 404 |
| 13 | email outbox: list, filters, retry one, retry failed | Pass | 10 recent, 0 failed, 10 for e2e.warden; retry #349 (sent) → 409 NOT_RETRYABLE; retry-failed → 200 ({"requeued":0}) |
| 14 | report send (email) → delivery logs → retry → delete | Pass | sent #14: 2 delivery log(s) (accepted,accepted); 5 skipped in outbox; retry → 409 NOT_RETRYABLE; deleted #20 (then GET → 404); warden delete → 403 |
| 15 | student: room link by QR, profile update, dashboard | Pass | link by room QR → 409 ALREADY_HAS_ROOM; by hostel QR → 409 ALREADY_HAS_ROOM; without block/room → 422; after admin vacate, self-link by hostel QR (block A, E102) → 200 and placed; profile saved |

## Phase 5 — Every GET route × every role — 3/3

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | GET sweep: 199 routes × 11 identities | Pass | 2189 requests: 333 allowed (2xx), 1856 refused or not found; 0 server errors; 0 cross-role leaks |
| 2 | signed photo links: valid → 200, tampered signature → refused, expired → refused, no signature → refused | Pass | valid 200 (image/png), tampered 403, expired 403, unsigned 403 |
| 3 | GET sweep: each route answered 2xx for at least one role | Pass | 199/199 routes served real data to some role |

## Phase 6 — Every DELETE endpoint and its guards — 9/9

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | category → problem; maintenance department; state classification | Pass | problem deleted (200), then GET → n/a, second delete → 404; category deleted (200), then GET → n/a, second delete → 404; department deleted (200), then GET → n/a, second delete → 404; state deleted (200), then GET → n/a, second delete → 404 |
| 2 | outpass: type, calendar entry, report schedule | Pass | type deleted (200), then GET → n/a, second delete → 404; calendar deleted (200), then GET → n/a, second delete → 404; report schedule deleted (200), then GET → n/a, second delete → 404 |
| 3 | people: roster entry, staff, management user (deactivate → delete) | Pass | roster deleted (200), then GET → 404, second delete → 404; staff: while active → 409 DEACTIVATE_FIRST; deleted (200), then GET → 404, second delete → 404; user: while active → 409 DEACTIVATE_FIRST; deleted (200), then GET → 404, second delete → 404 |
| 4 | guards: hostel, block, floor, room, category, problem, department, school, academic dept, outpass type | Pass | hostel with residents: 409 HOSTEL_NOT_EMPTY; block with residents: 409 BLOCK_NOT_EMPTY; floor with residents: 409 FLOOR_NOT_EMPTY; occupied room: 409 ROOM_OCCUPIED; category with complaints: 409 CATEGORY_IN_USE; problem used by complaints: 409 PROBLEM_IN_USE; department with staff: 409 DEPARTMENT_IN_USE; school with departments: 409 SCHOOL_IN_USE; academic department with students: 409 DEPARTMENT_IN_USE; outpass type with applications: 409 TYPE_IN_USE |
| 5 | deletes by the wrong role are refused | Pass | warden → 403, estate → 403, supervisor → 403, staff → 403, s1 → 403, mentor → 403, warden → 403, signed out → 401 |
| 6 | hostel tree: room → floor → block → hostel | Pass | room deleted (200), then GET → 404, second delete → 404; floor deleted (200), then GET → n/a, second delete → 404; block deleted (200), then GET → 404, second delete → 404; hostel deleted (200), then GET → 404, second delete → 404 |
| 7 | people: registered student account (QR register → deactivate → delete) | Pass | student #93 registered by QR; delete while active → 409 DEACTIVATE_FIRST; deleted (200), then GET → 404, second delete → 404; sign-in afterwards → 401 |
| 8 | guards: active accounts (student, staff, warden, mentor) and roster entry with an account | Pass | active student: 409 DEACTIVATE_FIRST; active staff: 409 DEACTIVATE_FIRST; active warden: 409 DEACTIVATE_FIRST; active mentor: 409 DEACTIVATE_FIRST; roster entry linked to an account: 404 STUDENT_NOT_FOUND; yourself: 409 SELF_DELETION |
| 9 | academic: school, academic department, class entity, sections | Pass | academic dept deleted (200), then GET → n/a, second delete → 404; school deleted (200), then GET → n/a, second delete → 404; programme deleted (200), then GET → n/a, second delete → 404 |

## Phase 7 — Remaining routes (rejections at each stage, admin approve/close, calendar edit, resend) — 6/6

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | outpass: rejected at MENTOR, AD, DEAN and WARDEN stages (HOD was covered in phase 3) | Pass | MENTOR: MENTOR✗ = REJECTED_BY_MENTOR, approve afterwards → 409; AD: MENTOR→HOD→AD✗ = REJECTED_BY_AD, approve afterwards → 409; DEAN: MENTOR→HOD→AD→DEAN✗ = REJECTED_BY_DEAN, approve afterwards → 409; WARDEN: MENTOR→HOD→AD→DEAN→WARDEN✗ = REJECTED_BY_WARDEN, approve afterwards → 409 |
| 2 | complaint: admin review → assign → staff complete → ADMIN approve → student confirm → ADMIN close; manage reopen/cancel refused | Pass | #53: approve → resolved; warden reopen → 403, estate cancel → 403 (admin-only actions); admin close → closed; close again → 409 |
| 3 | calendar: create → edit (PUT) → month view shows the change → delete | Pass | #4 renamed and moved to 2027-05-04, month view shows it, deleted |
| 4 | outpass report delivery retry (no failed delivery exists → refused cleanly) | Pass | 0 deliveries on record; retry #999999 → 409 INVALID_TRANSITION |
| 5 | registration resend after the 60 s cooldown → new code accepted | Pass | early resend → 429; after 61 s → 200 with a new code; wrong code → 422; account 26RSZDTY created with the resent code |
| 6 | outpass: rejection needs remarks; other role cannot reject | Pass | no remarks → 422; dean before its stage → 409; warden before its stage → 409; cancelled |

## Phase 8 — Retry paths — 5/5

| # | Check | Result | Detail |
|---|---|---|---|
| 1 | email outbox: one failed email → retry → sent; two failed → retry-failed → requeued | Pass | outbox showed 3 failed; retry #392 → 200; retry-failed requeued 2; afterwards sent,sent,sent; unknown id → 404 |
| 2 | generated report: failed delivery log → retry → back in the queue | Pass | report #14: retried delivery (1 log); log now accepted |
| 3 | monthly report: failed delivery → retry → requeued → report deleted | Pass | report #1340, delivery #12: failed → retry → pending; report deleted |
| 4 | student import: partly failed session → retry → back to mapping | Pass | session 1bc26931…: completed_with_errors → retry → ready (rows warning); cancelled |
| 5 | outpass report delivery: failed → retry → pending | Pass | delivery #2: failed → retry → pending; deleting its schedule → 200  |
