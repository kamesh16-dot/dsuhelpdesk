import { pool } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';

/**
 * Department routing rules.
 *   - Each category maps to a responsible department (complaint_categories.department_id),
 *     so Food and Laundry complaints go to their own departments, not to maintenance.
 *   - A department may name a default supervisor; new and reopened complaints are routed to them.
 *   - A supervisor with department scopes may only supervise complaints of those departments.
 *   - A supervisor with hostel scopes may only supervise complaints from those hostels (or blocks),
 *     so a Boys Hostel complaint never reaches a supervisor who looks after another hostel.
 *     `place` is { hostelId, blockId } of the complaint's room; no scopes means every hostel.
 */

export async function requireActiveDepartment(departmentId, db = pool) {
  const { rows } = await db.query(
    'SELECT id, name, kind, is_maintenance, default_supervisor_id FROM departments WHERE id = $1 AND is_active AND deleted_at IS NULL',
    [departmentId],
  );
  if (!rows[0]) throw ApiError.validation('Choose an active department.', { departmentId: 'Choose an active department' });
  return rows[0];
}

async function findActiveSupervisor(userId, db) {
  const { rows } = await db.query(
    `SELECT u.id, u.full_name,
            ARRAY(SELECT department_id FROM management_department_scopes s WHERE s.user_id = u.id) AS department_ids,
            COALESCE((SELECT json_agg(json_build_object('hostelId', h.hostel_id, 'blockId', h.block_id))
                        FROM management_hostel_scopes h WHERE h.user_id = u.id), '[]'::json) AS hostel_scopes
       FROM users u JOIN management_staff m ON m.user_id = u.id
      WHERE u.id = $1 AND m.role = 'supervisor' AND u.is_active AND u.deleted_at IS NULL`,
    [userId],
  );
  return rows[0] ?? null;
}

const coversDepartment = (supervisor, departmentId) =>
  !departmentId || !supervisor.department_ids.length || supervisor.department_ids.includes(departmentId);

/** True when the supervisor's hostel scopes include the complaint's hostel (and block, if the scope names one). */
export function coversPlace(hostelScopes, place) {
  if (!hostelScopes?.length || !place?.hostelId) return true;
  return hostelScopes.some(
    (s) => Number(s.hostelId) === Number(place.hostelId) && (!s.blockId || Number(s.blockId) === Number(place.blockId)),
  );
}

const covers = (supervisor, departmentId, place) =>
  coversDepartment(supervisor, departmentId) && coversPlace(supervisor.hostel_scopes, place);

/** The complaint's hostel/block, from the complaint row. */
export const placeOf = (complaint) => ({ hostelId: complaint?.hostel_id ?? null, blockId: complaint?.block_id ?? null });

/** An active supervisor allowed to handle `departmentId` in `place`, or a 422. */
export async function requireSupervisorFor(supervisorId, departmentId, db = pool, place = null) {
  const supervisor = await findActiveSupervisor(supervisorId, db);
  if (!supervisor) throw ApiError.validation('Choose an active supervisor.', { supervisorId: 'Choose an active supervisor' });
  if (!coversDepartment(supervisor, departmentId)) {
    throw ApiError.validation('That supervisor does not cover this department.', {
      supervisorId: 'Choose a supervisor who covers this complaint’s department',
    });
  }
  if (!coversPlace(supervisor.hostel_scopes, place)) {
    throw ApiError.validation('That supervisor does not cover this hostel.', {
      supervisorId: 'Choose a supervisor who covers this complaint’s hostel',
    });
  }
  return supervisor;
}

/**
 * The department's default supervisor if they are active and cover it (and the place); otherwise the only
 * active supervisor scoped to both this department and this hostel, else null.
 */
export async function defaultSupervisorFor(department, db = pool, place = null) {
  if (!department?.id) return null;
  if (department.default_supervisor_id) {
    const supervisor = await findActiveSupervisor(department.default_supervisor_id, db);
    if (supervisor && covers(supervisor, department.id, place)) return supervisor;
  }
  if (!place?.hostelId) return null;
  const { rows } = await db.query(
    `SELECT DISTINCT u.id
       FROM users u
       JOIN management_staff m ON m.user_id = u.id AND m.role = 'supervisor'
       JOIN management_department_scopes d ON d.user_id = u.id AND d.department_id = $1
       JOIN management_hostel_scopes h ON h.user_id = u.id AND h.hostel_id = $2 AND (h.block_id IS NULL OR h.block_id = $3)
      WHERE u.is_active AND u.deleted_at IS NULL`,
    [department.id, place.hostelId, place.blockId ?? null],
  );
  // Only route automatically when exactly one supervisor fits; otherwise management decides.
  return rows.length === 1 ? findActiveSupervisor(rows[0].id, db) : null;
}

/** Department and supervisor for a new complaint in `category`, raised from `place`. */
export async function routeNewComplaint(category, db = pool, place = null) {
  if (!category.department_id) return { departmentId: null, supervisorId: null };
  const { rows } = await db.query(
    'SELECT id, name, default_supervisor_id FROM departments WHERE id = $1 AND is_active AND deleted_at IS NULL',
    [category.department_id],
  );
  const department = rows[0];
  if (!department) return { departmentId: null, supervisorId: null };
  const supervisor = await defaultSupervisorFor(department, db, place);
  return { departmentId: department.id, departmentName: department.name, supervisorId: supervisor?.id ?? null };
}

/** The complaint's current supervisor if they are still active and cover `departmentId` and its hostel, else null. */
export async function currentSupervisorFor(complaint, departmentId, db = pool) {
  if (!complaint.supervisor_id) return null;
  const current = await findActiveSupervisor(complaint.supervisor_id, db);
  return current && covers(current, departmentId, placeOf(complaint)) ? current : null;
}

/** Keep the current supervisor if still active and in scope; otherwise fall back to the department default. */
export async function supervisorForReopen(complaint, db = pool) {
  const current = await currentSupervisorFor(complaint, complaint.department_id, db);
  if (current) return current.id;
  if (!complaint.department_id) return null;
  const { rows } = await db.query('SELECT id, default_supervisor_id FROM departments WHERE id = $1', [complaint.department_id]);
  const fallback = await defaultSupervisorFor(rows[0], db, placeOf(complaint));
  // No active supervisor: the complaint returns to management to be forwarded again.
  return fallback?.id ?? null;
}
