# Appendix E — API route coverage (2026-12-20)

All 394 live routes (dumped from the running Express app), with what the E2E run sent to each. 394/394 were called; 391 answered 2xx at least once. Status counts include deliberate refusals (wrong role, bad input, guards).

| Route | Calls | 2xx | Status counts | Called as |
|---|---|---|---|---|
| `GET /ad/academic-options` | 48 | 8 | 200×8 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/dashboard` | 48 | 8 | 200×8 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/hierarchy` | 48 | 8 | 200×8 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/outpasses` | 48 | 8 | 200×8 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/outpasses/:id` | 47 | 7 | 200×7 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `PATCH /ad/outpasses/:id/approve` | 6 | 5 | 200×5 409×1 | ad |
| `PATCH /ad/outpasses/:id/reject` | 1 | 1 | 200×1 | ad |
| `GET /ad/outpasses/analytics` | 48 | 8 | 200×8 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/outpasses/approved` | 48 | 8 | 200×8 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/outpasses/emergency` | 44 | 4 | 200×4 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /ad/outpasses/filters` | 48 | 8 | 200×8 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/outpasses/pending` | 47 | 7 | 200×7 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/outpasses/rejected` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /ad/outpasses/reports` | 52 | 12 | 200×12 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/outpasses/reports/:type` | 92 | 52 | 200×52 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /ad/outpasses/students` | 48 | 8 | 200×8 401×4 403×36 | ad, admin, warden, estate, supervisor, staff, s1, mentor, hod, dean, public |
| `GET /admin/academic-departments` | 53 | 13 | 200×13 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/academic-departments` | 5 | 5 | 201×5 | admin |
| `DELETE /admin/academic-departments/:id` | 7 | 3 | 200×3 404×3 409×1 | admin |
| `PATCH /admin/academic-departments/:id` | 5 | 5 | 200×5 | admin |
| `GET /admin/academic-hierarchy` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/academic/:entity` | 89 | 49 | 200×49 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/academic/:entity` | 9 | 8 | 201×8 422×1 | admin |
| `DELETE /admin/academic/:entity/:key` | 4 | 3 | 200×3 404×1 | admin |
| `PATCH /admin/academic/:entity/:key` | 11 | 9 | 200×9 400×2 | admin |
| `POST /admin/academic/allocations` | 12 | 9 | 200×9 422×3 | admin |
| `GET /admin/academic/classes/:id` | 60 | 20 | 200×20 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `DELETE /admin/academic/classes/:id/mentor` | 2 | 2 | 200×2 | admin |
| `PUT /admin/academic/classes/:id/mentor` | 7 | 7 | 200×7 | admin |
| `POST /admin/academic/classes/range` | 1 | 1 | 201×1 | admin |
| `GET /admin/academic/history` | 48 | 5 | 200×5 401×4 403×36 422×3 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/academic/options` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/academic/promotions` | 2 | 2 | 201×2 | admin |
| `POST /admin/academic/promotions/preview` | 3 | 3 | 200×3 | admin |
| `GET /admin/academic/runs` | 48 | 8 | 200×8 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/academic/summary` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/ad-assignments` | 52 | 12 | 200×12 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/ad-assignments` | 3 | 1 | 201×1 409×1 422×1 | admin |
| `DELETE /admin/ad-assignments/:id` | 2 | 2 | 200×2 | admin |
| `PATCH /admin/ad-assignments/:id` | 2 | 1 | 200×1 422×1 | admin |
| `GET /admin/admins` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/audit-logs` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/audit-logs/filters` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `DELETE /admin/blocks/:id` | 5 | 3 | 200×3 404×1 409×1 | admin |
| `GET /admin/blocks/:id` | 54 | 13 | 200×13 401×4 403×36 404×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /admin/blocks/:id` | 5 | 5 | 200×5 | admin |
| `POST /admin/blocks/:id/floors` | 4 | 3 | 201×3 422×1 | admin |
| `GET /admin/calendar` | 47 | 7 | 200×7 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/calendar` | 3 | 3 | 201×3 | admin |
| `DELETE /admin/calendar/:id` | 3 | 2 | 200×2 404×1 | admin |
| `PUT /admin/calendar/:id` | 1 | 1 | 200×1 | admin |
| `GET /admin/calendar/month` | 48 | 7 | 200×7 401×4 403×36 422×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/categories` | 58 | 18 | 200×18 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/categories` | 2 | 2 | 201×2 | admin |
| `DELETE /admin/categories/:id` | 4 | 1 | 200×1 403×1 404×1 409×1 | admin, supervisor |
| `PATCH /admin/categories/:id` | 7 | 7 | 200×7 | admin |
| `POST /admin/categories/:id/problems` | 4 | 4 | 201×4 | admin |
| `PUT /admin/categories/:id/problems/order` | 5 | 4 | 200×4 422×1 | admin |
| `PUT /admin/categories/order` | 4 | 4 | 200×4 | admin |
| `GET /admin/complaints` | 49 | 9 | 200×9 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/complaints/:id` | 102 | 62 | 200×62 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/complaints/:id/approve` | 1 | 1 | 200×1 | admin |
| `POST /admin/complaints/:id/assign` | 5 | 5 | 200×5 | admin |
| `POST /admin/complaints/:id/cancel` | 5 | 5 | 200×5 | admin |
| `POST /admin/complaints/:id/close` | 2 | 1 | 200×1 409×1 | admin |
| `POST /admin/complaints/:id/escalate` | 3 | 3 | 200×3 | admin |
| `POST /admin/complaints/:id/forward` | 6 | 4 | 200×4 409×1 422×1 | admin |
| `POST /admin/complaints/:id/priority` | 4 | 4 | 200×4 | admin |
| `POST /admin/complaints/:id/reject` | 5 | 4 | 200×4 422×1 | admin |
| `POST /admin/complaints/:id/remarks` | 8 | 8 | 200×8 | admin |
| `POST /admin/complaints/:id/reopen` | 3 | 3 | 200×3 | admin |
| `POST /admin/complaints/:id/review` | 6 | 5 | 200×5 422×1 | admin |
| `POST /admin/complaints/:id/rework` | 4 | 4 | 200×4 | admin |
| `GET /admin/complaints/lookups` | 49 | 9 | 200×9 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/dashboard` | 50 | 10 | 200×10 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/deactivation-requests` | 50 | 10 | 200×10 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/deactivation-requests/:id/decision` | 6 | 4 | 200×4 409×2 | admin |
| `GET /admin/dean-assignments` | 52 | 12 | 200×12 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/dean-assignments` | 3 | 1 | 201×1 409×1 422×1 | admin |
| `DELETE /admin/dean-assignments/:id` | 2 | 2 | 200×2 | admin |
| `PATCH /admin/dean-assignments/:id` | 2 | 1 | 200×1 422×1 | admin |
| `GET /admin/departments` | 51 | 11 | 200×11 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/departments` | 2 | 2 | 201×2 | admin |
| `DELETE /admin/departments/:id` | 3 | 1 | 200×1 404×1 409×1 | admin |
| `PATCH /admin/departments/:id` | 10 | 10 | 200×10 | admin |
| `GET /admin/email-deliveries` | 51 | 11 | 200×11 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/email-deliveries/:id/retry` | 3 | 1 | 200×1 404×1 409×1 | admin |
| `POST /admin/email-deliveries/retry-failed` | 2 | 2 | 200×2 | admin |
| `GET /admin/feedback` | 50 | 10 | 200×10 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `DELETE /admin/floors/:id` | 3 | 1 | 200×1 404×1 409×1 | admin |
| `PATCH /admin/floors/:id` | 4 | 4 | 200×4 | admin |
| `GET /admin/hod-assignments` | 54 | 14 | 200×14 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/hod-assignments` | 4 | 1 | 201×1 409×1 422×2 | admin |
| `DELETE /admin/hod-assignments/:id` | 2 | 2 | 200×2 | admin |
| `PATCH /admin/hod-assignments/:id` | 2 | 1 | 200×1 422×1 | admin |
| `GET /admin/hostels` | 50 | 10 | 200×10 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/hostels` | 3 | 3 | 201×3 | admin |
| `DELETE /admin/hostels/:id` | 6 | 2 | 200×2 401×1 403×1 404×1 409×1 | admin, warden, public |
| `GET /admin/hostels/:id` | 91 | 50 | 200×50 401×4 403×36 404×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PUT /admin/hostels/:id` | 5 | 5 | 200×5 | admin |
| `POST /admin/hostels/:id/blocks` | 5 | 5 | 201×5 | admin |
| `POST /admin/hostels/:id/qr/regenerate` | 4 | 4 | 200×4 | admin |
| `POST /admin/hostels/:id/qr/status` | 4 | 4 | 200×4 | admin |
| `POST /admin/hostels/:id/status` | 10 | 10 | 200×10 | admin |
| `GET /admin/login-attempts` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/mentor-assignments` | 47 | 7 | 200×7 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/mentor-assignments` | 5 | 3 | 201×3 409×2 | admin |
| `DELETE /admin/mentor-assignments/:id` | 4 | 3 | 200×3 403×1 | admin, mentor |
| `PATCH /admin/mentor-assignments/:id` | 5 | 3 | 200×3 422×2 | admin |
| `GET /admin/monthly-reports` | 51 | 11 | 200×11 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/monthly-reports` | 5 | 3 | 201×3 422×2 | admin |
| `DELETE /admin/monthly-reports/:id` | 3 | 3 | 200×3 | admin |
| `GET /admin/monthly-reports/:id` | 48 | 8 | 200×8 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/monthly-reports/:id/deliveries/:deliveryId/retry` | 2 | 1 | 200×1 409×1 | admin |
| `GET /admin/monthly-reports/:id/download` | 48 | 8 | 200×8 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/monthly-reports/:id/email` | 2 | 2 | 200×2 | admin |
| `GET /admin/monthly-reports/preview` | 46 | 5 | 200×5 401×4 403×36 422×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/monthly-reports/recipients` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/monthly-reports/recipients` | 2 | 1 | 201×1 422×1 | admin |
| `DELETE /admin/monthly-reports/recipients/:id` | 1 | 1 | 200×1 | admin |
| `PATCH /admin/monthly-reports/recipients/:id` | 1 | 1 | 200×1 | admin |
| `GET /admin/outpass-faculty` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/outpass-policy` | 47 | 7 | 200×7 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /admin/outpass-policy` | 3 | 3 | 200×3 | admin |
| `GET /admin/outpass-types` | 49 | 9 | 200×9 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/outpass-types` | 3 | 2 | 201×2 422×1 | admin |
| `DELETE /admin/outpass-types/:id` | 3 | 1 | 200×1 404×1 409×1 | admin |
| `PATCH /admin/outpass-types/:id` | 3 | 3 | 200×3 | admin |
| `GET /admin/outpasses` | 52 | 12 | 200×12 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/outpasses/:id` | 107 | 65 | 200×65 401×4 403×36 404×1 422×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/outpasses/:id/reassign` | 2 | 2 | 200×2 | admin |
| `PATCH /admin/outpasses/:id/revoke` | 1 | 1 | 200×1 | admin |
| `GET /admin/outpasses/analytics` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/outpasses/audit-logs` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/outpasses/dashboard` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/outpasses/filters` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/outpasses/report-deliveries/:id/retry` | 2 | 1 | 200×1 409×1 | admin |
| `GET /admin/outpasses/report-schedules` | 53 | 13 | 200×13 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/outpasses/report-schedules` | 2 | 2 | 201×2 | admin |
| `DELETE /admin/outpasses/report-schedules/:id` | 3 | 2 | 200×2 404×1 | admin |
| `PATCH /admin/outpasses/report-schedules/:id` | 4 | 4 | 200×4 | admin |
| `GET /admin/outpasses/reports` | 52 | 12 | 200×12 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/outpasses/reports/:type` | 128 | 88 | 200×88 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/outpasses/students` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `DELETE /admin/problems/:id` | 3 | 1 | 200×1 404×1 409×1 | admin |
| `PATCH /admin/problems/:id` | 5 | 5 | 200×5 | admin |
| `GET /admin/qr-codes` | 44 | 4 | 200×4 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/qr-codes/generate-missing` | 5 | 5 | 200×5 | admin |
| `GET /admin/qr-codes/hostels` | 48 | 8 | 200×8 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/reports` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/rooms` | 53 | 13 | 200×13 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/rooms` | 2 | 2 | 201×2 | admin |
| `DELETE /admin/rooms/:id` | 4 | 1 | 200×1 403×1 404×1 409×1 | admin, estate |
| `GET /admin/rooms/:id` | 61 | 20 | 200×20 401×4 403×36 404×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /admin/rooms/:id` | 4 | 4 | 200×4 | admin |
| `POST /admin/rooms/:id/qr/regenerate` | 4 | 4 | 200×4 | admin |
| `POST /admin/rooms/:id/qr/status` | 8 | 8 | 200×8 | admin |
| `POST /admin/rooms/:id/students` | 8 | 8 | 200×8 | admin |
| `POST /admin/rooms/bulk` | 2 | 1 | 201×1 422×1 | admin |
| `GET /admin/schools` | 53 | 13 | 200×13 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/schools` | 5 | 5 | 201×5 | admin |
| `DELETE /admin/schools/:id` | 6 | 3 | 200×3 404×2 409×1 | admin |
| `PATCH /admin/schools/:id` | 5 | 5 | 200×5 | admin |
| `GET /admin/settings` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PUT /admin/settings` | 5 | 3 | 200×3 403×1 422×1 | admin, warden |
| `GET /admin/staff` | 49 | 9 | 200×9 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/staff` | 3 | 3 | 201×3 | admin |
| `DELETE /admin/staff/:id` | 6 | 1 | 200×1 403×1 404×1 409×3 | admin, staff |
| `GET /admin/staff/:id` | 59 | 18 | 200×18 401×4 403×36 404×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PUT /admin/staff/:id` | 5 | 5 | 200×5 | admin |
| `POST /admin/staff/:id/reset-password` | 7 | 7 | 200×7 | admin |
| `POST /admin/staff/:id/status` | 5 | 5 | 200×5 | admin |
| `GET /admin/state-classifications` | 50 | 10 | 200×10 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/state-classifications` | 2 | 2 | 201×2 | admin |
| `DELETE /admin/state-classifications/:id` | 2 | 1 | 200×1 404×1 | admin |
| `PATCH /admin/state-classifications/:id` | 5 | 5 | 200×5 | admin |
| `GET /admin/student-imports` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/student-imports` | 5 | 5 | 201×5 | admin |
| `GET /admin/student-imports/:id` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/student-imports/:id/cancel` | 3 | 3 | 200×3 | admin |
| `POST /admin/student-imports/:id/confirm` | 2 | 2 | 202×2 | admin |
| `GET /admin/student-imports/:id/errors` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/student-imports/:id/mapping` | 2 | 2 | 200×2 | admin |
| `POST /admin/student-imports/:id/retry` | 3 | 1 | 200×1 409×2 | admin |
| `POST /admin/student-imports/:id/rollback` | 2 | 2 | 200×2 | admin |
| `GET /admin/student-imports/:id/rows` | 48 | 8 | 200×8 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /admin/student-imports/:id/rows/:rowId` | 4 | 4 | 200×4 | admin |
| `POST /admin/student-imports/:id/rows/:rowId/reset` | 2 | 2 | 200×2 | admin |
| `POST /admin/student-imports/:id/sheet` | 2 | 2 | 200×2 | admin |
| `GET /admin/student-imports/:id/status` | 49 | 9 | 200×9 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/student-imports/:id/summary.csv` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/student-imports/:id/validate` | 2 | 2 | 200×2 | admin |
| `GET /admin/student-imports/fields` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/student-imports/settings` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PUT /admin/student-imports/settings` | 2 | 2 | 200×2 | admin |
| `GET /admin/student-imports/template` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/students` | 91 | 51 | 200×51 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/students` | 11 | 10 | 201×10 422×1 | admin |
| `DELETE /admin/students/:id` | 5 | 1 | 200×1 404×1 409×3 | admin |
| `GET /admin/students/:id` | 95 | 54 | 200×54 401×4 403×36 404×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /admin/students/:id` | 2 | 2 | 200×2 | admin |
| `PATCH /admin/students/:id/academic` | 5 | 5 | 200×5 | admin |
| `POST /admin/students/:id/deactivate` | 4 | 4 | 200×4 | admin |
| `POST /admin/students/:id/reactivate` | 8 | 8 | 200×8 | admin |
| `POST /admin/students/:id/status` | 6 | 6 | 200×6 | admin |
| `POST /admin/students/:id/transfer` | 4 | 4 | 200×4 | admin |
| `POST /admin/students/:id/vacate` | 3 | 3 | 200×3 | admin |
| `POST /admin/students/bulk-deactivation` | 6 | 3 | 200×3 422×3 | admin |
| `POST /admin/students/bulk-deactivation/preview` | 4 | 4 | 200×4 | admin |
| `GET /admin/students/export` | 92 | 52 | 200×52 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/students/form-options` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/students/room-options` | 46 | 5 | 200×5 401×4 403×36 422×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `DELETE /admin/students/roster/:id` | 4 | 1 | 200×1 404×3 | admin |
| `GET /admin/students/roster/:id` | 49 | 8 | 200×8 401×4 403×36 404×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /admin/students/roster/:id` | 7 | 4 | 200×4 404×1 422×2 | admin |
| `POST /admin/students/roster/:id/status` | 6 | 4 | 200×4 422×2 | admin |
| `GET /admin/students/summary` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/supervisors` | 46 | 6 | 200×6 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /admin/users` | 83 | 43 | 200×43 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /admin/users` | 12 | 12 | 201×12 | admin |
| `DELETE /admin/users/:id` | 10 | 1 | 200×1 403×1 404×1 409×7 | admin, s1 |
| `GET /admin/users/:id` | 56 | 15 | 200×15 401×4 403×36 404×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /admin/users/:id` | 5 | 5 | 200×5 | admin |
| `POST /admin/users/:id/reset-password` | 3 | 3 | 200×3 | admin |
| `POST /admin/users/:id/status` | 5 | 5 | 200×5 | admin |
| `GET /admin/users/next-employee-code` | 46 | 5 | 200×5 401×4 403×36 422×1 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /auth/change-password` | 13 | 13 | 200×13 | staff, staff2, warden, estate, supervisor, mentor, hod, ad, dean, mentor2 |
| `POST /auth/forgot-password` | 2 | 2 | 200×2 | public |
| `POST /auth/login` | 185 | 146 | 200×146 401×35 403×3 422×1 | public |
| `POST /auth/logout` | 1 | 1 | 204×1 | s1 |
| `GET /auth/me` | 63 | 59 | 200×59 401×4 | s1, s2, s3, warden, admin, estate, supervisor, staff, mentor, hod, ad, dean, public, tmpStudent |
| `POST /auth/refresh` | 3 | 2 | 200×2 401×1 | s1 |
| `POST /auth/reset-password` | 2 | 1 | 200×1 400×1 | public |
| `GET /dean/academic-options` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/analytics` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/dashboard` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/departments` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/hierarchy` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/outpasses` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/outpasses/:id` | 47 | 7 | 200×7 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `PATCH /dean/outpasses/:id/approve` | 5 | 4 | 200×4 409×1 | dean |
| `PATCH /dean/outpasses/:id/reject` | 4 | 1 | 200×1 401×1 409×2 | dean |
| `GET /dean/outpasses/analytics` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/outpasses/approved` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/outpasses/emergency` | 44 | 4 | 200×4 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /dean/outpasses/filters` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/outpasses/pending` | 47 | 7 | 200×7 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/outpasses/rejected` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /dean/outpasses/reports` | 52 | 12 | 200×12 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/outpasses/reports/:type` | 108 | 68 | 200×68 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /dean/outpasses/students` | 48 | 8 | 200×8 401×4 403×36 | dean, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, public |
| `GET /files/complaint-images/:id` | 41 | 27 | 200×27 403×3 422×11 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `GET /health` | 44 | 44 | 200×44 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /hod/academic-options` | 48 | 8 | 200×8 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/dashboard` | 48 | 8 | 200×8 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/hierarchy` | 48 | 8 | 200×8 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses` | 48 | 8 | 200×8 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/:id` | 47 | 7 | 200×7 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `PATCH /hod/outpasses/:id/approve` | 6 | 6 | 200×6 | hod |
| `PATCH /hod/outpasses/:id/reject` | 3 | 3 | 200×3 | hod |
| `GET /hod/outpasses/analytics` | 48 | 8 | 200×8 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/approved` | 48 | 8 | 200×8 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/emergency` | 46 | 6 | 200×6 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/filters` | 48 | 8 | 200×8 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/pending` | 47 | 7 | 200×7 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/rejected` | 47 | 7 | 200×7 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/reports` | 52 | 12 | 200×12 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/reports/:type` | 96 | 56 | 200×56 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /hod/outpasses/students` | 48 | 8 | 200×8 401×4 403×36 | hod, admin, warden, estate, supervisor, staff, s1, mentor, ad, dean, public |
| `GET /manage/complaints` | 54 | 26 | 200×26 401×4 403×24 | warden, supervisor, admin, estate, staff, s1, mentor, hod, ad, dean, public |
| `GET /manage/complaints/:id` | 52 | 23 | 200×23 401×4 403×24 422×1 | estate, warden, admin, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /manage/complaints/:id/approve` | 7 | 5 | 200×5 404×2 | supervisor, estate |
| `POST /manage/complaints/:id/assign` | 5 | 3 | 200×3 403×1 404×1 | estate, supervisor |
| `POST /manage/complaints/:id/cancel` | 2 | 0 — Admin-only action in the workflow: 403 is correct (finding E2E-3) | 403×2 | warden, estate |
| `POST /manage/complaints/:id/close` | 3 | 3 | 200×3 | supervisor, estate |
| `POST /manage/complaints/:id/escalate` | 4 | 4 | 200×4 | supervisor, estate |
| `POST /manage/complaints/:id/forward` | 5 | 4 | 200×4 409×1 | warden, estate |
| `POST /manage/complaints/:id/priority` | 3 | 3 | 200×3 | supervisor, estate |
| `POST /manage/complaints/:id/reject` | 4 | 3 | 200×3 403×1 | supervisor, warden |
| `POST /manage/complaints/:id/remarks` | 8 | 7 | 200×7 422×1 | warden, supervisor, estate |
| `POST /manage/complaints/:id/reopen` | 1 | 0 — Admin/student-only action in the workflow: 403 is correct (finding E2E-3) | 403×1 | warden |
| `POST /manage/complaints/:id/review` | 7 | 7 | 200×7 | estate, warden |
| `POST /manage/complaints/:id/rework` | 1 | 1 | 200×1 | estate |
| `GET /manage/complaints/lookups` | 49 | 21 | 200×21 401×4 403×24 | supervisor, admin, warden, estate, staff, s1, mentor, hod, ad, dean, public |
| `GET /manage/dashboard` | 54 | 26 | 200×26 401×4 403×24 | estate, warden, admin, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /manage/students` | 49 | 13 | 200×13 401×4 403×32 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /manage/students/:id` | 50 | 12 | 200×12 401×4 403×32 404×2 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /manage/students/:id/recommend-deactivation` | 6 | 4 | 201×4 409×2 | warden |
| `GET /manage/students/summary` | 46 | 10 | 200×10 401×4 403×32 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /manage/supervisors` | 46 | 18 | 200×18 401×4 403×24 | estate, admin, warden, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /mentor/academic-options` | 48 | 8 | 200×8 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/dashboard` | 48 | 8 | 200×8 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/hierarchy` | 48 | 8 | 200×8 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses` | 48 | 8 | 200×8 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses/:id` | 51 | 11 | 200×11 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `PATCH /mentor/outpasses/:id/approve` | 12 | 11 | 200×11 409×1 | mentor, mentor2 |
| `PATCH /mentor/outpasses/:id/reject` | 4 | 1 | 200×1 401×1 422×2 | mentor |
| `GET /mentor/outpasses/analytics` | 48 | 8 | 200×8 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses/approved` | 48 | 8 | 200×8 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses/emergency` | 46 | 6 | 200×6 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses/filters` | 48 | 8 | 200×8 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses/pending` | 51 | 11 | 200×11 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses/rejected` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /mentor/outpasses/reports` | 52 | 12 | 200×12 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses/reports/:type` | 92 | 52 | 200×52 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /mentor/outpasses/students` | 48 | 8 | 200×8 401×4 403×36 | mentor, admin, warden, estate, supervisor, staff, s1, hod, ad, dean, public |
| `GET /notifications` | 56 | 52 | 200×52 401×4 | s1, admin, warden, staff, supervisor, estate, mentor, hod, ad, dean, public |
| `DELETE /notifications/:id` | 12 | 10 | 200×10 404×2 | s1, admin, warden, staff, supervisor, s2 |
| `POST /notifications/:id/read` | 10 | 10 | 200×10 | s1, admin, warden, staff, supervisor |
| `POST /notifications/read-all` | 10 | 10 | 200×10 | s1, admin, warden, staff, supervisor |
| `GET /notifications/unread-count` | 65 | 61 | 200×61 401×4 | s1, admin, warden, staff, supervisor, estate, mentor, hod, ad, dean, public |
| `POST /outpasses` | 31 | 23 | 201×23 409×2 422×6 | s1, s2, s3 |
| `DELETE /outpasses/:id` | 3 | 3 | 200×3 | s3 |
| `GET /outpasses/:id` | 52 | 33 | 200×33 401×4 403×12 404×3 | s1, s3, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `PATCH /outpasses/:id` | 6 | 5 | 200×5 409×1 | s1 |
| `GET /outpasses/:id/attachments/:attachmentId` | 46 | 30 | 200×30 401×4 403×12 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `PATCH /outpasses/:id/cancel` | 6 | 6 | 200×6 | s3, s2 |
| `GET /outpasses/:id/download` | 46 | 14 | 200×14 401×4 403×28 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `POST /outpasses/:id/generate` | 2 | 2 | 200×2 | s1 |
| `GET /outpasses/dashboard` | 47 | 7 | 200×7 401×4 403×36 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `GET /outpasses/my` | 46 | 6 | 200×6 401×4 403×36 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `GET /outpasses/options` | 48 | 8 | 200×8 401×4 403×36 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `GET /outpasses/workflow-preview` | 50 | 9 | 200×9 401×4 403×36 422×1 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `POST /registration/complete` | 6 | 5 | 201×5 422×1 | public |
| `GET /registration/hostel-qr/:token` | 49 | 49 | 200×49 | public, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean |
| `GET /registration/qr/:token` | 49 | 49 | 200×49 | public, admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean |
| `POST /registration/resend` | 8 | 1 | 200×1 429×7 | public |
| `POST /registration/start` | 9 | 8 | 200×8 409×1 | public |
| `DELETE /reports/:id` | 3 | 2 | 204×2 403×1 | admin, warden |
| `GET /reports/:id` | 74 | 32 | 200×32 401×4 403×24 404×14 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/:id/download` | 58 | 18 | 200×18 401×4 403×24 404×12 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /reports/:id/retry` | 3 | 1 | 200×1 409×2 | admin |
| `POST /reports/:id/send` | 3 | 2 | 200×2 422×1 | admin |
| `GET /reports/complaints` | 52 | 24 | 200×24 401×4 403×24 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/complaints/export` | 48 | 20 | 200×20 401×4 403×24 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/dashboard` | 53 | 24 | 200×24 401×4 403×25 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/delivery-logs` | 48 | 8 | 200×8 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /reports/email/test` | 1 | 1 | 200×1 | admin |
| `GET /reports/feedback` | 48 | 20 | 200×20 401×4 403×24 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /reports/generate` | 16 | 15 | 201×15 400×1 | admin, warden |
| `GET /reports/history` | 49 | 21 | 200×21 401×4 403×24 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/hostels` | 52 | 24 | 200×24 401×4 403×24 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/maintenance` | 48 | 20 | 200×20 401×4 403×24 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/options` | 49 | 25 | 200×25 401×4 403×20 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/options/rooms` | 48 | 16 | 200×16 401×4 403×24 422×4 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/schedules` | 50 | 10 | 200×10 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /reports/schedules` | 3 | 1 | 201×1 422×2 | admin |
| `DELETE /reports/schedules/:id` | 2 | 1 | 204×1 403×1 | admin, warden |
| `PATCH /reports/schedules/:id` | 1 | 1 | 200×1 | admin |
| `GET /reports/schedules/:id/preview` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `POST /reports/schedules/:id/run` | 1 | 1 | 201×1 | admin |
| `GET /reports/settings` | 49 | 9 | 200×9 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PUT /reports/settings` | 9 | 7 | 200×7 422×2 | admin |
| `GET /reports/staff` | 50 | 25 | 200×25 401×4 403×21 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /reports/students` | 48 | 20 | 200×20 401×4 403×24 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /staff/complaints` | 55 | 14 | 200×14 401×4 403×37 | staff, staff2, admin, warden, estate, supervisor, s1, mentor, hod, ad, dean, public |
| `GET /staff/complaints/:id` | 47 | 7 | 200×7 401×4 403×36 | staff, admin, warden, estate, supervisor, s1, mentor, hod, ad, dean, public |
| `POST /staff/complaints/:id/accept` | 8 | 8 | 200×8 | staff, staff2 |
| `POST /staff/complaints/:id/complete` | 13 | 13 | 200×13 | staff, staff2 |
| `POST /staff/complaints/:id/photos` | 4 | 4 | 200×4 | staff |
| `POST /staff/complaints/:id/remarks` | 4 | 4 | 200×4 | staff |
| `POST /staff/complaints/:id/start` | 8 | 8 | 200×8 | staff, staff2 |
| `GET /staff/dashboard` | 49 | 9 | 200×9 401×4 403×36 | staff, admin, warden, estate, supervisor, s1, mentor, hod, ad, dean, public |
| `GET /student/complaint-options` | 48 | 8 | 200×8 401×4 403×36 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `GET /student/complaints` | 52 | 12 | 200×12 401×4 403×36 | s1, s2, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `POST /student/complaints` | 19 | 19 | 201×19 | s1, s2, s3 |
| `GET /student/complaints/:id` | 52 | 12 | 200×12 401×4 403×36 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `POST /student/complaints/:id/confirm` | 2 | 2 | 200×2 | s1 |
| `POST /student/complaints/:id/feedback` | 4 | 2 | 200×2 409×2 | s1 |
| `POST /student/complaints/:id/reopen` | 2 | 2 | 200×2 | s2 |
| `GET /student/complaints/track` | 48 | 7 | 200×7 401×4 403×36 422×1 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `GET /student/dashboard` | 50 | 10 | 200×10 401×4 403×36 | s1, s3, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `GET /student/feedback` | 46 | 6 | 200×6 401×4 403×36 | s1, admin, warden, estate, supervisor, staff, mentor, hod, ad, dean, public |
| `PATCH /student/profile` | 7 | 6 | 200×6 401×1 | s1, s3 |
| `POST /student/room/link` | 10 | 1 | 200×1 401×3 409×4 422×2 | s3 |
| `GET /warden/academic-options` | 44 | 4 | 200×4 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/dashboard` | 47 | 7 | 200×7 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/notifications` | 49 | 9 | 200×9 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /warden/notifications/:id/acknowledge` | 3 | 0 — Never acknowledgeable: see finding E2E-2 | 409×3 | warden |
| `PATCH /warden/notifications/:id/read` | 3 | 3 | 200×3 | warden |
| `GET /warden/outpasses` | 44 | 4 | 200×4 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/:id` | 49 | 9 | 200×9 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `PATCH /warden/outpasses/:id/approve` | 6 | 5 | 200×5 409×1 | warden |
| `PATCH /warden/outpasses/:id/reject` | 4 | 1 | 200×1 401×1 409×2 | warden |
| `GET /warden/outpasses/analytics` | 47 | 7 | 200×7 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/approved` | 47 | 7 | 200×7 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/emergency` | 44 | 4 | 200×4 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/filters` | 44 | 4 | 200×4 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/pending` | 49 | 9 | 200×9 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/rejected` | 45 | 5 | 200×5 401×4 403×36 | admin, warden, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/reports` | 52 | 12 | 200×12 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/reports/:type` | 92 | 52 | 200×52 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/students` | 47 | 7 | 200×7 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
| `GET /warden/outpasses/valid` | 47 | 7 | 200×7 401×4 403×36 | warden, admin, estate, supervisor, staff, s1, mentor, hod, ad, dean, public |
