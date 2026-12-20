import { SQL } from '../../constants/complaints.js';
import { ApiError } from '../../utils/ApiError.js';
import { revokeUserSessions } from '../auth/auth.repository.js';

/**
 * Deleting a person (management user, maintenance staff or student).
 *
 * A person is deleted in two steps: deactivate first (which hands their work
 * over), then delete. Deleting is a soft delete: the account disappears from
 * every list and can no longer sign in, but complaints, approvals and the
 * audit trail keep showing who did what. The email address becomes free for a
 * new account; employee IDs, staff codes and register numbers stay reserved,
 * so history never points at two different people.
 */

/** Work that still depends on the person, each with the number of open items. */
const BLOCKERS = [
  ['open complaint(s) they supervise', `SELECT count(*) AS n FROM complaints c WHERE c.supervisor_id = $1 AND c.deleted_at IS NULL AND ${SQL.OPEN('c')}`],
  ['department(s) where they are the default supervisor', 'SELECT count(*) AS n FROM departments WHERE default_supervisor_id = $1 AND deleted_at IS NULL'],
  [
    'open complaint(s) assigned to them',
    `SELECT count(*) AS n FROM complaint_assignments ca JOIN complaints c ON c.id = ca.complaint_id
      WHERE ca.staff_id = $1 AND ca.ended_at IS NULL AND c.deleted_at IS NULL AND ${SQL.OPEN('c')}`,
  ],
  ['mentor assignment(s)', 'SELECT count(*) AS n FROM mentor_assignments WHERE mentor_id = $1 AND ended_at IS NULL'],
  ['HOD assignment(s)', 'SELECT count(*) AS n FROM hod_assignments WHERE hod_id = $1 AND ended_at IS NULL'],
  ['AD assignment(s)', 'SELECT count(*) AS n FROM ad_assignments WHERE ad_id = $1 AND ended_at IS NULL'],
  ['dean assignment(s)', 'SELECT count(*) AS n FROM dean_assignments WHERE dean_id = $1 AND ended_at IS NULL'],
  ['outpass application(s) waiting for their decision', "SELECT count(*) AS n FROM outpass_approvals WHERE approver_id = $1 AND status = 'PENDING'"],
];

/**
 * Throws 409 unless the account is deactivated and nothing open depends on it.
 * @param {{ id: number, isActive: boolean, label: string }} person
 */
export async function assertDeletable(db, person, { deactivateHint = 'Deactivate the account first.' } = {}) {
  if (person.isActive) {
    throw ApiError.conflict(`${person.label} is still active. ${deactivateHint}`, 'DEACTIVATE_FIRST');
  }
  const open = [];
  for (const [label, sql] of BLOCKERS) {
    const { rows } = await db.query(sql, [person.id]);
    if (rows[0].n > 0) open.push(`${rows[0].n} ${label}`);
  }
  if (open.length) {
    throw ApiError.conflict(`${person.label} can't be deleted yet: ${open.join(', ')}. Reassign or end them first.`, 'USER_HAS_OPEN_WORK');
  }
}

/** Soft-delete the account, sign it out everywhere and drop its management scopes. */
export async function softDeleteUser(db, userId) {
  await db.query('UPDATE users SET deleted_at = now(), is_active = false WHERE id = $1 AND deleted_at IS NULL', [userId]);
  await revokeUserSessions(userId, { reason: 'account_deleted' }, db);
  await db.query('DELETE FROM management_hostel_scopes WHERE user_id = $1', [userId]);
  await db.query('DELETE FROM management_department_scopes WHERE user_id = $1', [userId]);
}
