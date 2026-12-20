-- Manual rollback for 016_super_admin.sql (the migrator ignores this file).
BEGIN;
DROP INDEX IF EXISTS admins_one_super_admin;
ALTER TABLE admins DROP COLUMN IF EXISTS is_super_admin;
ALTER TABLE users DROP COLUMN IF EXISTS login_unlocked_at;
DELETE FROM schema_migrations WHERE filename = '016_super_admin.sql';
COMMIT;
