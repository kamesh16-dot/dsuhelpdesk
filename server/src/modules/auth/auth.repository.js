import { pool } from '../../config/db.js';

// ─── Sessions ───────────────────────────────────────────────────────────────

/** The user behind a live (not revoked, not expired) session, or null. */
export async function findActiveSessionUser(userId, sessionId, db = pool) {
  const { rows } = await db.query(
    `SELECT u.id, u.role, u.full_name, u.email, u.is_active, u.must_change_password, COALESCE(a.is_super_admin, FALSE) AS is_super_admin
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN admins a ON a.user_id = u.id
      WHERE s.id = $2
        AND s.user_id = $1
        AND s.revoked_at IS NULL
        AND s.expires_at > now()
        AND u.deleted_at IS NULL`,
    [userId, sessionId],
  );
  return rows[0] ?? null;
}

export async function createSession({ userId, tokenHash, expiresAt, ip, userAgent }, db = pool) {
  const { rows } = await db.query(
    `INSERT INTO auth_sessions (user_id, refresh_token_hash, expires_at, ip_address, user_agent)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [userId, tokenHash, expiresAt, ip, userAgent],
  );
  return rows[0];
}

/** Matches either the current refresh token or the one it replaced. */
export async function findSessionByTokenHash(tokenHash, db = pool) {
  const { rows } = await db.query(
    `SELECT id, user_id, refresh_token_hash, previous_token_hash, rotated_at, expires_at, revoked_at
       FROM auth_sessions
      WHERE refresh_token_hash = $1 OR previous_token_hash = $1
      LIMIT 1`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

/**
 * Atomically swap the refresh token. Returns false if another request rotated
 * it first (the caller then treats this as a concurrent refresh).
 */
export async function rotateSession({ sessionId, currentHash, newHash, expiresAt, ip, userAgent }, db = pool) {
  const { rowCount } = await db.query(
    `UPDATE auth_sessions
        SET previous_token_hash = refresh_token_hash,
            refresh_token_hash  = $3,
            rotated_at          = now(),
            last_used_at        = now(),
            expires_at          = $4,
            ip_address          = COALESCE($5, ip_address),
            user_agent          = COALESCE($6, user_agent)
      WHERE id = $1 AND refresh_token_hash = $2 AND revoked_at IS NULL`,
    [sessionId, currentHash, newHash, expiresAt, ip, userAgent],
  );
  return rowCount === 1;
}

export async function revokeSession(sessionId, reason, db = pool) {
  await db.query(
    `UPDATE auth_sessions SET revoked_at = now(), revoked_reason = $2
      WHERE id = $1 AND revoked_at IS NULL`,
    [sessionId, reason],
  );
}

export async function revokeUserSessions(userId, { exceptSessionId = null, reason }, db = pool) {
  await db.query(
    `UPDATE auth_sessions SET revoked_at = now(), revoked_reason = $3
      WHERE user_id = $1 AND revoked_at IS NULL AND ($2::uuid IS NULL OR id <> $2::uuid)`,
    [userId, exceptSessionId, reason],
  );
}

/** Housekeeping: drop sessions that expired or were revoked over 30 days ago. */
export async function pruneStaleSessions(userId, db = pool) {
  await db.query(
    `DELETE FROM auth_sessions
      WHERE user_id = $1
        AND (expires_at < now() - interval '30 days' OR revoked_at < now() - interval '30 days')`,
    [userId],
  );
}

// ─── Password reset tokens ──────────────────────────────────────────────────

export async function invalidateOpenResetTokens(userId, db = pool) {
  await db.query(
    'UPDATE password_reset_tokens SET used_at = now() WHERE user_id = $1 AND used_at IS NULL',
    [userId],
  );
}

export async function createResetToken({ userId, tokenHash, expiresAt, ip }, db = pool) {
  await db.query(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at, requested_ip)
     VALUES ($1, $2, $3, $4)`,
    [userId, tokenHash, expiresAt, ip],
  );
}

/** Locks the token row so it can only be redeemed once, even under concurrency. */
export async function findUsableResetToken(tokenHash, db = pool) {
  const { rows } = await db.query(
    `SELECT t.id, t.user_id
       FROM password_reset_tokens t
       JOIN users u ON u.id = t.user_id
      WHERE t.token_hash = $1
        AND t.used_at IS NULL
        AND t.expires_at > now()
        AND u.deleted_at IS NULL
        AND u.is_active
      FOR UPDATE OF t`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

export async function markResetTokenUsed(tokenId, db = pool) {
  await db.query('UPDATE password_reset_tokens SET used_at = now() WHERE id = $1', [tokenId]);
}

/** Security log of sign-in attempts (no passwords, ever). Best-effort: never blocks sign-in. */
export async function recordLoginAttempt({ userId = null, identifier, success, reason = null, ip, userAgent }, db = pool) {
  await db.query(
    `INSERT INTO login_attempts (user_id, identifier, success, reason, ip_address, user_agent) VALUES ($1, $2, $3, $4, $5, $6)`,
    [userId, String(identifier).slice(0, 254), success, reason, ip ?? null, userAgent?.slice(0, 500) ?? null],
  );
}

/**
 * Lock-out for one sign-in source (user + IP): failed password attempts from
 * that IP within the window, counting only those after the user's last
 * successful sign-in from it and after their last password change.
 * @returns {Promise<{ failures: number, lockedUntil: Date|null }>}
 */
export async function sourceLockState(userId, ip, { maxAttempts, lockMinutes }, db = pool) {
  const { rows } = await db.query(
    `SELECT count(*)::int AS failures, max(a.created_at) AS last_failure
       FROM login_attempts a
       JOIN users u ON u.id = a.user_id
      WHERE a.user_id = $1
        AND a.ip_address IS NOT DISTINCT FROM $2
        AND NOT a.success
        AND a.reason = 'bad_password'
        AND a.created_at > now() - make_interval(mins => $3::int)
        AND a.created_at > COALESCE(u.password_changed_at, '-infinity'::timestamptz)
        AND a.created_at > COALESCE(u.login_unlocked_at, '-infinity'::timestamptz)
        AND a.created_at > COALESCE((SELECT max(s.created_at) FROM login_attempts s
                                      WHERE s.user_id = $1 AND s.success AND s.ip_address IS NOT DISTINCT FROM $2),
                                    '-infinity'::timestamptz)`,
    [userId, ip ?? null, lockMinutes],
  );
  const { failures, last_failure: lastFailure } = rows[0];
  const lockedUntil = failures >= maxAttempts && lastFailure ? new Date(new Date(lastFailure).getTime() + lockMinutes * 60_000) : null;
  return { failures, lockedUntil };
}
