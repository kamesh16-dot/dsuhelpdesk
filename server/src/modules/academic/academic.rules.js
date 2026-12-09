import { ApiError } from '../../utils/ApiError.js';

/**
 * Relationship rules shared by faculty assignments, user management and the student import:
 * a mentor or HOD with a home department only takes students, classes or a department of that department.
 */
const HOME_ROLES = new Set(['mentor', 'hod']);

/** The academic department an assignment target belongs to (department, class, roster entry or student). */
export async function targetDepartment(db, target) {
  if (target.department_id) return target.department_id;
  if (target.registry_id) return (await db.query('SELECT department_id FROM student_registry WHERE id = $1', [target.registry_id])).rows[0]?.department_id ?? null;
  if (target.student_id) return (await db.query('SELECT department_id FROM students WHERE user_id = $1', [target.student_id])).rows[0]?.department_id ?? null;
  return null;
}

/** Refuse an assignment outside the faculty member's home department. */
export async function assertHomeDepartment(db, faculty, role, target, field = 'facultyId') {
  if (!HOME_ROLES.has(role)) return;
  const { rows } = await db.query(
    'SELECT m.academic_department_id, d.name FROM management_staff m LEFT JOIN academic_departments d ON d.id = m.academic_department_id WHERE m.user_id = $1',
    [faculty.id],
  );
  const home = rows[0]?.academic_department_id;
  if (!home) return;
  const department = await targetDepartment(db, target);
  if (department && department !== home) {
    const message = `${faculty.full_name} belongs to ${rows[0].name}, not this student's or class's department.`;
    throw ApiError.validation(message, { [field]: message });
  }
}

/** Before changing someone's home department: their current assignments must all be inside it. */
export async function assertAssignmentsFit(db, userId, role, departmentId) {
  if (!departmentId) return;
  const { rows } = role === 'hod'
    ? await db.query('SELECT 1 FROM hod_assignments WHERE hod_id = $1 AND ended_at IS NULL AND department_id <> $2 LIMIT 1', [userId, departmentId])
    : await db.query(
      `SELECT 1 FROM mentor_assignments ma
         LEFT JOIN student_registry sr ON sr.id = ma.registry_id LEFT JOIN students s ON s.user_id = ma.student_id
        WHERE ma.mentor_id = $1 AND ma.ended_at IS NULL AND COALESCE(ma.department_id, sr.department_id, s.department_id) <> $2 LIMIT 1`,
      [userId, departmentId],
    );
  if (rows.length) {
    throw ApiError.conflict('This person has assignments in another department. Reassign those first.', 'ASSIGNMENT_CONFLICT');
  }
}

/** A home department must exist, be active and belong to a school; only mentors and HODs have one. */
export async function checkHomeDepartment(db, role, departmentId) {
  if (departmentId === undefined || departmentId === null) return;
  if (!HOME_ROLES.has(role)) throw ApiError.validation(undefined, { academicDepartmentId: 'Only mentors and HODs have a home department' });
  const { rows } = await db.query('SELECT school_id FROM academic_departments WHERE id = $1 AND deleted_at IS NULL AND is_active', [departmentId]);
  if (!rows[0]) throw ApiError.validation(undefined, { academicDepartmentId: 'Choose an active department' });
  if (!rows[0].school_id) throw ApiError.validation(undefined, { academicDepartmentId: 'Assign this department to a school first' });
}
