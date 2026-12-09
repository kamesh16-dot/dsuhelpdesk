import { pool, withTransaction } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordAdminAction } from '../audit/audit.service.js';
import { assignTarget, endAssignment } from '../outpass/outpass.admin.service.js';
import { classMembers, followClassMentor } from './academic.mentors.js';

/**
 * One class with its hierarchy and mentor, the class mentor (assign / change / remove), and creating a range of
 * classes (e.g. A1–A7) in one step. A class is its section (A1 is both). A class mentor is the mentor assignment for the class's department, year and
 * section, so outpass routing picks it up unchanged.
 */

const CLASS_SQL = `
  SELECT c.*, d.name AS department_name, d.code AS department_code, d.school_id, s.name AS school_name,
         p.name AS programme_name, p.duration_years, b.label AS batch_label, y.label AS session_label,
         (SELECT count(*)::int FROM academic_student_records r WHERE r.class_id = c.id AND r.academic_status = 'active') AS students
    FROM academic_classes c JOIN academic_departments d ON d.id = c.department_id LEFT JOIN schools s ON s.id = d.school_id
    LEFT JOIN programmes p ON p.id = c.programme_id LEFT JOIN batches b ON b.id = c.batch_id LEFT JOIN academic_years y ON y.id = c.academic_year_id
   WHERE c.id = $1 AND c.deleted_at IS NULL`;

async function loadClass(db, id, { lock = false } = {}) {
  const { rows } = await db.query(`${CLASS_SQL}${lock ? ' FOR UPDATE OF c' : ''}`, [id]);
  if (!rows[0]) throw ApiError.notFound('Class not found.', 'NOT_FOUND');
  return rows[0];
}

/** The mentor in charge of a class: its own assignment, or else a year-wide one of the department (inherited). */
async function mentorOf(db, c) {
  const { rows } = await db.query(
    `SELECT ma.id, ma.mentor_id, ma.section, u.full_name, m.employee_code
       FROM mentor_assignments ma JOIN users u ON u.id = ma.mentor_id JOIN management_staff m ON m.user_id = ma.mentor_id
      WHERE ma.ended_at IS NULL AND ma.department_id = $1 AND ma.academic_year = $2 AND (ma.section IS NOT DISTINCT FROM $3 OR ma.section IS NULL)
      ORDER BY ma.section NULLS LAST LIMIT 1`,
    [c.department_id, c.student_year, c.section],
  );
  const m = rows[0];
  if (!m) return null;
  return { assignmentId: m.id, id: m.mentor_id, name: m.full_name, employeeCode: m.employee_code, inherited: (m.section ?? null) !== (c.section ?? null) };
}

const classDto = (c, mentor) => ({
  id: c.id, name: c.name, isActive: c.is_active, studentYear: c.student_year, section: c.section,
  school: c.school_id ? { id: c.school_id, name: c.school_name } : null,
  department: { id: c.department_id, name: c.department_name, code: c.department_code },
  programme: c.programme_id ? { id: c.programme_id, name: c.programme_name, durationYears: c.duration_years } : null,
  batch: c.batch_id ? { id: c.batch_id, label: c.batch_label } : null,
  session: c.academic_year_id ? { id: c.academic_year_id, label: c.session_label } : null,
  mentor, counts: { students: c.students }, createdAt: c.created_at, updatedAt: c.updated_at,
});

export async function classDetail(id) {
  const c = await loadClass(pool, id);
  return classDto(c, await mentorOf(pool, c));
}

/**
 * Assign or change the class mentor (the mentor must belong to the class's department). Every student of the class
 * follows it: their personal mentor assignments end and waiting applications move to the class mentor.
 */
export async function setClassMentor(actor, id, mentorId) {
  const followed = await withTransaction(async (db) => {
    const c = await loadClass(db, id);
    if (!c.is_active) throw ApiError.conflict('This class is archived. Restore it first.', 'CLASS_ARCHIVED');
    await assignTarget(db, actor, 'mentor', mentorId, { department_id: c.department_id, academic_year: c.student_year, section: c.section ?? null });
    return followClassMentor(db, actor, await classMembers(db, id));
  });
  return { ...(await classDetail(id)), followed };
}

/** End the class's own mentor assignment; pending outpasses move to whoever is in charge next. */
export async function removeClassMentor(actor, id) {
  const c = await loadClass(pool, id);
  const mentor = await mentorOf(pool, c);
  if (!mentor || mentor.inherited) throw ApiError.conflict('This class has no mentor of its own to remove.', 'NO_CLASS_MENTOR');
  await endAssignment(actor, 'mentor', mentor.assignmentId);
  return classDetail(id);
}

/**
 * Create classes `prefix + from … prefix + to` (A1–A7) for one department, year and (optionally) programme, batch
 * and session; each class is its section code. Classes that already exist are skipped, not duplicated.
 */
export async function createClassRange(actor, input) {
  const { departmentId, programmeId = null, batchId = null, academicYearId = null, studentYear, prefix, from, to, namePrefix = '' } = input;
  const codes = Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${from + i}`);
  return withTransaction(async (db) => {
    const { rows: [dept] } = await db.query('SELECT id, name, is_active FROM academic_departments WHERE id = $1 AND deleted_at IS NULL', [departmentId]);
    if (!dept?.is_active) throw ApiError.validation(undefined, { departmentId: 'Choose an active department' });
    if (programmeId && !(await db.query('SELECT 1 FROM department_programmes dp JOIN programmes p ON p.id = dp.programme_id WHERE dp.department_id = $1 AND dp.programme_id = $2 AND p.is_active AND p.deleted_at IS NULL', [departmentId, programmeId])).rowCount) {
      throw ApiError.validation(undefined, { programmeId: 'The department doesn’t offer this programme' });
    }
    if (batchId && !(await db.query('SELECT 1 FROM batches WHERE id = $1 AND deleted_at IS NULL AND is_active', [batchId])).rowCount) throw ApiError.validation(undefined, { batchId: 'Choose an active batch' });
    if (academicYearId && !(await db.query('SELECT 1 FROM academic_years WHERE id = $1 AND deleted_at IS NULL AND is_active', [academicYearId])).rowCount) throw ApiError.validation(undefined, { academicYearId: 'Choose an active session' });

    const { rows: known } = await db.query('SELECT code, is_active FROM sections WHERE code = ANY($1::text[])', [codes]);
    const inactive = known.filter((s) => !s.is_active).map((s) => s.code);
    if (inactive.length) throw ApiError.validation(`Section(s) ${inactive.join(', ')} are archived. Restore them first.`, { prefix: 'Archived sections' });
    // A class is its section: creating classes A1–A7 adds the codes A1–A7.
    const missing = codes.filter((code) => !known.some((s) => s.code === code));
    for (const code of missing) await db.query('INSERT INTO sections (code) VALUES ($1)', [code]);

    const created = [];
    const skipped = [];
    for (const code of codes) {
      const name = `${namePrefix}${code}`.trim();
      const { rows } = await db.query(
        `INSERT INTO academic_classes (name, department_id, programme_id, batch_id, academic_year_id, student_year, section)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (department_id, COALESCE(programme_id, 0), COALESCE(batch_id, 0), COALESCE(academic_year_id, 0), student_year, COALESCE(section, '')) WHERE deleted_at IS NULL
         DO NOTHING RETURNING id, name`,
        [name, departmentId, programmeId, batchId, academicYearId, studentYear, code],
      );
      if (rows[0]) created.push(rows[0]);
      else skipped.push(name);
    }
    await recordAdminAction(db, actor, {
      action: 'academic.classes.bulk_created', entityType: 'academic_classes', entityId: null, entityLabel: `${dept.name}: ${codes[0]}–${codes.at(-1)}`,
      next: { departmentId, programmeId, batchId, academicYearId, studentYear, created: created.map((c) => c.name), skipped, sectionsCreated: missing },
    });
    return { created, skipped, sectionsCreated: missing };
  });
}
