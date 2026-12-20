# Appendix A — API endpoint catalog

384 endpoints. **Roles** = roles that got past authorization in the 2026-12-20 probe (anything other than 401/403). A role listed for a complaint action may still be refused for specific statuses by the workflow.

Abbreviations: Adm admin · Wdn warden · EM estate manager · Sup supervisor · Stf maintenance staff · Stu student · Men mentor · HOD · AD · Dean.

## /api/health (1)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/health` | public |

## /api/auth (7)

| Method | Path | Roles |
|---|---|---|
| POST | `/api/auth/login` | public |
| POST | `/api/auth/refresh` | public |
| POST | `/api/auth/logout` | public |
| GET | `/api/auth/me` | any signed-in user |
| POST | `/api/auth/change-password` | any signed-in user |
| POST | `/api/auth/forgot-password` | public |
| POST | `/api/auth/reset-password` | public |

## /api/registration (5)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/registration/qr/:token` | public |
| GET | `/api/registration/hostel-qr/:token` | public |
| POST | `/api/registration/start` | public |
| POST | `/api/registration/resend` | public |
| POST | `/api/registration/complete` | public |

## /api/files (1)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/files/complaint-images/:id` | signed URL |

## /api/notifications (4)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/notifications` | Adm, Wdn, EM, Sup, Stf, Stu, Men, HOD, AD, Dean |
| GET | `/api/notifications/unread-count` | Adm, Wdn, EM, Sup, Stf, Stu, Men, HOD, AD, Dean |
| POST | `/api/notifications/read-all` | Adm, Wdn, EM, Sup, Stf, Stu, Men, HOD, AD, Dean |
| POST | `/api/notifications/:id/read` | Adm, Wdn, EM, Sup, Stf, Stu, Men, HOD, AD, Dean |

## /api/admin (200)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/admin/admins` | Adm |
| GET | `/api/admin/academic-hierarchy` | Adm |
| GET | `/api/admin/academic/options` | Adm |
| GET | `/api/admin/academic/summary` | Adm |
| GET | `/api/admin/academic/runs` | Adm |
| GET | `/api/admin/academic/history` | Adm |
| POST | `/api/admin/academic/allocations` | — |
| POST | `/api/admin/academic/promotions/preview` | Adm |
| POST | `/api/admin/academic/promotions` | — |
| POST | `/api/admin/academic/classes/range` | Adm |
| GET | `/api/admin/academic/classes/:id` | Adm |
| PUT | `/api/admin/academic/classes/:id/mentor` | Adm |
| DELETE | `/api/admin/academic/classes/:id/mentor` | Adm |
| GET | `/api/admin/academic/:entity` | Adm |
| POST | `/api/admin/academic/:entity` | Adm |
| PATCH | `/api/admin/academic/:entity/:key` | Adm |
| DELETE | `/api/admin/academic/:entity/:key` | Adm |
| GET | `/api/admin/complaints` | Adm |
| GET | `/api/admin/complaints/lookups` | Adm |
| GET | `/api/admin/complaints/:id` | Adm |
| POST | `/api/admin/complaints/:id/review` | Adm |
| POST | `/api/admin/complaints/:id/forward` | Adm |
| POST | `/api/admin/complaints/:id/assign` | Adm |
| POST | `/api/admin/complaints/:id/priority` | Adm |
| POST | `/api/admin/complaints/:id/remarks` | Adm |
| POST | `/api/admin/complaints/:id/approve` | Adm |
| POST | `/api/admin/complaints/:id/rework` | Adm |
| POST | `/api/admin/complaints/:id/close` | Adm |
| POST | `/api/admin/complaints/:id/escalate` | Adm |
| POST | `/api/admin/complaints/:id/reject` | Adm |
| POST | `/api/admin/complaints/:id/cancel` | Adm |
| POST | `/api/admin/complaints/:id/reopen` | Adm |
| GET | `/api/admin/staff` | Adm |
| POST | `/api/admin/staff` | Adm |
| GET | `/api/admin/staff/:id` | Adm |
| PUT | `/api/admin/staff/:id` | Adm |
| POST | `/api/admin/staff/:id/status` | Adm |
| POST | `/api/admin/staff/:id/reset-password` | Adm |
| GET | `/api/admin/monthly-reports` | Adm |
| GET | `/api/admin/monthly-reports/preview` | Adm |
| POST | `/api/admin/monthly-reports` | Adm |
| GET | `/api/admin/monthly-reports/recipients` | Adm |
| POST | `/api/admin/monthly-reports/recipients` | Adm |
| PATCH | `/api/admin/monthly-reports/recipients/:id` | Adm |
| DELETE | `/api/admin/monthly-reports/recipients/:id` | Adm |
| GET | `/api/admin/monthly-reports/:id` | Adm |
| GET | `/api/admin/monthly-reports/:id/download` | Adm |
| POST | `/api/admin/monthly-reports/:id/email` | Adm |
| POST | `/api/admin/monthly-reports/:id/deliveries/:deliveryId/retry` | Adm |
| GET | `/api/admin/dashboard` | Adm |
| GET | `/api/admin/reports` | Adm |
| GET | `/api/admin/feedback` | Adm |
| GET | `/api/admin/audit-logs` | Adm |
| GET | `/api/admin/audit-logs/filters` | Adm |
| GET | `/api/admin/settings` | Adm |
| PUT | `/api/admin/settings` | Adm |
| GET | `/api/admin/outpasses/dashboard` | Adm |
| GET | `/api/admin/outpasses/students` | Adm |
| GET | `/api/admin/outpasses/filters` | Adm |
| GET | `/api/admin/outpasses/analytics` | Adm |
| GET | `/api/admin/outpasses/reports` | Adm |
| GET | `/api/admin/outpasses/reports/:type` | Adm |
| GET | `/api/admin/outpasses/audit-logs` | Adm |
| GET | `/api/admin/outpasses/report-schedules` | Adm |
| POST | `/api/admin/outpasses/report-schedules` | Adm |
| PATCH | `/api/admin/outpasses/report-schedules/:id` | Adm |
| DELETE | `/api/admin/outpasses/report-schedules/:id` | Adm |
| POST | `/api/admin/outpasses/report-deliveries/:id/retry` | Adm |
| GET | `/api/admin/outpasses` | Adm |
| GET | `/api/admin/outpasses/:id` | Adm |
| POST | `/api/admin/outpasses/:id/reassign` | Adm |
| PATCH | `/api/admin/outpasses/:id/revoke` | Adm |
| GET | `/api/admin/outpass-faculty` | Adm |
| GET | `/api/admin/schools` | Adm |
| POST | `/api/admin/schools` | Adm |
| PATCH | `/api/admin/schools/:id` | Adm |
| DELETE | `/api/admin/schools/:id` | Adm |
| GET | `/api/admin/mentor-assignments` | Adm |
| POST | `/api/admin/mentor-assignments` | Adm |
| PATCH | `/api/admin/mentor-assignments/:id` | Adm |
| DELETE | `/api/admin/mentor-assignments/:id` | Adm |
| GET | `/api/admin/hod-assignments` | Adm |
| POST | `/api/admin/hod-assignments` | Adm |
| PATCH | `/api/admin/hod-assignments/:id` | Adm |
| DELETE | `/api/admin/hod-assignments/:id` | Adm |
| GET | `/api/admin/ad-assignments` | Adm |
| POST | `/api/admin/ad-assignments` | Adm |
| PATCH | `/api/admin/ad-assignments/:id` | Adm |
| DELETE | `/api/admin/ad-assignments/:id` | Adm |
| GET | `/api/admin/dean-assignments` | Adm |
| POST | `/api/admin/dean-assignments` | Adm |
| PATCH | `/api/admin/dean-assignments/:id` | Adm |
| DELETE | `/api/admin/dean-assignments/:id` | Adm |
| GET | `/api/admin/outpass-types` | Adm |
| POST | `/api/admin/outpass-types` | Adm |
| PATCH | `/api/admin/outpass-types/:id` | Adm |
| GET | `/api/admin/calendar` | Adm |
| GET | `/api/admin/calendar/month` | Adm |
| POST | `/api/admin/calendar` | Adm |
| PUT | `/api/admin/calendar/:id` | Adm |
| DELETE | `/api/admin/calendar/:id` | Adm |
| GET | `/api/admin/outpass-policy` | Adm |
| PATCH | `/api/admin/outpass-policy` | Adm |
| GET | `/api/admin/student-imports/template` | Adm |
| GET | `/api/admin/student-imports/fields` | Adm |
| GET | `/api/admin/student-imports/settings` | Adm |
| PUT | `/api/admin/student-imports/settings` | Adm |
| GET | `/api/admin/student-imports` | Adm |
| POST | `/api/admin/student-imports` | Adm |
| GET | `/api/admin/student-imports/:id` | Adm |
| POST | `/api/admin/student-imports/:id/sheet` | Adm |
| POST | `/api/admin/student-imports/:id/mapping` | Adm |
| POST | `/api/admin/student-imports/:id/validate` | Adm |
| GET | `/api/admin/student-imports/:id/rows` | Adm |
| PATCH | `/api/admin/student-imports/:id/rows/:rowId` | Adm |
| POST | `/api/admin/student-imports/:id/rows/:rowId/reset` | Adm |
| POST | `/api/admin/student-imports/:id/confirm` | Adm |
| GET | `/api/admin/student-imports/:id/status` | Adm |
| POST | `/api/admin/student-imports/:id/cancel` | Adm |
| POST | `/api/admin/student-imports/:id/retry` | Adm |
| POST | `/api/admin/student-imports/:id/rollback` | Adm |
| GET | `/api/admin/student-imports/:id/errors` | Adm |
| GET | `/api/admin/student-imports/:id/summary.csv` | Adm |
| GET | `/api/admin/students/summary` | Adm |
| GET | `/api/admin/students/form-options` | Adm |
| GET | `/api/admin/students/room-options` | Adm |
| GET | `/api/admin/students/export` | Adm |
| POST | `/api/admin/students` | Adm |
| GET | `/api/admin/students/roster/:id` | Adm |
| PATCH | `/api/admin/students/roster/:id` | Adm |
| POST | `/api/admin/students/roster/:id/status` | Adm |
| PATCH | `/api/admin/students/:id` | Adm |
| GET | `/api/admin/academic-departments` | Adm |
| POST | `/api/admin/academic-departments` | Adm |
| PATCH | `/api/admin/academic-departments/:id` | Adm |
| GET | `/api/admin/users` | Adm |
| GET | `/api/admin/users/next-employee-code` | Adm |
| POST | `/api/admin/users` | Adm |
| GET | `/api/admin/users/:id` | Adm |
| PATCH | `/api/admin/users/:id` | Adm |
| POST | `/api/admin/users/:id/status` | Adm |
| POST | `/api/admin/users/:id/reset-password` | Adm |
| GET | `/api/admin/supervisors` | Adm |
| GET | `/api/admin/departments` | Adm |
| POST | `/api/admin/departments` | Adm |
| PATCH | `/api/admin/departments/:id` | Adm |
| DELETE | `/api/admin/departments/:id` | Adm |
| GET | `/api/admin/state-classifications` | Adm |
| POST | `/api/admin/state-classifications` | Adm |
| PATCH | `/api/admin/state-classifications/:id` | Adm |
| GET | `/api/admin/students` | Adm |
| POST | `/api/admin/students/bulk-deactivation/preview` | — |
| POST | `/api/admin/students/bulk-deactivation` | — |
| GET | `/api/admin/students/:id` | Adm |
| POST | `/api/admin/students/:id/deactivate` | Adm |
| POST | `/api/admin/students/:id/reactivate` | Adm |
| POST | `/api/admin/students/:id/status` | Adm |
| PATCH | `/api/admin/students/:id/academic` | Adm |
| GET | `/api/admin/deactivation-requests` | Adm |
| POST | `/api/admin/deactivation-requests/:id/decision` | Adm |
| GET | `/api/admin/email-deliveries` | Adm |
| POST | `/api/admin/email-deliveries/retry-failed` | — |
| POST | `/api/admin/email-deliveries/:id/retry` | Adm |
| GET | `/api/admin/login-attempts` | Adm |
| GET | `/api/admin/categories` | Adm |
| POST | `/api/admin/categories` | Adm |
| PUT | `/api/admin/categories/order` | Adm |
| PATCH | `/api/admin/categories/:id` | Adm |
| DELETE | `/api/admin/categories/:id` | Adm |
| POST | `/api/admin/categories/:id/problems` | Adm |
| PUT | `/api/admin/categories/:id/problems/order` | Adm |
| PATCH | `/api/admin/problems/:id` | Adm |
| DELETE | `/api/admin/problems/:id` | Adm |
| GET | `/api/admin/hostels` | Adm |
| POST | `/api/admin/hostels` | Adm |
| GET | `/api/admin/hostels/:id` | Adm |
| PUT | `/api/admin/hostels/:id` | Adm |
| POST | `/api/admin/hostels/:id/status` | Adm |
| POST | `/api/admin/hostels/:id/qr/regenerate` | Adm |
| POST | `/api/admin/hostels/:id/qr/status` | Adm |
| GET | `/api/admin/qr-codes/hostels` | Adm |
| POST | `/api/admin/hostels/:id/blocks` | Adm |
| GET | `/api/admin/blocks/:id` | Adm |
| PATCH | `/api/admin/blocks/:id` | Adm |
| DELETE | `/api/admin/blocks/:id` | Adm |
| POST | `/api/admin/blocks/:id/floors` | Adm |
| PATCH | `/api/admin/floors/:id` | Adm |
| DELETE | `/api/admin/floors/:id` | Adm |
| GET | `/api/admin/rooms` | Adm |
| POST | `/api/admin/rooms` | Adm |
| POST | `/api/admin/rooms/bulk` | — |
| GET | `/api/admin/rooms/:id` | Adm |
| PATCH | `/api/admin/rooms/:id` | Adm |
| POST | `/api/admin/rooms/:id/students` | Adm |
| POST | `/api/admin/rooms/:id/qr/regenerate` | Adm |
| POST | `/api/admin/rooms/:id/qr/status` | Adm |
| POST | `/api/admin/students/:id/transfer` | Adm |
| POST | `/api/admin/students/:id/vacate` | Adm |
| GET | `/api/admin/qr-codes` | Adm |
| POST | `/api/admin/qr-codes/generate-missing` | Adm |

## /api/manage (21)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/manage/dashboard` | Adm, Wdn, EM, Sup |
| GET | `/api/manage/complaints` | Adm, Wdn, EM, Sup |
| GET | `/api/manage/complaints/lookups` | Adm, Wdn, EM, Sup |
| GET | `/api/manage/complaints/:id` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/review` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/forward` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/assign` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/priority` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/remarks` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/approve` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/rework` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/close` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/escalate` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/reject` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/cancel` | Adm, Wdn, EM, Sup |
| POST | `/api/manage/complaints/:id/reopen` | Adm, Wdn, EM, Sup |
| GET | `/api/manage/students/summary` | Adm, Wdn |
| GET | `/api/manage/supervisors` | Adm, Wdn, EM, Sup |
| GET | `/api/manage/students` | Adm, Wdn |
| GET | `/api/manage/students/:id` | Adm, Wdn |
| POST | `/api/manage/students/:id/recommend-deactivation` | Wdn |

## /api/reports (27)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/reports/options` | Adm, Wdn, EM, Sup, Stf |
| GET | `/api/reports/options/rooms` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/dashboard` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/complaints/export` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/complaints` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/hostels` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/maintenance` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/staff` | Adm, Wdn, EM, Sup, Stf |
| GET | `/api/reports/students` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/feedback` | Adm, Wdn, EM, Sup |
| POST | `/api/reports/generate` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/history` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/schedules` | Adm |
| POST | `/api/reports/schedules` | Adm |
| PATCH | `/api/reports/schedules/:id` | Adm |
| DELETE | `/api/reports/schedules/:id` | Adm |
| POST | `/api/reports/schedules/:id/run` | Adm |
| GET | `/api/reports/schedules/:id/preview` | Adm |
| GET | `/api/reports/delivery-logs` | Adm |
| POST | `/api/reports/email/test` | Adm |
| GET | `/api/reports/settings` | Adm |
| PUT | `/api/reports/settings` | Adm |
| GET | `/api/reports/:id` | Adm, Wdn, EM, Sup |
| GET | `/api/reports/:id/download` | Adm, Wdn, EM, Sup |
| POST | `/api/reports/:id/send` | Adm |
| POST | `/api/reports/:id/retry` | Adm |
| DELETE | `/api/reports/:id` | Adm |

## /api/student (12)

| Method | Path | Roles |
|---|---|---|
| PATCH | `/api/student/profile` | Stu |
| POST | `/api/student/room/link` | Stu |
| GET | `/api/student/dashboard` | Stu |
| GET | `/api/student/complaint-options` | Stu |
| GET | `/api/student/feedback` | Stu |
| GET | `/api/student/complaints` | Stu |
| POST | `/api/student/complaints` | Stu |
| GET | `/api/student/complaints/track` | Stu |
| GET | `/api/student/complaints/:id` | Stu |
| POST | `/api/student/complaints/:id/reopen` | Stu |
| POST | `/api/student/complaints/:id/confirm` | Stu |
| POST | `/api/student/complaints/:id/feedback` | Stu |

## /api/staff (8)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/staff/dashboard` | Stf |
| GET | `/api/staff/complaints` | Stf |
| GET | `/api/staff/complaints/:id` | Stf |
| POST | `/api/staff/complaints/:id/accept` | Stf |
| POST | `/api/staff/complaints/:id/start` | Stf |
| POST | `/api/staff/complaints/:id/remarks` | Stf |
| POST | `/api/staff/complaints/:id/photos` | Stf |
| POST | `/api/staff/complaints/:id/complete` | Stf |

## /api/outpasses (13)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/outpasses/options` | Stu |
| GET | `/api/outpasses/workflow-preview` | Stu |
| GET | `/api/outpasses/dashboard` | Stu |
| GET | `/api/outpasses/my` | Stu |
| POST | `/api/outpasses` | Stu |
| PATCH | `/api/outpasses/:id` | Stu |
| DELETE | `/api/outpasses/:id` | Stu |
| PATCH | `/api/outpasses/:id/cancel` | Stu |
| POST | `/api/outpasses/:id/generate` | Stu |
| GET | `/api/outpasses/:id` | Adm, Wdn, Stu, Men, HOD, AD, Dean |
| GET | `/api/outpasses/:id/timeline` | Adm, Wdn, Stu, Men, HOD, AD, Dean |
| GET | `/api/outpasses/:id/download` | Adm, Wdn, Stu, Men, HOD, AD, Dean |
| GET | `/api/outpasses/:id/attachments/:attachmentId` | Adm, Wdn, Stu, Men, HOD, AD, Dean |

## /api/mentor (16)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/mentor/academic-options` | Men |
| GET | `/api/mentor/dashboard` | Men |
| GET | `/api/mentor/outpasses/students` | Men |
| GET | `/api/mentor/outpasses/filters` | Men |
| GET | `/api/mentor/outpasses/analytics` | Men |
| GET | `/api/mentor/outpasses/reports` | Men |
| GET | `/api/mentor/outpasses/reports/:type` | Men |
| GET | `/api/mentor/hierarchy` | Men |
| GET | `/api/mentor/outpasses` | Men |
| GET | `/api/mentor/outpasses/pending` | Men |
| GET | `/api/mentor/outpasses/approved` | Men |
| GET | `/api/mentor/outpasses/rejected` | Men |
| GET | `/api/mentor/outpasses/emergency` | Men |
| GET | `/api/mentor/outpasses/:id` | Men |
| PATCH | `/api/mentor/outpasses/:id/approve` | Men |
| PATCH | `/api/mentor/outpasses/:id/reject` | Men |

## /api/hod (16)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/hod/academic-options` | HOD |
| GET | `/api/hod/dashboard` | HOD |
| GET | `/api/hod/outpasses/students` | HOD |
| GET | `/api/hod/outpasses/filters` | HOD |
| GET | `/api/hod/outpasses/analytics` | HOD |
| GET | `/api/hod/outpasses/reports` | HOD |
| GET | `/api/hod/outpasses/reports/:type` | HOD |
| GET | `/api/hod/hierarchy` | HOD |
| GET | `/api/hod/outpasses` | HOD |
| GET | `/api/hod/outpasses/pending` | HOD |
| GET | `/api/hod/outpasses/approved` | HOD |
| GET | `/api/hod/outpasses/rejected` | HOD |
| GET | `/api/hod/outpasses/emergency` | HOD |
| GET | `/api/hod/outpasses/:id` | HOD |
| PATCH | `/api/hod/outpasses/:id/approve` | HOD |
| PATCH | `/api/hod/outpasses/:id/reject` | HOD |

## /api/ad (16)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/ad/academic-options` | AD |
| GET | `/api/ad/dashboard` | AD |
| GET | `/api/ad/outpasses/students` | AD |
| GET | `/api/ad/outpasses/filters` | AD |
| GET | `/api/ad/outpasses/analytics` | AD |
| GET | `/api/ad/outpasses/reports` | AD |
| GET | `/api/ad/outpasses/reports/:type` | AD |
| GET | `/api/ad/hierarchy` | AD |
| GET | `/api/ad/outpasses` | AD |
| GET | `/api/ad/outpasses/pending` | AD |
| GET | `/api/ad/outpasses/approved` | AD |
| GET | `/api/ad/outpasses/rejected` | AD |
| GET | `/api/ad/outpasses/emergency` | AD |
| GET | `/api/ad/outpasses/:id` | AD |
| PATCH | `/api/ad/outpasses/:id/approve` | AD |
| PATCH | `/api/ad/outpasses/:id/reject` | AD |

## /api/dean (18)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/dean/academic-options` | Dean |
| GET | `/api/dean/dashboard` | Dean |
| GET | `/api/dean/outpasses/students` | Dean |
| GET | `/api/dean/outpasses/filters` | Dean |
| GET | `/api/dean/outpasses/analytics` | Dean |
| GET | `/api/dean/outpasses/reports` | Dean |
| GET | `/api/dean/outpasses/reports/:type` | Dean |
| GET | `/api/dean/hierarchy` | Dean |
| GET | `/api/dean/outpasses` | Dean |
| GET | `/api/dean/outpasses/pending` | Dean |
| GET | `/api/dean/outpasses/approved` | Dean |
| GET | `/api/dean/outpasses/rejected` | Dean |
| GET | `/api/dean/outpasses/emergency` | Dean |
| GET | `/api/dean/departments` | Dean |
| GET | `/api/dean/analytics` | Dean |
| GET | `/api/dean/outpasses/:id` | Dean |
| PATCH | `/api/dean/outpasses/:id/approve` | Dean |
| PATCH | `/api/dean/outpasses/:id/reject` | Dean |

## /api/warden (19)

| Method | Path | Roles |
|---|---|---|
| GET | `/api/warden/academic-options` | Wdn |
| GET | `/api/warden/dashboard` | Wdn |
| GET | `/api/warden/outpasses/students` | Wdn |
| GET | `/api/warden/outpasses/filters` | Wdn |
| GET | `/api/warden/outpasses/analytics` | Wdn |
| GET | `/api/warden/outpasses/reports` | Wdn |
| GET | `/api/warden/outpasses/reports/:type` | Wdn |
| GET | `/api/warden/outpasses` | Wdn |
| GET | `/api/warden/outpasses/pending` | Wdn |
| GET | `/api/warden/outpasses/approved` | Wdn |
| GET | `/api/warden/outpasses/rejected` | Wdn |
| GET | `/api/warden/outpasses/valid` | Wdn |
| GET | `/api/warden/outpasses/emergency` | Wdn |
| GET | `/api/warden/outpasses/:id` | Wdn |
| PATCH | `/api/warden/outpasses/:id/approve` | Wdn |
| PATCH | `/api/warden/outpasses/:id/reject` | Wdn |
| GET | `/api/warden/notifications` | Wdn |
| PATCH | `/api/warden/notifications/:id/read` | Wdn |
| PATCH | `/api/warden/notifications/:id/acknowledge` | Wdn |
