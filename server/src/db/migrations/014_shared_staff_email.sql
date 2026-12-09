-- Staff accounts may share an email address (one person can be a mentor and a warden, or a HOD and an admin).
-- Student accounts stay unique by email: registration and identity checks rely on it.
-- Sign-in or password reset by a shared email is refused as ambiguous; those accounts use their employee ID.
DROP INDEX IF EXISTS users_email_key;
CREATE UNIQUE INDEX users_student_email_key ON users (email) WHERE deleted_at IS NULL AND role = 'student';
CREATE INDEX IF NOT EXISTS users_email_idx ON users (email) WHERE deleted_at IS NULL;
