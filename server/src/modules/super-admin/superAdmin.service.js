import { pool, withTransaction } from '../../config/db.js';
import { ROLES, ROLE_LABELS, SUPER_ADMIN_LABEL } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { likePattern, pageMeta, pagination } from '../../utils/request.js';
import { generateTempPassword } from '../../utils/tokens.js';
import { revokeUserSessions } from '../auth/auth.repository.js';
import { recordAdminAction } from '../audit/audit.service.js';
import * as management from '../management/management.service.js';
import * as staff from '../staff/staff.service.js';
import * as lifecycle from '../students/students.lifecycle.service.js';
import * as usersRepository from '../users/users.repository.js';

/**
 * The super admin: one administrator account (admins.is_super_admin, at most
 * one by a unique index) with every admin permission plus:
 *   - an overview of the whole application,
 *   - every account of every role: activate / deactivate, reset password,
 *     unlock sign-in, sign out everywhere,
 *   - the only account that can create or change other administrators,
 *   - overrides of outpass decisions and complaint statuses (in their modules),
 *   - handing the role to another administrator.
 * Every action is written to the admin audit log.
 */

const IDENTIFIER_SQL = `COALESCE(s.register_number, a.admin_code, ms.employee_code, st.staff_code)`;

const ACCOUNT_SELECT = `
  SELECT u.id, u.role, u.full_name, u.email, u.mobile, u.is_active, u.must_change_password, u.failed_login_attempts,
         u.locked_until, u.last_login_at, u.created_at, ${IDENTIFIER_SQL} AS identifier,
         COALESCE(a.is_super_admin, FALSE) AS is_super_admin, s.account_status,
         (SELECT count(*) FROM auth_sessions x WHERE x.user_id = u.id AND x.revoked_at IS NULL AND x.expires_at > now())::int AS active_sessions
    FROM users u
    LEFT JOIN admins a ON a.user_id = u.id
    LEFT JOIN students s ON s.user_id = u.id
    LEFT JOIN management_staff ms ON ms.user_id = u.id
    LEFT JOIN maintenance_staff st ON st.user_id = u.id`;

function toAccount(row) {
  const lockedUntil = row.locked_until && new Date(row.locked_until) > new Date() ? row.locked_until : null;
  return {
    id: row.id,
    role: row.role,
    roleLabel: row.is_super_admin ? SUPER_ADMIN_LABEL : ROLE_LABELS[row.role],
    isSuperAdmin: row.is_super_admin,
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile,
    identifier: row.identifier,
    isActive: row.is_active,
    accountStatus: row.account_status ?? (row.is_active ? 'active' : 'inactive'),
    mustChangePassword: row.must_change_password,
    failedLoginAttempts: row.failed_login_attempts,
    lockedUntil,
    activeSessions: row.active_sessions,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
  };
}

async function requireAccount(userId, db = pool) {
  const { rows } = await db.query(`${ACCOUNT_SELECT} WHERE u.id = $1 AND u.deleted_at IS NULL`, [userId]);
  if (!rows[0]) throw ApiError.notFound('Account not found.', 'USER_NOT_FOUND');
  return toAccount(rows[0]);
}

const label = (account) => `${account.fullName} (${account.roleLabel})`;

function assertNotSelf(actor, account, what) {
  if (account.id === actor.id) throw ApiError.conflict(`You cannot ${what} your own account here.`, 'SELF_ACTION');
}

// ─── Overview ────────────────────────────────────────────────────────────────

const countBy = (rows, key = 'key') => Object.fromEntries(rows.map((row) => [row[key], Number(row.count)]));

export async function getOverview() {
  const q = async (sql, params) => (await pool.query(sql, params)).rows;
  const [users, sessions, logins, complaints, outpasses, hostels, rooms, students, notifications, audit, current] = await Promise.all([
    q(`SELECT role AS key, count(*) AS count,
              count(*) FILTER (WHERE is_active) AS active,
              count(*) FILTER (WHERE NOT is_active) AS inactive,
              count(*) FILTER (WHERE locked_until > now()) AS locked,
              count(*) FILTER (WHERE must_change_password) AS must_change
         FROM users WHERE deleted_at IS NULL GROUP BY role ORDER BY role`),
    q(`SELECT count(*) AS active, count(DISTINCT user_id) AS users FROM auth_sessions WHERE revoked_at IS NULL AND expires_at > now()`),
    q(`SELECT count(*) FILTER (WHERE success) AS succeeded, count(*) FILTER (WHERE NOT success) AS failed
         FROM login_attempts WHERE created_at > now() - interval '24 hours'`),
    q(`SELECT status AS key, count(*) AS count FROM complaints WHERE deleted_at IS NULL GROUP BY status`),
    q(`SELECT status AS key, count(*) AS count FROM outpass_requests WHERE status <> 'DRAFT' GROUP BY status`),
    q(`SELECT count(*) AS hostels FROM hostels WHERE deleted_at IS NULL`),
    q(`SELECT count(*) AS rooms, COALESCE(sum(r.capacity), 0) AS beds,
              (SELECT count(*) FROM room_assignments ra JOIN rooms rr ON rr.id = ra.room_id
                WHERE ra.vacated_at IS NULL AND rr.deleted_at IS NULL) AS occupied
         FROM rooms r WHERE r.deleted_at IS NULL`),
    q(`SELECT account_status AS key, count(*) AS count FROM students s JOIN users u ON u.id = s.user_id
        WHERE u.deleted_at IS NULL GROUP BY account_status`),
    q(`SELECT status AS key, count(*) AS count FROM notification_deliveries GROUP BY status`),
    q(`SELECT id, admin_name, actor_role, action, entity_type, entity_label, created_at
         FROM admin_audit_logs ORDER BY created_at DESC, id DESC LIMIT 12`),
    q(`SELECT u.id, u.full_name, u.email FROM admins a JOIN users u ON u.id = a.user_id WHERE a.is_super_admin`),
  ]);
  const room = rooms[0];
  const usersByRole = users.map((row) => ({
    role: row.key,
    roleLabel: ROLE_LABELS[row.key],
    total: Number(row.count),
    active: Number(row.active),
    inactive: Number(row.inactive),
    locked: Number(row.locked),
    mustChangePassword: Number(row.must_change),
  }));
  const sum = (field) => usersByRole.reduce((total, row) => total + row[field], 0);
  return {
    superAdmin: current[0] ? { id: current[0].id, fullName: current[0].full_name, email: current[0].email } : null,
    users: { total: sum('total'), active: sum('active'), inactive: sum('inactive'), locked: sum('locked'), byRole: usersByRole },
    sessions: { active: Number(sessions[0].active), signedInUsers: Number(sessions[0].users) },
    logins24h: { succeeded: Number(logins[0].succeeded), failed: Number(logins[0].failed) },
    complaints: countBy(complaints),
    outpasses: countBy(outpasses),
    estate: {
      hostels: Number(hostels[0].hostels),
      rooms: Number(room.rooms),
      beds: Number(room.beds),
      occupied: Number(room.occupied),
    },
    students: countBy(students),
    notifications: countBy(notifications),
    recentActivity: audit.map((row) => ({
      id: row.id,
      actor: row.admin_name,
      actorRole: row.actor_role,
      action: row.action,
      entityType: row.entity_type,
      entityLabel: row.entity_label,
      createdAt: row.created_at,
    })),
  };
}

// ─── Every account ──────────────────────────────────────────────────────────

export async function listAccounts(query) {
  const page = pagination(query, 25);
  const params = [];
  const add = (value) => `$${params.push(value)}`;
  const where = ['u.deleted_at IS NULL'];
  if (query.role) where.push(`u.role = ${add(query.role)}`);
  if (query.status === 'active') where.push('u.is_active');
  if (query.status === 'inactive') where.push('NOT u.is_active');
  if (query.status === 'locked') where.push('u.locked_until > now()');
  if (query.search) {
    const p = add(likePattern(query.search));
    where.push(`(u.full_name ILIKE ${p} OR u.email ILIKE ${p} OR u.mobile ILIKE ${p} OR ${IDENTIFIER_SQL} ILIKE ${p})`);
  }
  const { rows } = await pool.query(
    `SELECT t.*, count(*) OVER () AS total_count FROM (${ACCOUNT_SELECT} WHERE ${where.join(' AND ')}) t
      ORDER BY t.is_super_admin DESC, t.role, t.full_name LIMIT ${add(page.pageSize)} OFFSET ${add(page.offset)}`,
    params,
  );
  return { items: rows.map(toAccount), meta: pageMeta(page, Number(rows[0]?.total_count ?? 0)) };
}

export const getAccount = (userId) => requireAccount(userId);

/**
 * Activate or deactivate any account. Each role goes through its own module, so
 * its side effects still apply (a student's account history, sessions revoked…).
 * Students are marked inactive, which keeps their room; the full deactivation
 * (vacating the room) stays on the student's page.
 */
export async function setAccountStatus(actor, userId, { isActive, reason }) {
  const account = await requireAccount(userId);
  assertNotSelf(actor, account, isActive ? 'activate' : 'deactivate');
  if (account.isSuperAdmin && !isActive) {
    throw ApiError.conflict('The super admin account cannot be deactivated. Hand the role to another admin first.', 'SUPER_ADMIN_PROTECTED');
  }
  if (account.role === ROLES.STUDENT) {
    await lifecycle.setAccountStatus(actor, userId, { status: isActive ? 'active' : 'inactive', reason });
  } else if (account.role === ROLES.STAFF) {
    await staff.setStaffStatus(actor, userId, { isActive });
  } else {
    await management.setUserStatus(actor, userId, { isActive });
  }
  await recordAdminAction(pool, actor, {
    action: isActive ? 'superadmin.account_activated' : 'superadmin.account_deactivated',
    entityType: 'user',
    entityId: userId,
    entityLabel: label(account),
    previous: { isActive: account.isActive },
    next: { isActive, reason },
  });
  return requireAccount(userId);
}

/** New password for any account (generated unless given); it must be changed at the next sign-in. */
export async function resetPassword(actor, userId, { password }) {
  const temporaryPassword = password ?? generateTempPassword();
  const passwordHash = await hashPassword(temporaryPassword);
  const account = await requireAccount(userId);
  assertNotSelf(actor, account, 'reset the password of');
  await withTransaction(async (db) => {
    await usersRepository.updatePassword(userId, passwordHash, { mustChangePassword: true }, db);
    await revokeUserSessions(userId, { reason: 'password_reset_by_super_admin' }, db);
    await recordAdminAction(db, actor, { action: 'superadmin.password_reset', entityType: 'user', entityId: userId, entityLabel: label(account) });
  });
  return { temporaryPassword, account: await requireAccount(userId) };
}

/** Clear both sign-in lock-outs: the account lock and the per-source lock built from earlier failures. */
export async function unlockAccount(actor, userId) {
  const account = await requireAccount(userId);
  await withTransaction(async (db) => {
    await db.query(
      'UPDATE users SET locked_until = NULL, failed_login_attempts = 0, last_failed_login_at = NULL, login_unlocked_at = now() WHERE id = $1',
      [userId],
    );
    await recordAdminAction(db, actor, {
      action: 'superadmin.account_unlocked',
      entityType: 'user',
      entityId: userId,
      entityLabel: label(account),
      previous: { lockedUntil: account.lockedUntil, failedLoginAttempts: account.failedLoginAttempts },
    });
  });
  return requireAccount(userId);
}

/** End every session of an account (it must sign in again). */
export async function signOutEverywhere(actor, userId) {
  const account = await requireAccount(userId);
  assertNotSelf(actor, account, 'sign out');
  await withTransaction(async (db) => {
    await revokeUserSessions(userId, { reason: 'signed_out_by_super_admin' }, db);
    await recordAdminAction(db, actor, {
      action: 'superadmin.sessions_revoked',
      entityType: 'user',
      entityId: userId,
      entityLabel: label(account),
      previous: { activeSessions: account.activeSessions },
    });
  });
  return requireAccount(userId);
}

/**
 * Hand the super admin role to another active administrator. The current super
 * admin confirms with their password; afterwards they are a regular admin.
 */
export async function transferRole(actor, { userId, currentPassword }) {
  if (userId === actor.id) throw ApiError.conflict('You are already the super admin.', 'NO_CHANGE');
  await withTransaction(async (db) => {
    const { rows: me } = await db.query(
      'SELECT u.password_hash FROM users u JOIN admins a ON a.user_id = u.id WHERE u.id = $1 AND a.is_super_admin FOR UPDATE OF a',
      [actor.id],
    );
    if (!me[0]) throw ApiError.forbidden('Only the super admin can do this.', 'SUPER_ADMIN_REQUIRED');
    if (!(await verifyPassword(currentPassword, me[0].password_hash))) {
      throw ApiError.validation('Your password is incorrect.', { currentPassword: 'Your password is incorrect' });
    }
    const { rows: target } = await db.query(
      `SELECT u.id, u.full_name FROM users u JOIN admins a ON a.user_id = u.id
        WHERE u.id = $1 AND u.role = 'admin' AND u.is_active AND u.deleted_at IS NULL FOR UPDATE OF a`,
      [userId],
    );
    if (!target[0]) throw ApiError.validation('Choose an active administrator.', { userId: 'Choose an active administrator account' });
    await db.query('UPDATE admins SET is_super_admin = FALSE WHERE user_id = $1', [actor.id]);
    await db.query('UPDATE admins SET is_super_admin = TRUE WHERE user_id = $1', [userId]);
    await recordAdminAction(db, actor, {
      action: 'superadmin.transferred',
      entityType: 'user',
      entityId: userId,
      entityLabel: `${target[0].full_name} (${SUPER_ADMIN_LABEL})`,
      previous: { superAdminId: actor.id, superAdminName: actor.fullName },
      next: { superAdminId: userId, superAdminName: target[0].full_name },
    });
  });
  return requireAccount(userId);
}
