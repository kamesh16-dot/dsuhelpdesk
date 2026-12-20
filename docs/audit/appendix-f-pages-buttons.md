# Appendix F — Every page and button, per role (browser run, 2026-12-20)

Each role signed in through the login page in Chrome (headless) and opened every sidebar page plus the detail pages listed. On each page the run listed every button, clicked every tab, opened every dialog opener (Add, New, Edit, Filters, View…) and closed it again without saving, and clicked every export/download button. Buttons that change data (Save, Delete, Approve, Reject, Submit, Assign, Deactivate, Send, Generate…) were **not** clicked in the browser: the API behind each of them was exercised in phases 1–8 (Appendix D/E).

Columns: buttons found · clicked · tabs · dialogs opened and closed · files downloaded · failed API calls · console errors.

## Admin — signed in as admin2@example.com (70 pages, 1028s)

Sidebar: Dashboard · Complaints · Reports · Outpass Dashboard · All Applications · Pending Mentor Approval · Pending HOD Approval · Pending AD Approval · Pending Dean Approval · Pending Emergency · Pending Warden Approval · Approved Outpasses · Rejected Applications · Generated Outpasses · Outpass Policies · University Calendar · Audit History · Mentors · Heads of Department · ADs (Associate Deans) · Deans · Hostel Wardens · Faculty Assignments · Academic Dashboard · Schools · Degree Programmes · Academic Departments · Batches · Academic Sessions · Classes (Sections) · Staff Allocation · Student Allocation · Promotion · Management Users · Maintenance Staff · Students · Deactivation Requests · Hostels · Rooms · QR Codes · Categories · Maintenance Departments · Feedback · Email Outbox · Login Activity · Audit Log · Notifications · Settings · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/admin` | Welcome, Deputy Warden | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/complaints` | Complaints | 28 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/admin/reports` | Reports | 31 | 5 | 4 | 1 | 1 | 0 | 0 |
| `/admin/outpass` | Outpass Dashboard | 15 | 2 | 0 | 0 | 0 | 0 | 0 |
| `/admin/outpasses` | All Applications | 50 | 21 | 0 | 0 | 2 | 0 | 0 |
| `/admin/outpasses/pending-mentor` | Pending Mentor Approval | 11 | 5 | 0 | 0 | 0 | 0 | 0 |
| `/admin/outpasses/pending-hod` | Pending HOD Approval | 7 | 3 | 0 | 0 | 0 | 0 | 0 |
| `/admin/outpasses/pending-ad` | Pending AD Approval | 7 | 3 | 0 | 0 | 0 | 0 | 0 |
| `/admin/outpasses/pending-dean` | Pending Dean Approval | 7 | 3 | 0 | 0 | 0 | 0 | 0 |
| `/admin/outpasses/pending-emergency` | Pending Emergency Authorization | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/admin/outpasses/pending-warden` | Pending Warden Approval | 9 | 4 | 0 | 0 | 0 | 0 | 0 |
| `/admin/outpasses/approved` | Approved Outpasses | 48 | 26 | 0 | 0 | 11 | 0 | 0 |
| `/admin/outpasses/rejected` | Rejected Applications | 31 | 15 | 0 | 0 | 0 | 0 | 0 |
| `/admin/outpasses/generated` | Generated Outpasses | 42 | 27 | 0 | 0 | 13 | 0 | 0 |
| `/admin/outpass-policies` | Outpass Policies | 25 | 9 | 0 | 9 | 0 | 0 | 0 |
| `/admin/university-calendar` | University Calendar | 12 | 3 | 0 | 3 | 0 | 0 | 0 |
| `/admin/outpass-audit` | Audit History | 9 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/faculty/mentors` | Mentors | 33 | 11 | 0 | 11 | 0 | 0 | 0 |
| `/admin/faculty/hods` | Heads of Department | 24 | 8 | 0 | 8 | 0 | 0 | 0 |
| `/admin/faculty/ads` | ADs (Associate Deans) | 15 | 5 | 0 | 5 | 0 | 0 | 0 |
| `/admin/faculty/deans` | Deans | 15 | 5 | 0 | 5 | 0 | 0 | 0 |
| `/admin/faculty/wardens` | Hostel Wardens | 18 | 6 | 0 | 6 | 0 | 0 | 0 |
| `/admin/outpass-assignments` | Faculty Assignments | 30 | 12 | 5 | 12 | 0 | 0 | 0 |
| `/admin/academic` | Academic Management | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/academic/schools` | Schools | 27 | 7 | 6 | 7 | 0 | 0 | 0 |
| `/admin/academic/programmes` | Degree Programmes | 18 | 4 | 6 | 4 | 0 | 0 | 0 |
| `/admin/academic/departments` | Departments | 35 | 14 | 6 | 14 | 0 | 0 | 0 |
| `/admin/academic/batches` | Batches | 21 | 5 | 6 | 5 | 0 | 0 | 0 |
| `/admin/academic/academic-years` | Academic Sessions | 15 | 3 | 6 | 3 | 0 | 0 | 0 |
| `/admin/academic/classes` | Classes (Sections) | 34 | 10 | 6 | 10 | 0 | 0 | 0 |
| `/admin/academic/staff` | Faculty Assignments | 30 | 12 | 5 | 12 | 0 | 0 | 0 |
| `/admin/academic/students` | Student Allocation | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/academic/promotion` | Promotion | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/users` | Management users | 66 | 15 | 0 | 15 | 0 | 0 | 0 |
| `/admin/staff` | Maintenance staff | 16 | 1 | 0 | 1 | 0 | 0 | 0 |
| `/admin/students` | Students | 57 | 3 | 0 | 2 | 0 | 0 | 0 |
| `/admin/deactivation-requests` | Deactivation requests | 6 | 0 | 4 | 0 | 0 | 0 | 0 |
| `/admin/hostels` | Hostels | 3 | 1 | 0 | 1 | 0 | 0 | 0 |
| `/admin/rooms` | Rooms | 27 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/qr-codes` | QR codes | 16 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/admin/categories` | Categories & problems | 354 | 4 | 0 | 4 | 0 | 0 | 0 |
| `/admin/departments` | Departments & food sections | 32 | 16 | 0 | 16 | 0 | 0 | 0 |
| `/admin/feedback` | Student feedback | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/email-outbox` | Email outbox | 10 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/login-activity` | Login activity | 9 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/audit-logs` | Audit log | 29 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/admin/notifications` | Notifications | 44 | 5 | 2 | 0 | 0 | 0 | 0 |
| `/admin/settings` | Settings | 20 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/admin/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/admin/hostels/3` | E2E Residency | 12 | 7 | 0 | 5 | 0 | 0 | 0 |
| `/admin/rooms/37` | Room E101 | 13 | 3 | 0 | 2 | 1 | 0 | 0 |
| `/admin/staff/75` | E2E Carpenter Ravi | 5 | 1 | 0 | 1 | 0 | 0 | 0 |
| `/admin/students/84` | Arjun Testcase | 8 | 2 | 0 | 2 | 0 | 0 | 0 |
| `/admin/students/roster/40` | Meena Testcase | 5 | 1 | 0 | 1 | 0 | 0 | 0 |
| `/admin/complaints/49` | Broken bed frame | 7 | 1 | 0 | 1 | 0 | 0 | 0 |
| `/admin/outpasses/60` | DSU-OP-2026-000042 | 6 | 2 | 0 | 0 | 2 | 0 | 0 |
| `/admin/academic/classes/7` | Class E1 | 26 | 3 | 0 | 1 | 0 | 0 | 0 |
| `/admin/students/imports/bbb2a1df-faa8-4b68-9995-169ad0c075a8` | Bulk import students | 20 | 2 | 12 | 0 | 2 | 0 | 0 |
| `/admin/reports/complaints/dashboard` | Reports | 31 | 5 | 4 | 1 | 1 | 0 | 0 |
| `/admin/reports/complaints/register` | Reports | 41 | 23 | 4 | 1 | 1 | 0 | 0 |
| `/admin/reports/complaints/summary` | Reports | 20 | 1 | 12 | 0 | 1 | 0 | 0 |
| `/admin/reports/complaints/hostels` | Reports | 16 | 3 | 4 | 1 | 1 | 0 | 0 |
| `/admin/reports/complaints/maintenance` | Reports | 17 | 4 | 4 | 1 | 1 | 0 | 0 |
| `/admin/reports/complaints/staff` | Reports | 16 | 3 | 4 | 1 | 1 | 0 | 0 |
| `/admin/reports/complaints/feedback` | Reports | 16 | 3 | 4 | 1 | 1 | 0 | 0 |
| `/admin/reports/complaints/students` | Reports | 35 | 4 | 4 | 1 | 1 | 0 | 0 |
| `/admin/reports/complaints/monthly` | Reports | 20 | 3 | 6 | 0 | 2 | 0 | 0 |
| `/admin/reports/outpass` | Reports | 15 | 4 | 4 | 0 | 3 | 0 | 0 |
| `/admin/reports/history` | Reports | 88 | 2 | 6 | 1 | 1 | 0 | 0 |
| `/admin/reports/settings` | Reports | 49 | 3 | 4 | 0 | 1 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/admin** — read-only page
- **/admin/complaints** — Downloads: Export CSV → complaints-2026-12-20.csv (9661 B). Not clicked (changes data, or a table row): Previous page (disabled), 1, 2, 3, Next page
- **/admin/reports** — Tabs: Complaints, Outpass, Report history, Email schedules. Dialogs: Export PDF → dialog. Downloads: Export CSV → analytics-dashboard_2026-11-21_2026-12-20.csv (1856 B). Other clicks: More filters, Export PDF (opened export options), Show table, Assigned713% → /admin/complaints. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, Next page, Pending1426%, Emergency713%, High713%, Medium2038%, Low1936%
- **/admin/outpass** — Other clicks: More filters, Show table. Not clicked (changes data, or a table row): Previous page (disabled), 1, 2, Next page
- **/admin/outpasses** — Downloads: Download DSU-OP-2026-000042 → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download DSU-OP-2026-000035 → DSU_Outpass_26E2E001_DSU-OP-2026-000035.pdf (24261 B). Other clicks: More filters, View DSU-OP-2026-000053 → /admin/outpasses/72, View DSU-OP-2026-000052 → /admin/outpasses/71, View DSU-OP-2026-000051 → /admin/outpasses/70, View DSU-OP-2026-000050 → /admin/outpasses/69, View DSU-OP-2026-000049 → /admin/outpasses/68, View DSU-OP-2026-000048 → /admin/outpasses/67, View DSU-OP-2026-000047 → /admin/outpasses/66, View DSU-OP-2026-000046 → /admin/outpasses/65, View DSU-OP-2026-000045 → /admin/outpasses/64, View DSU-OP-2026-000044 → /admin/outpasses/62, View DSU-OP-2026-000043 → /admin/outpasses/61, View DSU-OP-2026-000042 → /admin/outpasses/60, View DSU-OP-2026-000041 → /admin/outpasses/56, View DSU-OP-2026-000040 → /admin/outpasses/55, View DSU-OP-2026-000039 → /admin/outpasses/53, View DSU-OP-2026-000038 → /admin/outpasses/52, View DSU-OP-2026-000037 → /admin/outpasses/50, View DSU-OP-2026-000036 → /admin/outpasses/49
- **/admin/outpasses/pending-mentor** — Other clicks: More filters, View DSU-OP-2026-000039 → /admin/outpasses/53, View DSU-OP-2026-000022 → /admin/outpasses/23, View DSU-OP-2026-000021 → /admin/outpasses/22, View DSU-OP-2026-000020 → /admin/outpasses/21
- **/admin/outpasses/pending-hod** — Other clicks: More filters, View DSU-OP-2026-000024 → /admin/outpasses/25, View DSU-OP-2026-000023 → /admin/outpasses/24
- **/admin/outpasses/pending-ad** — Other clicks: More filters, View DSU-OP-2026-000026 → /admin/outpasses/27, View DSU-OP-2026-000025 → /admin/outpasses/26
- **/admin/outpasses/pending-dean** — Other clicks: More filters, View DSU-OP-2026-000028 → /admin/outpasses/29, View DSU-OP-2026-000027 → /admin/outpasses/28
- **/admin/outpasses/pending-emergency** — Other clicks: More filters
- **/admin/outpasses/pending-warden** — Other clicks: More filters, View DSU-OP-2026-000034 → /admin/outpasses/41, View DSU-OP-2026-000030 → /admin/outpasses/31, View DSU-OP-2026-000029 → /admin/outpasses/30
- **/admin/outpasses/approved** — Downloads: Download DSU-OP-2026-000042 → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download DSU-OP-2026-000035 → DSU_Outpass_26E2E001_DSU-OP-2026-000035.pdf (24261 B); Download DSU-OP-2026-000012 → DSU_Outpass_24CYQ025_DSU-OP-2026-000012.pdf (24265 B); Download DSU-OP-2026-000011 → DSU_Outpass_25DSQ015_DSU-OP-2026-000011_EXPIRED.pdf (24478 B); Download DSU-OP-2026-000010 → DSU_Outpass_24CAQ005_DSU-OP-2026-000010.pdf (24308 B); Download DSU-OP-2026-000009 → DSU_Outpass_24CAQ002_DSU-OP-2026-000009_EXPIRED.pdf (24464 B); Download DSU-OP-2026-000008 → DSU_Outpass_24CAQ007_DSU-OP-2026-000008.pdf (24348 B); Download DSU-OP-2026-000007 → DSU_Outpass_23DSQ019_DSU-OP-2026-000007_EXPIRED.pdf (24488 B); Download DSU-OP-2026-000006 → DSU_Outpass_24CYQ022_DSU-OP-2026-000006_EXPIRED.pdf (24497 B); Download DSU-OP-2026-000005 → DSU_Outpass_25DSQ012_DSU-OP-2026-000005_EXPIRED.pdf (24519 B); Download DSU-OP-2026-000004 → DSU_Outpass_24CAQ004_DSU-OP-2026-000004_EXPIRED.pdf (24505 B). Other clicks: More filters, View DSU-OP-2026-000046 → /admin/outpasses/65, View DSU-OP-2026-000045 → /admin/outpasses/64, View DSU-OP-2026-000042 → /admin/outpasses/60, View DSU-OP-2026-000038 → /admin/outpasses/52, View DSU-OP-2026-000035 → /admin/outpasses/48, View DSU-OP-2026-000012 → /admin/outpasses/13, View DSU-OP-2026-000011 → /admin/outpasses/12, View DSU-OP-2026-000010 → /admin/outpasses/11, View DSU-OP-2026-000009 → /admin/outpasses/10, View DSU-OP-2026-000008 → /admin/outpasses/9, View DSU-OP-2026-000007 → /admin/outpasses/8, View DSU-OP-2026-000006 → /admin/outpasses/7, View DSU-OP-2026-000005 → /admin/outpasses/6, View DSU-OP-2026-000004 → /admin/outpasses/5
- **/admin/outpasses/rejected** — Other clicks: More filters, View DSU-OP-2026-000050 → /admin/outpasses/69, View DSU-OP-2026-000049 → /admin/outpasses/68, View DSU-OP-2026-000048 → /admin/outpasses/67, View DSU-OP-2026-000047 → /admin/outpasses/66, View DSU-OP-2026-000043 → /admin/outpasses/61, View DSU-OP-2026-000040 → /admin/outpasses/55, View DSU-OP-2026-000036 → /admin/outpasses/49, View DSU-OP-2026-000019 → /admin/outpasses/20, View DSU-OP-2026-000018 → /admin/outpasses/19, View DSU-OP-2026-000017 → /admin/outpasses/18, View DSU-OP-2026-000016 → /admin/outpasses/17, View DSU-OP-2026-000015 → /admin/outpasses/16, View DSU-OP-2026-000014 → /admin/outpasses/15, View DSU-OP-2026-000013 → /admin/outpasses/14
- **/admin/outpasses/generated** — Downloads: Download DSU-OP-2026-000042 → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download DSU-OP-2026-000035 → DSU_Outpass_26E2E001_DSU-OP-2026-000035.pdf (24261 B); Download DSU-OP-2026-000012 → DSU_Outpass_24CYQ025_DSU-OP-2026-000012.pdf (24265 B); Download DSU-OP-2026-000011 → DSU_Outpass_25DSQ015_DSU-OP-2026-000011_EXPIRED.pdf (24478 B); Download DSU-OP-2026-000010 → DSU_Outpass_24CAQ005_DSU-OP-2026-000010.pdf (24308 B); Download DSU-OP-2026-000009 → DSU_Outpass_24CAQ002_DSU-OP-2026-000009_EXPIRED.pdf (24464 B); Download DSU-OP-2026-000008 → DSU_Outpass_24CAQ007_DSU-OP-2026-000008.pdf (24348 B); Download DSU-OP-2026-000007 → DSU_Outpass_23DSQ019_DSU-OP-2026-000007_EXPIRED.pdf (24488 B); Download DSU-OP-2026-000006 → DSU_Outpass_24CYQ022_DSU-OP-2026-000006_EXPIRED.pdf (24497 B); Download DSU-OP-2026-000005 → DSU_Outpass_25DSQ012_DSU-OP-2026-000005_EXPIRED.pdf (24519 B); Download DSU-OP-2026-000004 → DSU_Outpass_24CAQ004_DSU-OP-2026-000004_EXPIRED.pdf (24505 B); Download DSU-OP-2026-000003 → DSU_Outpass_24CAQ001_DSU-OP-2026-000003_EXPIRED.pdf (24512 B); Download DSU-OP-2026-000002 → DSU_Outpass_11523050290_DSU-OP-2026-000002_EXPIRED.pdf (24431 B). Other clicks: More filters, View DSU-OP-2026-000042 → /admin/outpasses/60, View DSU-OP-2026-000035 → /admin/outpasses/48, View DSU-OP-2026-000012 → /admin/outpasses/13, View DSU-OP-2026-000011 → /admin/outpasses/12, View DSU-OP-2026-000010 → /admin/outpasses/11, View DSU-OP-2026-000009 → /admin/outpasses/10, View DSU-OP-2026-000008 → /admin/outpasses/9, View DSU-OP-2026-000007 → /admin/outpasses/8, View DSU-OP-2026-000006 → /admin/outpasses/7, View DSU-OP-2026-000005 → /admin/outpasses/6, View DSU-OP-2026-000004 → /admin/outpasses/5, View DSU-OP-2026-000003 → /admin/outpasses/4, View DSU-OP-2026-000002 → /admin/outpasses/3
- **/admin/outpass-policies** — Dialogs: Add type → "Add outpass type" (6 fields); Edit Temporary Outpass → "Edit Temporary Outpass" (6 fields); Edit Home Leave → "Edit Home Leave" (6 fields); Edit Medical Outpass → "Edit Medical Outpass" (6 fields); Edit Holiday Outpass → "Edit Holiday Outpass" (6 fields); Edit Academic Outpass → "Edit Academic Outpass" (6 fields); Edit Emergency Outpass → "Edit Emergency Outpass" (6 fields); Edit Other → "Edit Other" (6 fields); Edit E2E Home visit → "Edit E2E Home visit" (6 fields). Other clicks: Add type, Edit Temporary Outpass, Edit Home Leave, Edit Medical Outpass, Edit Holiday Outpass, Edit Academic Outpass, Edit Emergency Outpass, Edit Other, Edit E2E Home visit. Not clicked (changes data, or a table row): Mentor, HOD, AD, Dean, Save policy, Delete Temporary Outpass?, Delete Home Leave?, Delete Medical Outpass?, Delete Holiday Outpass?, Delete Academic Outpass?, Delete Emergency Outpass?, Delete Other?, Delete E2E Home visit?
- **/admin/university-calendar** — Dialogs: Add entry → "Add calendar entry" (7 fields); Edit Sunday → "Edit Sunday" (6 fields); Edit E2E Founders Day → "Edit E2E Founders Day" (7 fields). Other clicks: Add entry, Edit Sunday, Edit E2E Founders Day. Not clicked (changes data, or a table row): Previous month, Today, Next month, Disable Sunday, Remove Sunday, Disable E2E Founders Day, Remove E2E Founders Day
- **/admin/outpass-audit** — Not clicked (changes data, or a table row): Previous page (disabled), 1, 2, 3, 4, 24, Next page
- **/admin/faculty/mentors** — Dialogs: Add Mentor → "Add Mentor" (7 fields); Edit Darshanshree Dhev → "Edit Darshanshree Dhev" (7 fields); Edit Demo Mentor → "Edit Demo Mentor" (7 fields); Edit E2E Mentor Priya → "Edit E2E Mentor Priya" (7 fields); Edit Mr. Karthik Raja → "Edit Mr. Karthik Raja" (7 fields); Edit Mr. Prabhu Shankar → "Edit Mr. Prabhu Shankar" (7 fields); Edit Ms. Divya Prakash → "Edit Ms. Divya Prakash" (7 fields); Edit Ms. Lavanya Sekar → "Edit Ms. Lavanya Sekar" (7 fields); Edit Ms. Nandhini Ravi → "Edit Ms. Nandhini Ravi" (7 fields); Edit Second Mentor Ravi → "Edit Second Mentor Ravi" (7 fields); Edit test menor → "Edit test menor" (7 fields). Other clicks: Add Mentor, Edit Darshanshree Dhev, Edit Demo Mentor, Edit E2E Mentor Priya, Edit Mr. Karthik Raja, Edit Mr. Prabhu Shankar, Edit Ms. Divya Prakash, Edit Ms. Lavanya Sekar, Edit Ms. Nandhini Ravi, Edit Second Mentor Ravi, Edit test menor. Not clicked (changes data, or a table row): Reset password for Darshanshree Dhev, Deactivate Darshanshree Dhev, Reset password for Demo Mentor, Deactivate Demo Mentor, Reset password for E2E Mentor Priya, Deactivate E2E Mentor Priya, Reset password for Mr. Karthik Raja, Deactivate Mr. Karthik Raja, Reset password for Mr. Prabhu Shankar, Deactivate Mr. Prabhu Shankar, Reset password for Ms. Divya Prakash, Deactivate Ms. Divya Prakash, Reset password for Ms. Lavanya Sekar, Deactivate Ms. Lavanya Sekar, Reset password for Ms. Nandhini Ravi, Deactivate Ms. Nandhini Ravi, Reset password for Second Mentor Ravi, Deactivate Second Mentor Ravi, Reset password for test menor, Deactivate test menor
- **/admin/faculty/hods** — Dialogs: Add HOD → "Add Head of Department" (7 fields); Edit Demo HOD → "Edit Demo HOD" (7 fields); Edit Dr. Kavitha Rajan → "Edit Dr. Kavitha Rajan" (7 fields); Edit Dr. Ramesh Iyer → "Edit Dr. Ramesh Iyer" (7 fields); Edit Dr. Suresh Pillai → "Edit Dr. Suresh Pillai" (7 fields); Edit E2E HOD Rajan → "Edit E2E HOD Rajan" (7 fields); Edit Spare HOD Kumar → "Edit Spare HOD Kumar" (7 fields); Edit test → "Edit test" (7 fields). Other clicks: Add HOD, Edit Demo HOD, Edit Dr. Kavitha Rajan, Edit Dr. Ramesh Iyer, Edit Dr. Suresh Pillai, Edit E2E HOD Rajan, Edit Spare HOD Kumar, Edit test. Not clicked (changes data, or a table row): Reset password for Demo HOD, Deactivate Demo HOD, Reset password for Dr. Kavitha Rajan, Deactivate Dr. Kavitha Rajan, Reset password for Dr. Ramesh Iyer, Deactivate Dr. Ramesh Iyer, Reset password for Dr. Suresh Pillai, Deactivate Dr. Suresh Pillai, Reset password for E2E HOD Rajan, Deactivate E2E HOD Rajan, Reset password for Spare HOD Kumar, Deactivate Spare HOD Kumar, Reset password for test, Deactivate test
- **/admin/faculty/ads** — Dialogs: Add AD → "Add AD (Associate Dean)" (7 fields); Edit Demo AD (Engineering) → "Edit Demo AD (Engineering)" (5 fields); Edit Dr. Meenakshi Sundaram → "Edit Dr. Meenakshi Sundaram" (5 fields); Edit E2E AD Meera → "Edit E2E AD Meera" (5 fields); Edit Spare AD Divya → "Edit Spare AD Divya" (5 fields). Other clicks: Add AD, Edit Demo AD (Engineering), Edit Dr. Meenakshi Sundaram, Edit E2E AD Meera, Edit Spare AD Divya. Not clicked (changes data, or a table row): Reset password for Demo AD (Engineering), Deactivate Demo AD (Engineering), Reset password for Dr. Meenakshi Sundaram, Deactivate Dr. Meenakshi Sundaram, Reset password for E2E AD Meera, Deactivate E2E AD Meera, Reset password for Spare AD Divya, Deactivate Spare AD Divya
- **/admin/faculty/deans** — Dialogs: Add Dean → "Add Dean" (6 fields); Edit Demo Dean (Engineering) → "Edit Demo Dean (Engineering)" (5 fields); Edit Dr. Anand Krishnan → "Edit Dr. Anand Krishnan" (5 fields); Edit E2E Dean Anand → "Edit E2E Dean Anand" (5 fields); Edit Spare Dean Mohan → "Edit Spare Dean Mohan" (5 fields). Other clicks: Add Dean, Edit Demo Dean (Engineering), Edit Dr. Anand Krishnan, Edit E2E Dean Anand, Edit Spare Dean Mohan. Not clicked (changes data, or a table row): Reset password for Demo Dean (Engineering), Deactivate Demo Dean (Engineering), Reset password for Dr. Anand Krishnan, Deactivate Dr. Anand Krishnan, Reset password for E2E Dean Anand, Deactivate E2E Dean Anand, Reset password for Spare Dean Mohan, Deactivate Spare Dean Mohan
- **/admin/faculty/wardens** — Dialogs: Add Warden → "Add Hostel Warden" (5 fields); Edit Demo Warden (Aravali) → "Edit Demo Warden (Aravali)" (7 fields); Edit E2E Warden Lakshmi → "Edit E2E Warden Lakshmi" (7 fields); Edit K. Raghavan → "Edit K. Raghavan" (7 fields); Edit Mr. Senthil Kumar → "Edit Mr. Senthil Kumar" (7 fields); Edit S. Lakshmi → "Edit S. Lakshmi" (7 fields). Other clicks: Add Warden, Edit Demo Warden (Aravali), Edit E2E Warden Lakshmi, Edit K. Raghavan, Edit Mr. Senthil Kumar, Edit S. Lakshmi. Not clicked (changes data, or a table row): Reset password for Demo Warden (Aravali), Deactivate Demo Warden (Aravali), Reset password for E2E Warden Lakshmi, Deactivate E2E Warden Lakshmi, Reset password for K. Raghavan, Deactivate K. Raghavan, Reset password for Mr. Senthil Kumar, Deactivate Mr. Senthil Kumar, Reset password for S. Lakshmi, Deactivate S. Lakshmi
- **/admin/outpass-assignments** — Tabs: Mentors, Heads of Department, ADs, Deans, Schools. Dialogs: Assign a Mentor → "Assign a Mentor" (5 fields); Change who covers Artificial Intelligence and Data Science, year 1, section A → "Change the Mentor" (1 fields); Change who covers Artificial Intelligence and Data Science, year 1, section A1 → "Change the Mentor" (1 fields); Change who covers Computer Applications (QA), year 3, section A1 → "Change the Mentor" (1 fields); Change who covers Computer Applications (QA), year 3, section A2 → "Change the Mentor" (1 fields); Change who covers Cyber Security (QA), year 3, section C1 → "Change the Mentor" (1 fields); Change who covers Data Science (QA), year 2, section B1 → "Change the Mentor" (1 fields); Change who covers Data Science (QA), year 4, section B2 → "Change the Mentor" (1 fields); Change who covers E2E Quality Assurance, year 1, section E1 → "Change the Mentor" (1 fields); Change who covers Priya Sharma (22CSE1001) → "Change the Mentor" (1 fields); Change who covers Vikram Singh (21ITE1007) → "Change the Mentor" (1 fields); Change who covers darshan (11523050138) → "Change the Mentor" (1 fields). Other clicks: Assign a Mentor, Change who covers Artificial Intelligence and Data Science, year 1, section A, Change who covers Artificial Intelligence and Data Science, year 1, section A1, Change who covers Computer Applications (QA), year 3, section A1, Change who covers Computer Applications (QA), year 3, section A2, Change who covers Cyber Security (QA), year 3, section C1, Change who covers Data Science (QA), year 2, section B1, Change who covers Data Science (QA), year 4, section B2, Change who covers E2E Quality Assurance, year 1, section E1, Change who covers Priya Sharma (22CSE1001), Change who covers Vikram Singh (21ITE1007), Change who covers darshan (11523050138). Not clicked (changes data, or a table row): End the assignment for Priya Sharma (22CSE1001), End the assignment for Vikram Singh (21ITE1007), End the assignment for darshan (11523050138)
- **/admin/academic** — read-only page
- **/admin/academic/schools** — Tabs: Schools, Degree Programmes, Departments, Batches, Academic Sessions, Classes (Sections). Dialogs: Add school → "Add school" (2 fields); Edit E2E School of Testing → "Edit school" (2 fields); Edit E2E Spare School → "Edit school" (2 fields); Edit School of Computing Sciences (QA) → "Edit school" (2 fields); Edit School of Engineering → "Edit school" (2 fields); Edit School of Law → "Edit school" (2 fields); Edit School of Medical → "Edit school" (2 fields). Other clicks: Add school, Edit E2E School of Testing, Edit E2E Spare School, Edit School of Computing Sciences (QA), Edit School of Engineering, Edit School of Law, Edit School of Medical. Not clicked (changes data, or a table row): Archive E2E School of Testing, Remove E2E School of Testing, Archive E2E Spare School, Remove E2E Spare School, Archive School of Computing Sciences (QA), Remove School of Computing Sciences (QA), Archive School of Engineering, Remove School of Engineering, Archive School of Law, Remove School of Law, Archive School of Medical, Remove School of Medical
- **/admin/academic/programmes** — Tabs: Schools, Degree Programmes, Departments, Batches, Academic Sessions, Classes (Sections). Dialogs: Add degree programme → "Add degree programme" (5 fields); Edit B.Sc. E2E Testing → "Edit degree programme" (6 fields); Edit B.Tech Computing (QA) → "Edit degree programme" (8 fields); Edit b tech → "Edit degree programme" (13 fields). Other clicks: Add degree programme, Edit B.Sc. E2E Testing, Edit B.Tech Computing (QA), Edit b tech. Not clicked (changes data, or a table row): Archive B.Sc. E2E Testing, Remove B.Sc. E2E Testing, Archive B.Tech Computing (QA), Remove B.Tech Computing (QA), Archive b tech, Remove b tech
- **/admin/academic/departments** — Tabs: Schools, Degree Programmes, Departments, Batches, Academic Sessions, Classes (Sections). Dialogs: Add department → "Add department" (4 fields); Edit E2E Quality Assurance → "Edit department" (4 fields); Edit E2E Spare Department → "Edit department" (4 fields); Edit Computer Applications (QA) → "Edit department" (4 fields); Edit Cyber Security (QA) → "Edit department" (4 fields); Edit Data Science (QA) → "Edit department" (4 fields); Edit Artificial Intelligence and Data Science → "Edit department" (4 fields); Edit Biotechnology → "Edit department" (4 fields); Edit Civil Engineering → "Edit department" (4 fields); Edit Computer Science and Engineering → "Edit department" (4 fields); Edit Electrical and Electronics Engineering → "Edit department" (4 fields); Edit Electronics and Communication Engineering → "Edit department" (4 fields); Edit Information Technology → "Edit department" (4 fields); Edit Mechanical Engineering → "Edit department" (4 fields). Other clicks: Add department, Edit E2E Quality Assurance, Edit E2E Spare Department, Edit Computer Applications (QA), Edit Cyber Security (QA), Edit Data Science (QA), Edit Artificial Intelligence and Data Science, Edit Biotechnology, Edit Civil Engineering, Edit Computer Science and Engineering, Edit Electrical and Electronics Engineering, Edit Electronics and Communication Engineering, Edit Information Technology, Edit Mechanical Engineering. Not clicked (changes data, or a table row): Archive E2E Quality Assurance, Archive E2E Spare Department, Archive Computer Applications (QA), Archive Cyber Security (QA), Archive Data Science (QA), Archive Artificial Intelligence and Data Science, Archive Biotechnology, Archive Civil Engineering, Archive Computer Science and Engineering, Archive Electrical and Electronics Engineering, Archive Electronics and Communication Engineering, Archive Information Technology, Archive Mechanical Engineering
- **/admin/academic/batches** — Tabs: Schools, Degree Programmes, Departments, Batches, Academic Sessions, Classes (Sections). Dialogs: Add batch → "Add batch" (2 fields); Edit 2026-2029 → "Edit batch" (2 fields); Edit 2025-2029 → "Edit batch" (2 fields); Edit 2024-2028 → "Edit batch" (2 fields); Edit 2023-2027 → "Edit batch" (2 fields). Other clicks: Add batch, Edit 2026-2029, Edit 2025-2029, Edit 2024-2028, Edit 2023-2027. Not clicked (changes data, or a table row): Archive 2026-2029, Remove 2026-2029, Archive 2025-2029, Remove 2025-2029, Archive 2024-2028, Remove 2024-2028, Archive 2023-2027, Remove 2023-2027
- **/admin/academic/academic-years** — Tabs: Schools, Degree Programmes, Departments, Batches, Academic Sessions, Classes (Sections). Dialogs: Add academic session → "Add academic session" (3 fields); Edit 2027-28 → "Edit academic session" (3 fields); Edit 2026-27 → "Edit academic session" (3 fields). Other clicks: Add academic session, Edit 2027-28, Edit 2026-27. Not clicked (changes data, or a table row): Archive 2027-28, Remove 2027-28, Archive 2026-27, Remove 2026-27
- **/admin/academic/classes** — Tabs: Schools, Degree Programmes, Departments, Batches, Academic Sessions, Classes (Sections). Dialogs: Add classes A1–A7… → "Add classes in a range" (10 fields); Add class → "Add class" (8 fields); Edit a! → "Edit class" (8 fields); Edit A1 → "Edit class" (8 fields); Edit A2 → "Edit class" (8 fields); Edit C1 → "Edit class" (8 fields); Edit B1 → "Edit class" (8 fields); Edit B2 → "Edit class" (8 fields); Edit E1 → "Edit class" (8 fields); Edit E2 → "Edit class" (8 fields). Other clicks: Add classes A1–A7…, Add class, Edit a!, Edit A1, Edit A2, Edit C1, Edit B1, Edit B2, Edit E1, Edit E2. Not clicked (changes data, or a table row): Archive a!, Remove a!, Archive A1, Remove A1, Archive A2, Remove A2, Archive C1, Remove C1, Archive B1, Remove B1, Archive B2, Remove B2, Archive E1, Remove E1, Archive E2, Remove E2
- **/admin/academic/staff** — Tabs: Mentors, Heads of Department, ADs, Deans, Schools. Dialogs: Assign a Mentor → "Assign a Mentor" (5 fields); Change who covers Artificial Intelligence and Data Science, year 1, section A → "Change the Mentor" (1 fields); Change who covers Artificial Intelligence and Data Science, year 1, section A1 → "Change the Mentor" (1 fields); Change who covers Computer Applications (QA), year 3, section A1 → "Change the Mentor" (1 fields); Change who covers Computer Applications (QA), year 3, section A2 → "Change the Mentor" (1 fields); Change who covers Cyber Security (QA), year 3, section C1 → "Change the Mentor" (1 fields); Change who covers Data Science (QA), year 2, section B1 → "Change the Mentor" (1 fields); Change who covers Data Science (QA), year 4, section B2 → "Change the Mentor" (1 fields); Change who covers E2E Quality Assurance, year 1, section E1 → "Change the Mentor" (1 fields); Change who covers Priya Sharma (22CSE1001) → "Change the Mentor" (1 fields); Change who covers Vikram Singh (21ITE1007) → "Change the Mentor" (1 fields); Change who covers darshan (11523050138) → "Change the Mentor" (1 fields). Other clicks: Assign a Mentor, Change who covers Artificial Intelligence and Data Science, year 1, section A, Change who covers Artificial Intelligence and Data Science, year 1, section A1, Change who covers Computer Applications (QA), year 3, section A1, Change who covers Computer Applications (QA), year 3, section A2, Change who covers Cyber Security (QA), year 3, section C1, Change who covers Data Science (QA), year 2, section B1, Change who covers Data Science (QA), year 4, section B2, Change who covers E2E Quality Assurance, year 1, section E1, Change who covers Priya Sharma (22CSE1001), Change who covers Vikram Singh (21ITE1007), Change who covers darshan (11523050138). Not clicked (changes data, or a table row): End the assignment for Priya Sharma (22CSE1001), End the assignment for Vikram Singh (21ITE1007), End the assignment for darshan (11523050138)
- **/admin/academic/students** — Not clicked (changes data, or a table row): Apply (disabled), Previous page (disabled), 1, 2, Next page
- **/admin/academic/promotion** — Not clicked (changes data, or a table row): Preview (disabled)
- **/admin/users** — Dialogs: Add user → "Add management user" (6 fields); Edit Demo AD (Engineering) → "Edit Demo AD (Engineering)" (5 fields); Edit Dr. Meenakshi Sundaram → "Edit Dr. Meenakshi Sundaram" (5 fields); Edit E2E AD Meera → "Edit E2E AD Meera" (5 fields); Edit Spare AD Divya → "Edit Spare AD Divya" (5 fields); Edit Chief Warden → "Edit Chief Warden" (5 fields); Edit Deputy Warden → "Edit Deputy Warden" (5 fields); Edit Hostel Office Admin → "Edit Hostel Office Admin" (5 fields); Edit shree → "Edit shree" (5 fields); Edit Demo Dean (Engineering) → "Edit Demo Dean (Engineering)" (5 fields); Edit Dr. Anand Krishnan → "Edit Dr. Anand Krishnan" (5 fields); Edit E2E Dean Anand → "Edit E2E Dean Anand" (5 fields); Edit Spare Dean Mohan → "Edit Spare Dean Mohan" (5 fields); Edit E2E Estate Manager Arul → "Edit E2E Estate Manager Arul" (18 fields); Edit R. Venkatesh → "Edit R. Venkatesh" (16 fields). Other clicks: Add user, Edit Demo AD (Engineering), Edit Dr. Meenakshi Sundaram, Edit E2E AD Meera, Edit Spare AD Divya, Edit Chief Warden, Edit Deputy Warden, Edit Hostel Office Admin, Edit shree, Edit Demo Dean (Engineering), Edit Dr. Anand Krishnan, Edit E2E Dean Anand, Edit Spare Dean Mohan, Edit E2E Estate Manager Arul, Edit R. Venkatesh. Not clicked (changes data, or a table row): Reset password for Demo AD (Engineering), Deactivate Demo AD (Engineering), Reset password for Dr. Meenakshi Sundaram, Deactivate Dr. Meenakshi Sundaram, Reset password for E2E AD Meera, Deactivate E2E AD Meera, Reset password for Spare AD Divya, Deactivate Spare AD Divya, Reset password for Chief Warden, Deactivate Chief Warden, Reset password for Deputy Warden, Reset password for Hostel Office Admin, Deactivate Hostel Office Admin, Reset password for shree, Deactivate shree, Reset password for Demo Dean (Engineering), Deactivate Demo Dean (Engineering), Reset password for Dr. Anand Krishnan, Deactivate Dr. Anand Krishnan, Reset password for E2E Dean Anand, Deactivate E2E Dean Anand, Reset password for Spare Dean Mohan, Deactivate Spare Dean Mohan, Reset password for E2E Estate Manager Arul, Deactivate E2E Estate Manager Arul
- **/admin/staff** — Dialogs: Add staff → "Add maintenance staff" (12 fields). Other clicks: Add staff
- **/admin/students** — Dialogs: Add student → "Add student" (20 fields); Export → dialog. Other clicks: Add student, Bulk import → /admin/students/import, Export (opened export options). Not clicked (changes data, or a table row): More student actions, Choose columns, Sort by Student, Sort by Department, Sort by Room, Sort by Complaints, Sort by Last sign-in, Actions for Aakash Reddy, Actions for Aishwarya Balaji, Actions for Ananya Iyer, Actions for Arjun Menon, Actions for Arjun Testcase, Actions for Delete Me WLRY, Actions for Dinesh Babu, Actions for Divya Lakshmi, Actions for Divya Menon, Actions for Divya Testcase, Actions for Gokul Prasad, Actions for Harini Venkat, Actions for Harish Kumar, Actions for Import Student Ba
- **/admin/deactivation-requests** — Tabs: Pending, Approved, Rejected, All
- **/admin/hostels** — Dialogs: Add hostel → "Add hostel" (7 fields). Other clicks: Add hostel
- **/admin/rooms** — Not clicked (changes data, or a table row): Previous page (disabled), 1, 2, 3, Next page
- **/admin/qr-codes** — Downloads: Download → qr-e2e.png (87711 B). Not clicked (changes data, or a table row): Generate missing room QR codes, Print all (3), Print, Regenerate, Deactivate
- **/admin/categories** — Dialogs: New category → "New category" (28 fields); Edit category → "Edit category" (28 fields); Edit problem → "Edit problem" (3 fields); Add problem → "Add problem" (3 fields). Other clicks: New category, Edit category, Edit problem, Add problem. Not clicked (changes data, or a table row): Move up (disabled), Move down, Delete category, Electrical active, Delete problem, Fan not working active, Light not working active, Switch damaged active, Socket not working active, Electrical sparks active, Other Problem active
- **/admin/departments** — Dialogs: Add department → "Add department" (5 fields); Edit Civil & Carpentry → "Edit Civil & Carpentry" (5 fields); Edit E2E Carpentry → "Edit E2E Carpentry" (5 fields); Edit Electrical → "Edit Electrical" (5 fields); Edit Food Services (Mess) → "Edit Food Services (Mess)" (5 fields); Edit General Administration → "Edit General Administration" (5 fields); Edit Housekeeping → "Edit Housekeeping" (5 fields); Edit IT & Network → "Edit IT & Network" (5 fields); Edit Laundry Services → "Edit Laundry Services" (5 fields); Edit Plumbing & Water Supply → "Edit Plumbing & Water Supply" (5 fields); Edit Security → "Edit Security" (5 fields); Add section → "Add food section" (3 fields); Edit Tamil Nadu → "Edit Tamil Nadu" (4 fields); Edit Andhra Pradesh → "Edit Andhra Pradesh" (4 fields); Edit Kerala → "Edit Kerala" (4 fields); Edit E2E Zone → "Edit E2E Zone" (4 fields). Other clicks: Add department, Edit Civil & Carpentry, Edit E2E Carpentry, Edit Electrical, Edit Food Services (Mess), Edit General Administration, Edit Housekeeping, Edit IT & Network, Edit Laundry Services, Edit Plumbing & Water Supply, Edit Security, Add section, Edit Tamil Nadu, Edit Andhra Pradesh, Edit Kerala, Edit E2E Zone. Not clicked (changes data, or a table row): Delete Civil & Carpentry, Delete E2E Carpentry, Delete Electrical, Delete Food Services (Mess), Delete General Administration, Delete Housekeeping, Delete IT & Network, Delete Laundry Services, Delete Plumbing & Water Supply, Delete Security, Delete Tamil Nadu?, Delete Andhra Pradesh?, Delete Kerala?, Delete E2E Zone?
- **/admin/feedback** — read-only page
- **/admin/email-outbox** — Not clicked (changes data, or a table row): Retry all failed (disabled), Previous page (disabled), 1, 2, 3, 4, 20, Next page
- **/admin/login-activity** — Not clicked (changes data, or a table row): Previous page (disabled), 1, 2, 3, 4, 32, Next page
- **/admin/audit-logs** — Not clicked (changes data, or a table row): Previous page (disabled), 1, 2, 3, 4, 34, Next page
- **/admin/notifications** — Tabs: All, Unread1. Other clicks: New complaint HHD-2026-000053Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.13 minutes ago → /admin/complaints/53, New complaint HHD-2026-000052Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.28 minutes ago → /admin/complaints/52, New complaint HHD-2026-000051Karthik Testcase reported "Study table wobbly" in E2E · Block A · Room E102.28 minutes ago → /admin/complaints/51, New complaint HHD-2026-000050Divya Testcase reported "Cupboard lock jammed" in E2E · Block A · Room E101.28 minutes ago → /admin/complaints/50, New complaint HHD-2026-000047Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.28 minutes ago → /admin/complaints/47. Not clicked (changes data, or a table row): Mark all as read, Delete notification: Reopened: HHD-2026-000050, Delete notification: Reopened: HHD-2026-000045, Previous page (disabled), 1, 2, 3, 4, 5, 6, 7
- **/admin/settings** — Other clicks: Assigned to staff. Not clicked (changes data, or a table row): Save settings, Close complaints automatically, Save, Generate automatically, Email when generated, New complaint submitted, Routed to a supervisor, Resolved, Reopened, Escalated, Closed, Outpass updates, Deactivate graduated students automatically
- **/admin/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/admin/hostels/3** — Dialogs: Edit → "Edit E2E Residency" (7 fields); Add block → "Add block" (2 fields); Add rooms → "Add rooms to Block A" (5 fields); Add floor → "Add floor to Block A" (2 fields); Add a single room → "Add room to Block B (Annexe)" (3 fields). Other clicks: Edit, Add block, Add rooms, Options for Block A, Add floor, Options for Block B (Annexe), Add a single room. Not clicked (changes data, or a table row): Deactivate, Delete
- **/admin/rooms/37** — Dialogs: Edit room → "Edit room E101" (4 fields); Assign student → "Assign a student to room E101" (1 fields). Downloads: Download → qr-e2e-a-e101.png (81773 B). Other clicks: Edit room, Assign student. Not clicked (changes data, or a table row): Delete, Transfer, Vacate, Print, Regenerate, Deactivate
- **/admin/staff/75** — Dialogs: Edit → "Edit E2E Carpenter Ravi" (10 fields). Other clicks: Edit. Not clicked (changes data, or a table row): Reset password, Deactivate
- **/admin/students/84** — Dialogs: Edit details → "Edit student" (15 fields); Edit academic record → "Academic record" (6 fields). Other clicks: Edit details, Edit academic record. Not clicked (changes data, or a table row): Transfer, Vacate, Suspend, Deactivate
- **/admin/students/roster/40** — Dialogs: Edit → "Edit student" (20 fields). Other clicks: Edit. Not clicked (changes data, or a table row): Deactivate, Remove
- **/admin/complaints/49** — Dialogs: View photo 1 full size → "Photo 1 of 1" (0 fields). Other clicks: View photo 1 full size. Not clicked (changes data, or a table row): Copy HHD-2026-000049, Add remark, Reopen
- **/admin/outpasses/60** — Downloads: Download Outpass → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download invite.png → invite.png (80 B). Not clicked (changes data, or a table row): Print Outpass, Revoke outpass
- **/admin/academic/classes/7** — Dialogs: Add existing students → "Add students to E1" (3 fields). Other clicks: Add existing students, Import Excel (no file), Import Excel. Not clicked (changes data, or a table row): Classes, Change mentor (disabled), Remove mentor
- **/admin/students/imports/bbb2a1df-faa8-4b68-9995-169ad0c075a8** — Tabs: All rows (4), Needs attention, Ready (0), Warnings (3), Invalid (0), Duplicates (0), Conflicts (0), Already exist (0), Updates (0), Excluded (1), Imported, Not imported. Downloads: Error report (CSV) → Import_errors_e2e-import-2.csv (1265 B); Summary (CSV) → Import_summary_e2e-import-2.csv (344 B)
- **/admin/reports/complaints/dashboard** — Tabs: Complaints, Outpass, Report history, Email schedules. Dialogs: Export PDF → dialog. Downloads: Export CSV → analytics-dashboard_2026-11-21_2026-12-20.csv (1856 B). Other clicks: More filters, Export PDF (opened export options), Show table, Assigned713% → /admin/complaints. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, Next page, Pending1426%, Emergency713%, High713%, Medium2038%, Low1936%
- **/admin/reports/complaints/register** — Tabs: Complaints, Outpass, Report history, Email schedules. Dialogs: Export PDF → dialog. Downloads: Export CSV → DSU_Complaint_Report.csv (9725 B). Other clicks: More filters, Export PDF (opened export options), Details for HHD-2026-000053, Details for HHD-2026-000052, Details for HHD-2026-000051, Details for HHD-2026-000050, Details for HHD-2026-000049, Details for HHD-2026-000048, Details for HHD-2026-000047, Details for HHD-2026-000046, Details for HHD-2026-000045, Details for HHD-2026-000044, Details for HHD-2026-000043, Details for HHD-2026-000042, Details for HHD-2026-000041, Details for HHD-2026-000040, Details for HHD-2026-000039, Details for HHD-2026-000038, Details for HHD-2026-000037, Details for HHD-2026-000036, Details for HHD-2026-000035, Details for HHD-2026-000034. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, 3, Next page
- **/admin/reports/complaints/summary** — Tabs: Complaints, Outpass, Report history, Email schedules, , , , , , , , . Downloads: CSV → monthly-trends-2026-12-20.csv (78 B)
- **/admin/reports/complaints/hostels** — Tabs: Complaints, Outpass, Report history, Email schedules. Dialogs: Export PDF → dialog. Downloads: Export CSV → hostel-performance_2026-11-21_2026-12-20.csv (479 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/admin/reports/complaints/maintenance** — Tabs: Complaints, Outpass, Report history, Email schedules. Dialogs: Export PDF → dialog. Downloads: Export CSV → maintenance-reports_2026-11-21_2026-12-20.csv (2359 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/admin/reports/complaints/staff** — Tabs: Complaints, Outpass, Report history, Email schedules. Dialogs: Export PDF → dialog. Downloads: Export CSV → staff-performance_2026-11-21_2026-12-20.csv (1101 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/admin/reports/complaints/feedback** — Tabs: Complaints, Outpass, Report history, Email schedules. Dialogs: Export PDF → dialog. Downloads: Export CSV → student-feedback_2026-11-21_2026-12-20.csv (1540 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/admin/reports/complaints/students** — Tabs: Complaints, Outpass, Report history, Email schedules. Dialogs: Export PDF → dialog. Downloads: Export CSV → student-analytics_2026-11-21_2026-12-20.csv (2720 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Apply filters, Clear filters, Refresh, E2E Quality Assurance1428% (disabled), Computer Applications (QA)1122% (disabled), Data Science (QA)1020% (disabled), Cyber Security (QA)510% (disabled), Information Technology24% (disabled), Computer Science and Engineering24% (disabled), Civil Engineering12% (disabled), Other510% (disabled), Active3468% (disabled), Awaiting registration918% (disabled), Inactive714% (disabled), Manual3672% (disabled), College roster816% (disabled), Excel import612% (disabled)
- **/admin/reports/complaints/monthly** — Tabs: Complaints, Outpass, Report history, Email schedules, , . Downloads: PDF → hostel-complaints-report-2026-12-01-to-2026-12-10.pdf (10076 B); CSV → hostel-complaints-report-2026-12-01-to-2026-12-10.csv (2935 B). Other clicks: Preview. Not clicked (changes data, or a table row): Email after generating, Generate, Close preview
- **/admin/reports/outpass** — Tabs: Complaints, Outpass, Report history, Email schedules. Downloads: PDF → DSU_Outpass_monthly_2026-12-01_2026-12-20.pdf (14907 B); Excel → DSU_Outpass_monthly_2026-12-01_2026-12-20.xlsx (20157 B); CSV → DSU_Outpass_monthly_2026-12-01_2026-12-20.csv (10771 B). Other clicks: More filters. Not clicked (changes data, or a table row): Previous page (disabled), 1, 2, 3, Next page
- **/admin/reports/history** — Tabs: Complaints, Outpass, Report history, Email schedules, , . Dialogs: View report details → "#23 · Monthly Management Report (month to date)" (0 fields). Downloads: Download PDF → DSU_Monthly_Report_December_2026.pdf (55830 B). Other clicks: View report details. Not clicked (changes data, or a table row): Resend email, Delete report
- **/admin/reports/settings** — Tabs: Complaints, Outpass, Report history, Email schedules. Downloads: Download sample → DSU_Weekly_Report_2026-12-07_to_2026-12-13_PREVIEW.pdf (51311 B). Other clicks: Add, Preview report. Not clicked (changes data, or a table row): Send this report automatically, Graphical analytics, Detailed complaint records, Staff performance, Student feedback, Save settings (disabled), Send test email, Send report now (disabled), Remove [an external report recipient], Remove supervisor.food@example.com, Remove admin1@example.com

</details>

## Warden — signed in as E2E-WRD (25 pages, 147s)

Sidebar: Dashboard · Hostel Complaints · Reports · Warden Dashboard · Student Management · Outpass Requests · Emergency Requests · Approved Outpasses · Rejected Outpasses · Student Outpass History · Outpass Notices · Notifications · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/warden` | Welcome, E2E Warden Lakshmi | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/warden/complaints` | Complaints | 22 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/warden/reports` | Reports | 30 | 4 | 3 | 1 | 1 | 0 | 0 |
| `/warden/outpass` | Welcome, E2E Warden Lakshmi | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/warden/students` | Students | 20 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/warden/outpasses/pending` | Outpass Requests | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/warden/outpasses/emergency` | Emergency Requests | 7 | 3 | 0 | 0 | 0 | 0 | 0 |
| `/warden/outpasses/approved` | Approved Outpasses | 15 | 8 | 0 | 0 | 2 | 0 | 0 |
| `/warden/outpasses/rejected` | Rejected Outpasses | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| `/warden/outpasses/students` | Student Outpass History | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/warden/outpasses/notifications` | Outpass Notifications | 7 | 0 | 4 | 0 | 0 | 0 | 0 |
| `/warden/notifications` | Notifications | 40 | 4 | 2 | 0 | 0 | 0 | 0 |
| `/warden/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/warden/complaints/49` | Broken bed frame | 6 | 1 | 0 | 1 | 0 | 0 | 0 |
| `/warden/outpasses/60` | DSU-OP-2026-000042 | 5 | 2 | 0 | 0 | 2 | 0 | 0 |
| `/warden/students/84` | Arjun Testcase | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/warden/reports/complaints/dashboard` | Reports | 30 | 4 | 3 | 1 | 1 | 0 | 0 |
| `/warden/reports/complaints/register` | Reports | 34 | 22 | 3 | 1 | 1 | 0 | 0 |
| `/warden/reports/complaints/hostels` | Reports | 15 | 3 | 3 | 1 | 1 | 0 | 0 |
| `/warden/reports/complaints/maintenance` | Reports | 16 | 4 | 3 | 1 | 1 | 0 | 0 |
| `/warden/reports/complaints/staff` | Reports | 15 | 3 | 3 | 1 | 1 | 0 | 0 |
| `/warden/reports/complaints/feedback` | Reports | 15 | 3 | 3 | 1 | 1 | 0 | 0 |
| `/warden/reports/complaints/students` | Reports | 24 | 4 | 3 | 1 | 1 | 0 | 0 |
| `/warden/reports/outpass` | Reports | 9 | 4 | 3 | 0 | 3 | 0 | 0 |
| `/warden/reports/history` | Reports | 7 | 2 | 3 | 1 | 1 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/warden** — read-only page
- **/warden/complaints** — Downloads: Export CSV → complaints-2026-12-20.csv (3504 B)
- **/warden/reports** — Tabs: Complaints, Outpass, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → analytics-dashboard_2026-11-21_2026-12-20.csv (1463 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, Next page, Pending421%, Assigned00% (disabled), In progress211%, Resolved421%, Rejected / cancelled947%, Emergency526%, High316%, Medium421%, Low737%
- **/warden/outpass** — Other clicks: Show table. Not clicked (changes data, or a table row): Approved583% (disabled), Rejected117% (disabled)
- **/warden/students** — Not clicked (changes data, or a table row): Choose columns, Sort by Student, Sort by Department, Sort by Room, Sort by Complaints, Sort by Last sign-in, Actions for Arjun Testcase, Actions for Divya Testcase, Actions for Karthik Testcase, Actions for Resend Check ZDTY
- **/warden/outpasses/pending** — Other clicks: More filters
- **/warden/outpasses/emergency** — Other clicks: More filters, View DSU-OP-2026-000045 → /warden/outpasses/64, View DSU-OP-2026-000038 → /warden/outpasses/52
- **/warden/outpasses/approved** — Downloads: Download DSU-OP-2026-000042 → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download DSU-OP-2026-000035 → DSU_Outpass_26E2E001_DSU-OP-2026-000035.pdf (24261 B). Other clicks: More filters, View DSU-OP-2026-000046 → /warden/outpasses/65, View DSU-OP-2026-000045 → /warden/outpasses/64, View DSU-OP-2026-000042 → /warden/outpasses/60, View DSU-OP-2026-000038 → /warden/outpasses/52, View DSU-OP-2026-000035 → /warden/outpasses/48
- **/warden/outpasses/rejected** — Other clicks: More filters, View DSU-OP-2026-000050 → /warden/outpasses/69
- **/warden/outpasses/students** — read-only page
- **/warden/outpasses/notifications** — Tabs: All, Unread, Read, Acknowledged. Not clicked (changes data, or a table row): Mark as read
- **/warden/notifications** — Tabs: All, Unread2. Other clicks: New complaint HHD-2026-000053Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.7 minutes ago → /warden/complaints/53, New complaint HHD-2026-000052Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.21 minutes ago → /warden/complaints/52, New complaint HHD-2026-000051Karthik Testcase reported "Study table wobbly" in E2E · Block A · Room E102.21 minutes ago → /warden/complaints/51, New complaint HHD-2026-000050Divya Testcase reported "Cupboard lock jammed" in E2E · Block A · Room E101.21 minutes ago → /warden/complaints/50. Not clicked (changes data, or a table row): Mark all as read, Delete notification: Reopened: HHD-2026-000052, Delete notification: Reopened: HHD-2026-000050, Previous page (disabled), 1, 2, 3, Next page
- **/warden/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/warden/complaints/49** — Dialogs: View photo 1 full size → "Photo 1 of 1" (0 fields). Other clicks: View photo 1 full size. Not clicked (changes data, or a table row): Copy HHD-2026-000049, Add remark
- **/warden/outpasses/60** — Downloads: Download Outpass → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download invite.png → invite.png (80 B). Not clicked (changes data, or a table row): Print Outpass
- **/warden/students/84** — Not clicked (changes data, or a table row): Recommend deactivation
- **/warden/reports/complaints/dashboard** — Tabs: Complaints, Outpass, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → analytics-dashboard_2026-11-21_2026-12-20.csv (1463 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, Next page, Pending421%, Assigned00% (disabled), In progress211%, Resolved421%, Rejected / cancelled947%, Emergency526%, High316%, Medium421%, Low737%
- **/warden/reports/complaints/register** — Tabs: Complaints, Outpass, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → DSU_Complaint_Report.csv (3640 B). Other clicks: More filters, Export PDF (opened export options), Details for HHD-2026-000053, Details for HHD-2026-000052, Details for HHD-2026-000051, Details for HHD-2026-000050, Details for HHD-2026-000049, Details for HHD-2026-000048, Details for HHD-2026-000047, Details for HHD-2026-000046, Details for HHD-2026-000045, Details for HHD-2026-000044, Details for HHD-2026-000043, Details for HHD-2026-000042, Details for HHD-2026-000041, Details for HHD-2026-000040, Details for HHD-2026-000039, Details for HHD-2026-000038, Details for HHD-2026-000037, Details for HHD-2026-000036, Details for HHD-2026-000035. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/warden/reports/complaints/hostels** — Tabs: Complaints, Outpass, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → hostel-performance_2026-11-21_2026-12-20.csv (258 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/warden/reports/complaints/maintenance** — Tabs: Complaints, Outpass, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → maintenance-reports_2026-11-21_2026-12-20.csv (1209 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/warden/reports/complaints/staff** — Tabs: Complaints, Outpass, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → staff-performance_2026-11-21_2026-12-20.csv (409 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/warden/reports/complaints/feedback** — Tabs: Complaints, Outpass, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → student-feedback_2026-11-21_2026-12-20.csv (763 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/warden/reports/complaints/students** — Tabs: Complaints, Outpass, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → student-analytics_2026-11-21_2026-12-20.csv (2126 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Apply filters, Clear filters, Refresh, E2E Quality Assurance8100% (disabled), Awaiting registration450% (disabled), Active450% (disabled), Manual8100% (disabled)
- **/warden/reports/outpass** — Tabs: Complaints, Outpass, Report history. Downloads: PDF → DSU_Outpass_hostel_2026-12-20.pdf (4569 B); Excel → DSU_Outpass_hostel_2026-12-20.xlsx (11708 B); CSV → DSU_Outpass_hostel_2026-12-20.csv (1270 B). Other clicks: More filters
- **/warden/reports/history** — Tabs: Complaints, Outpass, Report history. Dialogs: View report details → "#22 · Hostel Performance Report" (0 fields). Downloads: Download PDF → DSU_Hostel_Performance_Report_2026-11-21_to_2026-12-20.pdf (27984 B). Other clicks: View report details

</details>

## Estate manager — signed in as E2E-EST (13 pages, 79s)

Sidebar: Dashboard · Complaints · Reports · Notifications · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/estate` | Welcome, E2E Estate Manager Arul | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/estate/complaints` | Complaints | 22 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/estate/reports` | Reports | 29 | 4 | 2 | 1 | 1 | 0 | 0 |
| `/estate/notifications` | Notifications | 40 | 4 | 2 | 0 | 0 | 0 | 0 |
| `/estate/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/estate/complaints/50` | Cupboard lock jammed | 5 | 1 | 0 | 1 | 0 | 0 | 0 |
| `/estate/reports/complaints/dashboard` | Reports | 29 | 4 | 2 | 1 | 1 | 0 | 0 |
| `/estate/reports/complaints/register` | Reports | 33 | 22 | 2 | 1 | 1 | 0 | 0 |
| `/estate/reports/complaints/hostels` | Reports | 14 | 3 | 2 | 1 | 1 | 0 | 0 |
| `/estate/reports/complaints/maintenance` | Reports | 15 | 4 | 2 | 1 | 1 | 0 | 0 |
| `/estate/reports/complaints/staff` | Reports | 14 | 3 | 2 | 1 | 1 | 0 | 0 |
| `/estate/reports/complaints/feedback` | Reports | 14 | 3 | 2 | 1 | 1 | 0 | 0 |
| `/estate/reports/history` | Reports | 4 | 0 | 2 | 0 | 0 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/estate** — read-only page
- **/estate/complaints** — Downloads: Export CSV → complaints-2026-12-20.csv (3504 B)
- **/estate/reports** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → analytics-dashboard_2026-11-21_2026-12-20.csv (1463 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, Next page, Pending421%, Assigned00% (disabled), In progress211%, Resolved421%, Rejected / cancelled947%, Emergency526%, High316%, Medium421%, Low737%
- **/estate/notifications** — Tabs: All, Unread32. Other clicks: New complaint HHD-2026-000053Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.8 minutes ago → /estate/complaints/53, New complaint HHD-2026-000052Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.23 minutes ago → /estate/complaints/52, New complaint HHD-2026-000051Karthik Testcase reported "Study table wobbly" in E2E · Block A · Room E102.23 minutes ago → /estate/complaints/51, New complaint HHD-2026-000050Divya Testcase reported "Cupboard lock jammed" in E2E · Block A · Room E101.23 minutes ago → /estate/complaints/50. Not clicked (changes data, or a table row): Mark all as read, Delete notification: Reopened: HHD-2026-000052, Delete notification: Reopened: HHD-2026-000050, Delete notification: Reopened: HHD-2026-000047, Delete notification: Reopened: HHD-2026-000045, Previous page (disabled), 1, 2, 3, Next page
- **/estate/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/estate/complaints/50** — Dialogs: View photo 1 full size → "Photo 1 of 1" (0 fields). Other clicks: View photo 1 full size. Not clicked (changes data, or a table row): Copy HHD-2026-000050, Add remark
- **/estate/reports/complaints/dashboard** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → analytics-dashboard_2026-11-21_2026-12-20.csv (1463 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, Next page, Pending421%, Assigned00% (disabled), In progress211%, Resolved421%, Rejected / cancelled947%, Emergency526%, High316%, Medium421%, Low737%
- **/estate/reports/complaints/register** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → DSU_Complaint_Report.csv (3640 B). Other clicks: More filters, Export PDF (opened export options), Details for HHD-2026-000053, Details for HHD-2026-000052, Details for HHD-2026-000051, Details for HHD-2026-000050, Details for HHD-2026-000049, Details for HHD-2026-000048, Details for HHD-2026-000047, Details for HHD-2026-000046, Details for HHD-2026-000045, Details for HHD-2026-000044, Details for HHD-2026-000043, Details for HHD-2026-000042, Details for HHD-2026-000041, Details for HHD-2026-000040, Details for HHD-2026-000039, Details for HHD-2026-000038, Details for HHD-2026-000037, Details for HHD-2026-000036, Details for HHD-2026-000035. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/estate/reports/complaints/hostels** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → hostel-performance_2026-11-21_2026-12-20.csv (258 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/estate/reports/complaints/maintenance** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → maintenance-reports_2026-11-21_2026-12-20.csv (1209 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/estate/reports/complaints/staff** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → staff-performance_2026-11-21_2026-12-20.csv (409 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/estate/reports/complaints/feedback** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → student-feedback_2026-11-21_2026-12-20.csv (763 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/estate/reports/history** — Tabs: Complaints, Report history

</details>

## Supervisor — signed in as E2E-SUP (13 pages, 84s)

Sidebar: Dashboard · Complaints · Reports · Notifications · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/supervisor` | Welcome, E2E Supervisor Kala | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/supervisor/complaints` | Complaints | 14 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/supervisor/reports` | Reports | 29 | 4 | 2 | 1 | 1 | 0 | 0 |
| `/supervisor/notifications` | Notifications | 39 | 4 | 2 | 0 | 0 | 0 | 0 |
| `/supervisor/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/supervisor/complaints/49` | Broken bed frame | 6 | 1 | 0 | 1 | 0 | 0 | 0 |
| `/supervisor/reports/complaints/dashboard` | Reports | 29 | 4 | 2 | 1 | 1 | 0 | 0 |
| `/supervisor/reports/complaints/register` | Reports | 25 | 14 | 2 | 1 | 1 | 0 | 0 |
| `/supervisor/reports/complaints/hostels` | Reports | 14 | 3 | 2 | 1 | 1 | 0 | 0 |
| `/supervisor/reports/complaints/maintenance` | Reports | 15 | 4 | 2 | 1 | 1 | 0 | 0 |
| `/supervisor/reports/complaints/staff` | Reports | 14 | 3 | 2 | 1 | 1 | 0 | 0 |
| `/supervisor/reports/complaints/feedback` | Reports | 14 | 3 | 2 | 1 | 1 | 0 | 0 |
| `/supervisor/reports/history` | Reports | 4 | 0 | 2 | 0 | 0 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/supervisor** — read-only page
- **/supervisor/complaints** — Downloads: Export CSV → complaints-2026-12-20.csv (2206 B)
- **/supervisor/reports** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → analytics-dashboard_2026-11-21_2026-12-20.csv (1466 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, Next page, Pending218%, Assigned00% (disabled), In progress00% (disabled), Resolved436%, Rejected / cancelled545%, Emergency327%, High218%, Medium218%, Low436%
- **/supervisor/notifications** — Tabs: All, Unread2. Other clicks: New complaint HHD-2026-000053Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.10 minutes ago → /supervisor/complaints/53, New complaint HHD-2026-000052Arjun Testcase reported "Study table wobbly" in E2E · Block A · Room E101.24 minutes ago → /supervisor/complaints/52, New complaint HHD-2026-000051Karthik Testcase reported "Study table wobbly" in E2E · Block A · Room E102.24 minutes ago → /supervisor/complaints/51, New complaint HHD-2026-000050Divya Testcase reported "Cupboard lock jammed" in E2E · Block A · Room E101.24 minutes ago → /supervisor/complaints/50. Not clicked (changes data, or a table row): Mark all as read, Delete notification: Reopened: HHD-2026-000050, Previous page (disabled), 1, 2, Next page
- **/supervisor/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/supervisor/complaints/49** — Dialogs: View photo 1 full size → "Photo 1 of 1" (0 fields). Other clicks: View photo 1 full size. Not clicked (changes data, or a table row): Copy HHD-2026-000049, Add remark
- **/supervisor/reports/complaints/dashboard** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → analytics-dashboard_2026-11-21_2026-12-20.csv (1466 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh, Previous page (disabled), 1, 2, Next page, Pending218%, Assigned00% (disabled), In progress00% (disabled), Resolved436%, Rejected / cancelled545%, Emergency327%, High218%, Medium218%, Low436%
- **/supervisor/reports/complaints/register** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → DSU_Complaint_Report.csv (2229 B). Other clicks: More filters, Export PDF (opened export options), Details for HHD-2026-000053, Details for HHD-2026-000052, Details for HHD-2026-000051, Details for HHD-2026-000050, Details for HHD-2026-000049, Details for HHD-2026-000047, Details for HHD-2026-000046, Details for HHD-2026-000045, Details for HHD-2026-000044, Details for HHD-2026-000043, Details for HHD-2026-000039. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/supervisor/reports/complaints/hostels** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → hostel-performance_2026-11-21_2026-12-20.csv (235 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/supervisor/reports/complaints/maintenance** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → maintenance-reports_2026-11-21_2026-12-20.csv (999 B). Other clicks: More filters, Export PDF (opened export options), Show table. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/supervisor/reports/complaints/staff** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → staff-performance_2026-11-21_2026-12-20.csv (409 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/supervisor/reports/complaints/feedback** — Tabs: Complaints, Report history. Dialogs: Export PDF → dialog. Downloads: Export CSV → student-feedback_2026-11-21_2026-12-20.csv (763 B). Other clicks: More filters, Export PDF (opened export options). Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/supervisor/reports/history** — Tabs: Complaints, Report history

</details>

## Maintenance staff — signed in as E2E-STF-01 (8 pages, 38s)

Sidebar: Dashboard · My Assigned Complaints · In Progress · Completed Work · My Performance · Notifications · Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/staff` | Welcome, E2E | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/staff/assigned` | My assigned complaints | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/staff/in-progress` | In progress | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/staff/completed` | Completed work | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/staff/analytics/staff` | My Performance | 11 | 2 | 0 | 0 | 1 | 0 | 0 |
| `/staff/notifications` | Notifications | 31 | 5 | 2 | 0 | 0 | 0 | 0 |
| `/staff/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/staff/complaints/49` | Broken bed frame | 5 | 1 | 0 | 1 | 0 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/staff** — read-only page
- **/staff/assigned** — read-only page
- **/staff/in-progress** — read-only page
- **/staff/completed** — read-only page
- **/staff/analytics/staff** — Downloads: Export CSV → my-performance_2026-11-21_2026-12-20.csv (327 B). Other clicks: More filters. Not clicked (changes data, or a table row): Emergency, High, Medium, Low, Apply filters, Clear filters, Refresh
- **/staff/notifications** — Tabs: All, Unread2. Other clicks: New complaint assigned: HHD-2026-000053"Study table wobbly" in E2E · Block A · Room E101. Priority: Medium. Note: Fix the chair.6 minutes ago → /staff/complaints/53, New complaint assigned: HHD-2026-000049"Broken bed frame" in E2E · Block A · Room E101. Priority: Emergency. Note: Bring a spare frame.20 minutes ago → /staff/complaints/49, New complaint assigned: HHD-2026-000044"Broken bed frame" in E2E · Block A · Room E101. Priority: Emergency. Note: Bring a spare frame.21 minutes ago → /staff/complaints/44, New complaint assigned: HHD-2026-000040"Broken bed frame" in E2E · Block A · Room E101. Priority: Emergency. Note: Bring a spare frame.21 minutes ago → /staff/complaints/40, New complaint assigned: HHD-2026-000035"Broken bed frame" in E2E · Block A · Room E101. Priority: Emergency. Note: Bring a spare frame.22 minutes ago → /staff/complaints/35. Not clicked (changes data, or a table row): Mark all as read, Delete notification: HHD-2026-000053 verified, Delete notification: HHD-2026-000050 verified, Delete notification: HHD-2026-000049 verified, Delete notification: HHD-2026-000044 verified
- **/staff/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/staff/complaints/49** — Dialogs: View photo 1 full size → "Photo 1 of 1" (0 fields). Other clicks: View photo 1 full size. Not clicked (changes data, or a table row): Copy HHD-2026-000049

</details>

## Student — signed in as 26E2E001 (17 pages, 60s)

Sidebar: Dashboard · Raise Complaint · My Complaints · Track Complaint · Complaint History · Outpass Dashboard · Apply Outpass · My Applications · Approval Tracking · Approved Outpasses · Generate Outpass · Outpass History · Notifications · Feedback · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/student` | Welcome, Arjun | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/student/complaints/new` | Raise a complaint | 4 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/student/complaints` | My complaints | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/student/track` | Track a complaint | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/student/history` | Complaint history | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/student/outpass` | DSU GatePass | 8 | 4 | 0 | 0 | 2 | 0 | 0 |
| `/student/outpasses/new` | Apply Outpass | 5 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/student/outpasses` | My Applications | 10 | 5 | 0 | 0 | 2 | 0 | 0 |
| `/student/outpasses/tracking` | Approval Tracking | 4 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/student/outpasses/approved` | Approved Outpasses | 8 | 4 | 0 | 0 | 2 | 0 | 0 |
| `/student/outpasses/generate` | Generate Outpass | 6 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/student/outpasses/history` | Outpass History | 8 | 4 | 0 | 0 | 2 | 0 | 0 |
| `/student/notifications` | Notifications | 42 | 0 | 2 | 0 | 0 | 0 | 0 |
| `/student/feedback` | Feedback | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/student/profile` | My profile | 7 | 2 | 0 | 1 | 0 | 0 | 0 |
| `/student/complaints/49` | Broken bed frame | 7 | 2 | 0 | 1 | 0 | 0 | 0 |
| `/student/outpasses/60` | DSU-OP-2026-000042 | 5 | 2 | 0 | 0 | 2 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/student** — read-only page
- **/student/complaints/new** — Other clicks: Add photos or drag them hereJPG, PNG, WebP · up to 5 MB each · 5 of 5 remaining. Not clicked (changes data, or a table row): Submit complaint
- **/student/complaints** — read-only page
- **/student/track** — Not clicked (changes data, or a table row): Track complaint
- **/student/history** — read-only page
- **/student/outpass** — Downloads: Download DSU-OP-2026-000042 → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download DSU-OP-2026-000035 → DSU_Outpass_26E2E001_DSU-OP-2026-000035.pdf (24261 B). Other clicks: View DSU-OP-2026-000042 → /student/outpasses/60, View DSU-OP-2026-000035 → /student/outpasses/48
- **/student/outpasses/new** — Other clicks: Add documents. Not clicked (changes data, or a table row): Save draft, Submit application
- **/student/outpasses** — Downloads: Download DSU-OP-2026-000042 → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download DSU-OP-2026-000035 → DSU_Outpass_26E2E001_DSU-OP-2026-000035.pdf (24261 B). Other clicks: View DSU-OP-2026-000042 → /student/outpasses/60, View draft → /student/outpasses/54/edit, View DSU-OP-2026-000035 → /student/outpasses/48
- **/student/outpasses/tracking** — Downloads: Download Outpass → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B). Not clicked (changes data, or a table row): Print Outpass
- **/student/outpasses/approved** — Downloads: Download DSU-OP-2026-000042 → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download DSU-OP-2026-000035 → DSU_Outpass_26E2E001_DSU-OP-2026-000035.pdf (24261 B). Other clicks: View DSU-OP-2026-000042 → /student/outpasses/60, View DSU-OP-2026-000035 → /student/outpasses/48
- **/student/outpasses/generate** — Downloads: Download Outpass → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B). Not clicked (changes data, or a table row): Print Outpass
- **/student/outpasses/history** — Downloads: Download DSU-OP-2026-000042 → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download DSU-OP-2026-000035 → DSU_Outpass_26E2E001_DSU-OP-2026-000035.pdf (24261 B). Other clicks: View DSU-OP-2026-000042 → /student/outpasses/60, View DSU-OP-2026-000035 → /student/outpasses/48
- **/student/notifications** — Tabs: All, Unread8. Not clicked (changes data, or a table row): Mark all as read, Delete notification: HHD-2026-000053 closed, Delete notification: HHD-2026-000053 resolved, Delete notification: HHD-2026-000053 accepted, Delete notification: HHD-2026-000053 under review, Delete notification: AD approved your outpass, Delete notification: HOD approved your outpass, Delete notification: Mentor approved your outpass, Delete notification: Dean approved your outpass, Previous page (disabled), 1, 2, 3, 4, 5, Next page
- **/student/feedback** — Not clicked (changes data, or a table row): Submit feedback
- **/student/profile** — Dialogs: Edit mobile → "Update mobile number" (1 fields). Other clicks: Edit mobile, Show password. Not clicked (changes data, or a table row): Update password
- **/student/complaints/49** — Dialogs: View photo 1 full size → "Photo 1 of 1" (0 fields). Other clicks: Edit, View photo 1 full size. Not clicked (changes data, or a table row): Copy HHD-2026-000049, Not fixed? Reopen
- **/student/outpasses/60** — Downloads: Download Outpass → DSU_Outpass_26E2E001_DSU-OP-2026-000042.pdf (24265 B); Download invite.png → invite.png (80 B). Not clicked (changes data, or a table row): Print Outpass

</details>

## Mentor — signed in as E2E-MEN (13 pages, 88s)

Sidebar: Dashboard · Assigned Students · Pending Approvals · Emergency Requests · Approved · Rejected · Forwarded to HOD · Approval History · Reports · Notifications · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/mentor` | Welcome, E2E Mentor Priya | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/students` | Assigned Students | 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/outpasses/pending` | Pending Approvals | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/outpasses/emergency` | Emergency Requests | 7 | 3 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/outpasses/approved` | Approved | 23 | 11 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/outpasses/rejected` | Rejected | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/outpasses/forwarded` | Forwarded to HOD | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/outpasses/history` | Approval History | 25 | 12 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/reports` | Reports | 6 | 4 | 0 | 0 | 3 | 0 | 0 |
| `/mentor/notifications` | Notifications | 39 | 0 | 2 | 0 | 0 | 0 | 0 |
| `/mentor/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/mentor/outpasses/60` | DSU-OP-2026-000042 | 3 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/mentor/reports/outpass` | Reports | 6 | 4 | 0 | 0 | 3 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/mentor** — read-only page
- **/mentor/students** — read-only page
- **/mentor/outpasses/pending** — Other clicks: More filters
- **/mentor/outpasses/emergency** — Other clicks: More filters, View DSU-OP-2026-000045 → /mentor/outpasses/64, View DSU-OP-2026-000038 → /mentor/outpasses/52
- **/mentor/outpasses/approved** — Other clicks: More filters, View DSU-OP-2026-000050 → /mentor/outpasses/69, View DSU-OP-2026-000049 → /mentor/outpasses/68, View DSU-OP-2026-000048 → /mentor/outpasses/67, View DSU-OP-2026-000045 → /mentor/outpasses/64, View DSU-OP-2026-000043 → /mentor/outpasses/61, View DSU-OP-2026-000042 → /mentor/outpasses/60, View DSU-OP-2026-000040 → /mentor/outpasses/55, View DSU-OP-2026-000038 → /mentor/outpasses/52, View DSU-OP-2026-000036 → /mentor/outpasses/49, View DSU-OP-2026-000035 → /mentor/outpasses/48
- **/mentor/outpasses/rejected** — Other clicks: More filters, View DSU-OP-2026-000047 → /mentor/outpasses/66
- **/mentor/outpasses/forwarded** — Other clicks: More filters
- **/mentor/outpasses/history** — Other clicks: More filters, View DSU-OP-2026-000050 → /mentor/outpasses/69, View DSU-OP-2026-000049 → /mentor/outpasses/68, View DSU-OP-2026-000048 → /mentor/outpasses/67, View DSU-OP-2026-000047 → /mentor/outpasses/66, View DSU-OP-2026-000045 → /mentor/outpasses/64, View DSU-OP-2026-000043 → /mentor/outpasses/61, View DSU-OP-2026-000042 → /mentor/outpasses/60, View DSU-OP-2026-000040 → /mentor/outpasses/55, View DSU-OP-2026-000038 → /mentor/outpasses/52, View DSU-OP-2026-000036 → /mentor/outpasses/49, View DSU-OP-2026-000035 → /mentor/outpasses/48
- **/mentor/reports** — Downloads: PDF → DSU_Outpass_daily_2026-12-20_2026-12-20.pdf (5829 B); Excel → DSU_Outpass_daily_2026-12-20_2026-12-20.xlsx (13328 B); CSV → DSU_Outpass_daily_2026-12-20_2026-12-20.csv (3418 B). Other clicks: More filters
- **/mentor/notifications** — Tabs: All, Unread25. Not clicked (changes data, or a table row): Mark all as read, Previous page (disabled), 1, 2, Next page
- **/mentor/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/mentor/outpasses/60** — Downloads: Download invite.png → invite.png (80 B)
- **/mentor/reports/outpass** — Downloads: PDF → DSU_Outpass_daily_2026-12-20_2026-12-20.pdf (5829 B); Excel → DSU_Outpass_daily_2026-12-20_2026-12-20.xlsx (13328 B); CSV → DSU_Outpass_daily_2026-12-20_2026-12-20.csv (3418 B). Other clicks: More filters

</details>

## HOD — signed in as E2E-HOD (13 pages, 77s)

Sidebar: Dashboard · Department Students · Pending HOD Approvals · Emergency Requests · Approved · Rejected · Forwarded to AD · Approval History · Reports · Notifications · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/hod` | Welcome, E2E HOD Rajan | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/hod/students` | Department Students | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/hod/outpasses/pending` | Pending HOD Approvals | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/hod/outpasses/emergency` | Emergency Requests | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/hod/outpasses/approved` | Approved | 15 | 7 | 0 | 0 | 0 | 0 | 0 |
| `/hod/outpasses/rejected` | Rejected | 9 | 4 | 0 | 0 | 0 | 0 | 0 |
| `/hod/outpasses/forwarded` | Forwarded to AD | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/hod/outpasses/history` | Approval History | 21 | 10 | 0 | 0 | 0 | 0 | 0 |
| `/hod/reports` | Reports | 6 | 4 | 0 | 0 | 3 | 0 | 0 |
| `/hod/notifications` | Notifications | 23 | 0 | 2 | 0 | 0 | 0 | 0 |
| `/hod/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/hod/outpasses/60` | DSU-OP-2026-000042 | 3 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/hod/reports/outpass` | Reports | 6 | 4 | 0 | 0 | 3 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/hod** — read-only page
- **/hod/students** — read-only page
- **/hod/outpasses/pending** — Other clicks: More filters
- **/hod/outpasses/emergency** — Other clicks: More filters
- **/hod/outpasses/approved** — Other clicks: More filters, View DSU-OP-2026-000050 → /hod/outpasses/69, View DSU-OP-2026-000049 → /hod/outpasses/68, View DSU-OP-2026-000048 → /hod/outpasses/67, View DSU-OP-2026-000046 → /hod/outpasses/65, View DSU-OP-2026-000042 → /hod/outpasses/60, View DSU-OP-2026-000035 → /hod/outpasses/48
- **/hod/outpasses/rejected** — Other clicks: More filters, View DSU-OP-2026-000043 → /hod/outpasses/61, View DSU-OP-2026-000040 → /hod/outpasses/55, View DSU-OP-2026-000036 → /hod/outpasses/49
- **/hod/outpasses/forwarded** — Other clicks: More filters
- **/hod/outpasses/history** — Other clicks: More filters, View DSU-OP-2026-000050 → /hod/outpasses/69, View DSU-OP-2026-000049 → /hod/outpasses/68, View DSU-OP-2026-000048 → /hod/outpasses/67, View DSU-OP-2026-000046 → /hod/outpasses/65, View DSU-OP-2026-000043 → /hod/outpasses/61, View DSU-OP-2026-000042 → /hod/outpasses/60, View DSU-OP-2026-000040 → /hod/outpasses/55, View DSU-OP-2026-000036 → /hod/outpasses/49, View DSU-OP-2026-000035 → /hod/outpasses/48
- **/hod/reports** — Downloads: PDF → DSU_Outpass_daily_2026-12-20_2026-12-20.pdf (4882 B); Excel → DSU_Outpass_daily_2026-12-20_2026-12-20.xlsx (12181 B); CSV → DSU_Outpass_daily_2026-12-20_2026-12-20.csv (1876 B). Other clicks: More filters
- **/hod/notifications** — Tabs: All, Unread9. Not clicked (changes data, or a table row): Mark all as read
- **/hod/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/hod/outpasses/60** — Downloads: Download invite.png → invite.png (80 B)
- **/hod/reports/outpass** — Downloads: PDF → DSU_Outpass_daily_2026-12-20_2026-12-20.pdf (4882 B); Excel → DSU_Outpass_daily_2026-12-20_2026-12-20.xlsx (12181 B); CSV → DSU_Outpass_daily_2026-12-20_2026-12-20.csv (1876 B). Other clicks: More filters

</details>

## AD — signed in as E2E-AD (13 pages, 69s)

Sidebar: Dashboard · School Students · Pending AD Approvals · Emergency Requests · Approved · Rejected · Forwarded Onward · Approval History · Reports · Notifications · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/ad` | Welcome, E2E AD Meera | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/ad/students` | School Students | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/ad/outpasses/pending` | Pending AD Approvals | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/ad/outpasses/emergency` | Emergency Requests | 7 | 3 | 0 | 0 | 0 | 0 | 0 |
| `/ad/outpasses/approved` | Approved | 13 | 6 | 0 | 0 | 0 | 0 | 0 |
| `/ad/outpasses/rejected` | Rejected | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| `/ad/outpasses/forwarded` | Forwarded to Dean / Warden | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/ad/outpasses/history` | Approval History | 15 | 7 | 0 | 0 | 0 | 0 | 0 |
| `/ad/reports` | Reports | 6 | 4 | 0 | 0 | 3 | 0 | 0 |
| `/ad/notifications` | Notifications | 21 | 0 | 2 | 0 | 0 | 0 | 0 |
| `/ad/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/ad/outpasses/60` | DSU-OP-2026-000042 | 3 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/ad/reports/outpass` | Reports | 6 | 4 | 0 | 0 | 3 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/ad** — read-only page
- **/ad/students** — read-only page
- **/ad/outpasses/pending** — Other clicks: More filters
- **/ad/outpasses/emergency** — Other clicks: More filters, View DSU-OP-2026-000045 → /ad/outpasses/64, View DSU-OP-2026-000038 → /ad/outpasses/52
- **/ad/outpasses/approved** — Other clicks: More filters, View DSU-OP-2026-000050 → /ad/outpasses/69, View DSU-OP-2026-000049 → /ad/outpasses/68, View DSU-OP-2026-000046 → /ad/outpasses/65, View DSU-OP-2026-000042 → /ad/outpasses/60, View DSU-OP-2026-000035 → /ad/outpasses/48
- **/ad/outpasses/rejected** — Other clicks: More filters, View DSU-OP-2026-000048 → /ad/outpasses/67
- **/ad/outpasses/forwarded** — Other clicks: More filters
- **/ad/outpasses/history** — Other clicks: More filters, View DSU-OP-2026-000050 → /ad/outpasses/69, View DSU-OP-2026-000049 → /ad/outpasses/68, View DSU-OP-2026-000048 → /ad/outpasses/67, View DSU-OP-2026-000046 → /ad/outpasses/65, View DSU-OP-2026-000042 → /ad/outpasses/60, View DSU-OP-2026-000035 → /ad/outpasses/48
- **/ad/reports** — Downloads: PDF → DSU_Outpass_daily_2026-12-20_2026-12-20.pdf (4788 B); Excel → DSU_Outpass_daily_2026-12-20_2026-12-20.xlsx (12046 B); CSV → DSU_Outpass_daily_2026-12-20_2026-12-20.csv (1664 B). Other clicks: More filters
- **/ad/notifications** — Tabs: All, Unread8. Not clicked (changes data, or a table row): Mark all as read
- **/ad/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/ad/outpasses/60** — Downloads: Download invite.png → invite.png (80 B)
- **/ad/reports/outpass** — Downloads: PDF → DSU_Outpass_daily_2026-12-20_2026-12-20.pdf (4788 B); Excel → DSU_Outpass_daily_2026-12-20_2026-12-20.xlsx (12046 B); CSV → DSU_Outpass_daily_2026-12-20_2026-12-20.csv (1664 B). Other clicks: More filters

</details>

## Dean — signed in as E2E-DEAN (14 pages, 62s)

Sidebar: Dashboard · All Departments · Students · Pending Final Approvals · Emergency Requests · Approved Outpasses · Rejected Applications · Approval History · Analytics · Reports · Notifications · My Profile

| Page | Heading | Buttons | Clicked | Tabs | Dialogs | Downloads | API errors | Console |
|---|---|---|---|---|---|---|---|---|
| `/dean` | Welcome, E2E Dean Anand | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/dean/departments` | All Departments | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/dean/students` | Students | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| `/dean/outpasses/pending` | Pending Dean Approvals | 3 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/dean/outpasses/emergency` | Emergency Requests | 7 | 3 | 0 | 0 | 0 | 0 | 0 |
| `/dean/outpasses/approved` | Approved | 11 | 5 | 0 | 0 | 0 | 0 | 0 |
| `/dean/outpasses/rejected` | Rejected | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| `/dean/outpasses/history` | Approval History | 13 | 6 | 0 | 0 | 0 | 0 | 0 |
| `/dean/outpass-analytics` | Analytics | 11 | 2 | 0 | 0 | 0 | 0 | 0 |
| `/dean/reports` | Reports | 6 | 4 | 0 | 0 | 3 | 0 | 0 |
| `/dean/notifications` | Notifications | 19 | 0 | 2 | 0 | 0 | 0 | 0 |
| `/dean/profile` | My profile | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| `/dean/outpasses/60` | DSU-OP-2026-000042 | 3 | 1 | 0 | 0 | 1 | 0 | 0 |
| `/dean/reports/outpass` | Reports | 6 | 4 | 0 | 0 | 3 | 0 | 0 |

<details><summary>What was clicked on each page</summary>

- **/dean** — Other clicks: Show table. Not clicked (changes data, or a table row): Approved480% (disabled), Rejected120% (disabled)
- **/dean/departments** — read-only page
- **/dean/students** — read-only page
- **/dean/outpasses/pending** — Other clicks: More filters
- **/dean/outpasses/emergency** — Other clicks: More filters, View DSU-OP-2026-000045 → /dean/outpasses/64, View DSU-OP-2026-000038 → /dean/outpasses/52
- **/dean/outpasses/approved** — Other clicks: More filters, View DSU-OP-2026-000050 → /dean/outpasses/69, View DSU-OP-2026-000046 → /dean/outpasses/65, View DSU-OP-2026-000042 → /dean/outpasses/60, View DSU-OP-2026-000035 → /dean/outpasses/48
- **/dean/outpasses/rejected** — Other clicks: More filters, View DSU-OP-2026-000049 → /dean/outpasses/68
- **/dean/outpasses/history** — Other clicks: More filters, View DSU-OP-2026-000050 → /dean/outpasses/69, View DSU-OP-2026-000049 → /dean/outpasses/68, View DSU-OP-2026-000046 → /dean/outpasses/65, View DSU-OP-2026-000042 → /dean/outpasses/60, View DSU-OP-2026-000035 → /dean/outpasses/48
- **/dean/outpass-analytics** — Other clicks: More filters, Show table. Not clicked (changes data, or a table row): Approved480% (disabled), Rejected120% (disabled)
- **/dean/reports** — Downloads: PDF → DSU_Outpass_daily_2026-12-20_2026-12-20.pdf (4659 B); Excel → DSU_Outpass_daily_2026-12-20_2026-12-20.xlsx (11892 B); CSV → DSU_Outpass_daily_2026-12-20_2026-12-20.csv (1468 B). Other clicks: More filters
- **/dean/notifications** — Tabs: All, Unread7. Not clicked (changes data, or a table row): Mark all as read
- **/dean/profile** — Other clicks: Show password. Not clicked (changes data, or a table row): Update password
- **/dean/outpasses/60** — Downloads: Download invite.png → invite.png (80 B)
- **/dean/reports/outpass** — Downloads: PDF → DSU_Outpass_daily_2026-12-20_2026-12-20.pdf (4659 B); Excel → DSU_Outpass_daily_2026-12-20_2026-12-20.xlsx (11892 B); CSV → DSU_Outpass_daily_2026-12-20_2026-12-20.csv (1468 B). Other clicks: More filters

</details>
