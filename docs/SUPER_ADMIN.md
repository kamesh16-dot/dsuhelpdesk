# Super admin

The application has **one** super admin. It is an administrator account with a flag: it has every admin page and permission, plus full control over every account and the power to override decisions.

## What the super admin can do

| Area | What | Where |
|---|---|---|
| Overview | Accounts by role (active, inactive, locked, temporary password), active sessions, sign-ins in the last 24 h, complaints and outpasses by status, hostels, rooms and bed occupancy, notification delivery, recent audit activity | Admin portal → Super Admin → **Super Admin Overview** (`/admin/super`) |
| Every account | Search and filter every account of every role (students, staff, management, faculty, admins) | **All Users** (`/admin/super/users`) |
| Account control | Activate or deactivate (with a reason), reset the password (shown once; it must be changed at the next sign-in), unlock a locked sign-in, sign out of every device | All Users, row buttons |
| Administrators | Only the super admin can create, edit, deactivate, delete or reset the password of **admin** accounts. Other admins see "Super admin only" on those rows and get `403 SUPER_ADMIN_REQUIRED` from the API | Management Users |
| Outpass override | Decide the stage that is waiting now (approve or reject) on the approver's behalf. Remarks are required. The normal order still applies; the stage records "(Super Admin override for …)" | Outpass detail → **Override decision** |
| Complaint override | Set the status to Under Review, Resolved, Closed, Rejected, Cancelled or Reopened, with a reason, from any status. The open staff assignment ends, the timeline records `status_overridden`, the usual people are notified, and reopening opens a new reopen cycle | Complaint detail → **Override status** |
| Hand-over | Give the role to another active admin, confirmed with the current password. The old super admin becomes a regular admin | All Users → crown button on an admin row |

Every action is written to the admin audit log (`superadmin.*` actions). Outpass overrides are also in the outpass audit history.

## Safeguards

- **Only one.** The database enforces at most one super admin (unique index `admins_one_super_admin`).
- **Cannot be locked out by another admin.** The super admin account cannot be deactivated or deleted (`409 SUPER_ADMIN_PROTECTED`); hand the role over first.
- **No self-actions** on the All Users page (you cannot deactivate, reset or sign out yourself there).
- Overrides keep data consistent: they go through the same state changes, notifications and history as the normal workflow.

## Setting it up

Migration `016_super_admin.sql` adds the flag (`admins.is_super_admin`) and `users.login_unlocked_at` (used by **Unlock** to clear the per-device sign-in lock as well as the account lock).

```bash
cd server
npm run db:migrate                     # applies 016
npm run superadmin                     # who is the super admin now?
npm run superadmin -- --create --email head@college.edu --name "Full Name"   # new account; prints a temporary password once
npm run superadmin -- --promote admin1@example.com   # make an existing admin the super admin (only when there is none)
npm run superadmin -- --transfer ADM-02             # move the role to another admin (by email or admin code)
```

A fresh database seeded with `npm run db:seed` gets the super admin `superadmin@example.com` (admin code `SUPER-ADMIN`) with the seed admin password, which must be changed at first sign-in.

## API

All under `/api/super-admin`, signed in as the super admin (everyone else: `403 SUPER_ADMIN_REQUIRED`).

| Method | Path | Body |
|---|---|---|
| GET | `/overview` | |
| GET | `/users` | query: `search`, `role`, `status` (`active` / `inactive` / `locked`), `page`, `pageSize` |
| GET | `/users/:id` | |
| POST | `/users/:id/status` | `{ isActive, reason }` |
| POST | `/users/:id/reset-password` | `{ password? }` → `{ temporaryPassword }` |
| POST | `/users/:id/unlock` | |
| POST | `/users/:id/sign-out` | |
| POST | `/transfer` | `{ userId, currentPassword }` |
| POST | `/outpasses/:id/override` | `{ decision: 'approve' \| 'reject', remarks }` |
| POST | `/complaints/:id/override` | `{ status, reason }` |

Tests: `server/tests/super-admin.test.js`.
