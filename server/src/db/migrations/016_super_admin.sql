-- The super admin: one administrator with authority over every account and the power to override decisions.
-- It is an admin (role 'admin', so every admin page and endpoint works for it) with a flag; the partial unique
-- index allows at most one flagged admin in the whole system.
ALTER TABLE admins ADD COLUMN is_super_admin BOOLEAN NOT NULL DEFAULT FALSE;
CREATE UNIQUE INDEX admins_one_super_admin ON admins ((TRUE)) WHERE is_super_admin;

-- When the super admin unlocks an account, failed sign-ins before this moment stop counting towards a lockout
-- (both the account lock and the per-device lock).
ALTER TABLE users ADD COLUMN login_unlocked_at TIMESTAMPTZ;
