import { withTransaction } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';
import { recordAdminAction } from '../audit/audit.service.js';
import { assignTarget, targetOf } from '../outpass/outpass.admin.service.js';
import { followClassMentor } from './academic.mentors.js';

/**
 * Student allocation (class, mentor, department transfer) and year-end promotion. Every change is made in one
 * transaction, mirrored to the linked roster entry, written to student_academic_history and audited.
 * Nothing changes without an explicit request; promotion is previewed first and re-checked on confirmation.
 */

const MAX = 500;
const keyOf = (r) => `${r.kind}:${r.id}`;

/** The chosen records (accounts and unregistered roster entries), locked for the change. */
async function lockRecords(db, refs) {
  if (refs.length > MAX) throw ApiError.validation(`Choose at most ${MAX} students at a time.`, { students: `At most ${MAX}` });
  const accounts = refs.filter((r) => r.kind === 'account').map((r) => r.id);
  const roster = refs.filter((r) => r.kind === 'roster').map((r) => r.id);
  await db.query('SELECT 1 FROM students WHERE user_id = ANY($1::int[]) FOR UPDATE', [accounts]);
  await db.query('SELECT 1 FROM student_registry WHERE id = ANY($1::int[]) FOR UPDATE', [roster]);
  const { rows } = await db.query(
    `SELECT r.*, d.name AS department_name, c.name AS class_name, p.duration_years, b.start_year, b.end_year
       FROM academic_student_records r
       LEFT JOIN academic_departments d ON d.id = r.department_id LEFT JOIN academic_classes c ON c.id = r.class_id
       LEFT JOIN programmes p ON p.id = r.programme_id LEFT JOIN batches b ON b.id = r.batch_id
      WHERE (r.kind = 'account' AND r.id = ANY($1::int[])) OR (r.kind = 'roster' AND r.id = ANY($2::int[]))`,
    [accounts, roster],
  );
  if (rows.length !== new Set(refs.map(keyOf)).size) throw ApiError.validation('One of the students no longer exists or has registered since. Reload and try again.', { students: 'Reload the list' });
  return rows;
}

const CONSTRAINTS = {
  student_class_department_check: 'The class belongs to another department.',
  student_programme_department_check: 'The department does not offer this student’s programme.',
};

/** Update a record and its linked roster entry (the trigger keeps department, programme, batch and year consistent). */
async function update(db, record, sets) {
  const entries = Object.entries(sets);
  const assign = (offset) => entries.map(([column], i) => `${column} = $${i + offset}`).join(', ');
  const values = entries.map(([, value]) => value);
  try {
    if (record.kind === 'account') await db.query(`UPDATE students SET ${assign(2)} WHERE user_id = $1`, [record.id, ...values]);
    if (record.registry_id) await db.query(`UPDATE student_registry SET ${assign(2)} WHERE id = $1`, [record.registry_id, ...values]);
  } catch (err) {
    if (CONSTRAINTS[err.constraint]) throw ApiError.validation(`${record.full_name}: ${CONSTRAINTS[err.constraint]}`, { students: CONSTRAINTS[err.constraint] });
    throw err;
  }
}

const snapshot = (r) => ({ departmentId: r.department_id, department: r.department_name, classId: r.class_id, className: r.class_name, academicYear: r.academic_year, academicYearId: r.academic_year_id });

async function historyRow(db, actor, record, promotionId, action, previous, next) {
  await db.query(
    `INSERT INTO student_academic_history (student_id, registry_id, promotion_id, action, previous, next, performed_by) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [record.kind === 'account' ? record.id : null, record.registry_id, promotionId, action, previous, next, actor.id],
  );
}

async function startRun(db, actor, kind, criteria, toSessionId = null) {
  const { rows } = await db.query('INSERT INTO academic_promotions (kind, criteria, to_session_id, performed_by) VALUES ($1, $2, $3, $4) RETURNING id', [kind, criteria, toSessionId, actor.id]);
  return rows[0].id;
}

/**
 * Allocate students: `classId` (the class decides department, programme, batch, year and section), `mentorId`
 * (an individual mentor assignment, which must fit the mentor's home department), or `departmentId` (a transfer:
 * the class and individual mentor are cleared; the programme is kept only if the new department offers it).
 */
export async function allocateStudents(actor, { students, classId, mentorId, departmentId, removeFromClass = false }) {
  return withTransaction(async (db) => {
    const records = await lockRecords(db, students);
    const runId = await startRun(db, actor, 'allocation', { classId, mentorId, departmentId, removeFromClass, students: students.length });
    let changed = 0;
    // Take students out of their class; department, programme, batch, year and section stay as they are.
    if (removeFromClass) {
      for (const r of records.filter((x) => x.class_id)) {
        await update(db, r, { class_id: null });
        await historyRow(db, actor, r, runId, 'class_changed', snapshot(r), { classId: null, className: null });
        changed += 1;
      }
    }
    if (classId) {
      const { rows: [cls] } = await db.query('SELECT id, name, department_id, is_active FROM academic_classes WHERE id = $1 AND deleted_at IS NULL', [classId]);
      if (!cls?.is_active) throw ApiError.validation(undefined, { classId: 'Choose an active class' });
      const moved = records.filter((x) => x.class_id !== classId);
      for (const r of moved) {
        await update(db, r, { class_id: classId });
        await historyRow(db, actor, r, runId, r.department_id === cls.department_id ? 'class_changed' : 'department_transferred', snapshot(r), { classId, className: cls.name, departmentId: cls.department_id });
        changed += 1;
      }
      // Students placed in a class take its mentor.
      await followClassMentor(db, actor, { accountIds: moved.filter((r) => r.kind === 'account').map((r) => r.id), registryIds: moved.map((r) => r.registry_id) });
    }
    if (departmentId) {
      const { rows: [dept] } = await db.query('SELECT id, name, school_id, is_active FROM academic_departments WHERE id = $1 AND deleted_at IS NULL', [departmentId]);
      if (!dept?.is_active || !dept.school_id) throw ApiError.validation(undefined, { departmentId: 'Choose an active department that belongs to a school' });
      for (const r of records.filter((x) => x.department_id !== departmentId)) {
        const offered = r.programme_id && (await db.query('SELECT 1 FROM department_programmes WHERE department_id = $1 AND programme_id = $2', [departmentId, r.programme_id])).rowCount;
        await update(db, r, { class_id: null, programme_id: offered ? r.programme_id : null, department_id: departmentId });
        // A personal mentor of the old department no longer fits; class mentors of the new department take over.
        await db.query('UPDATE mentor_assignments SET ended_at = now(), ended_by = $3 WHERE ended_at IS NULL AND (student_id = $1 OR registry_id = $2)',
          [r.kind === 'account' ? r.id : null, r.registry_id, actor.id]);
        await historyRow(db, actor, r, runId, 'department_transferred', snapshot(r), { departmentId, department: dept.name, programmeKept: Boolean(offered) });
        changed += 1;
      }
    }
    if (mentorId) {
      for (const r of records) {
        const result = await assignTarget(db, actor, 'mentor', mentorId, await targetOf(db, 'mentor', { registerNumber: r.register_number }), { transfer: false });
        if (!result.unchanged) {
          await historyRow(db, actor, r, runId, 'mentor_changed', {}, { mentorId });
          changed += 1;
        }
      }
    }
    await db.query('UPDATE academic_promotions SET changed = $2 WHERE id = $1', [runId, changed]);
    await recordAdminAction(db, actor, {
      action: 'academic.allocation', entityType: 'academic_allocation', entityId: runId, entityLabel: `${records.length} student(s)`,
      next: { classId, mentorId, departmentId, removeFromClass, changed },
    });
    return { id: runId, changed, students: records.length };
  });
}

/**
 * Who moves where. A student in their programme's final year (or the batch's last year) graduates; others go up one
 * year, into the class of the same department, programme, batch and section for the next year (preferring the target
 * session's class). Students whose class is missing for the next year are promoted without a class and flagged.
 */
async function plan(db, criteria) {
  const params = [criteria.fromYear];
  const where = ["r.academic_status = 'active'", 'r.academic_year = $1'];
  for (const [field, column] of [['departmentId', 'department_id'], ['programmeId', 'programme_id'], ['batchId', 'batch_id'], ['classId', 'class_id']]) {
    if (criteria[field]) where.push(`r.${column} = $${params.push(criteria[field])}`);
  }
  if (criteria.schoolId) where.push(`d.school_id = $${params.push(criteria.schoolId)}`);
  const { rows } = await db.query(
    `SELECT r.*, d.name AS department_name, c.name AS class_name, p.duration_years, b.start_year, b.end_year
       FROM academic_student_records r
       LEFT JOIN academic_departments d ON d.id = r.department_id LEFT JOIN academic_classes c ON c.id = r.class_id
       LEFT JOIN programmes p ON p.id = r.programme_id LEFT JOIN batches b ON b.id = r.batch_id
      WHERE ${where.join(' AND ')} ORDER BY d.name, r.full_name LIMIT ${MAX + 1}`,
    params,
  );
  if (rows.length > MAX) throw ApiError.validation(`More than ${MAX} students match. Narrow the selection (department, batch or class).`, {});
  const { rows: classes } = await db.query('SELECT id, name, department_id, programme_id, batch_id, academic_year_id, student_year, section FROM academic_classes WHERE deleted_at IS NULL AND is_active');
  const same = (a, b) => (a ?? null) === (b ?? null);
  return rows.map((r) => {
    const duration = r.duration_years ?? (r.end_year && r.start_year ? r.end_year - r.start_year : null);
    const base = { kind: r.kind, id: r.id, name: r.full_name, registerNumber: r.register_number, department: r.department_name, fromYear: r.academic_year, fromClass: r.class_name, record: r };
    if (duration && r.academic_year >= duration) return { ...base, action: 'graduate', toYear: null, note: `Final year of a ${duration}-year programme` };
    if (r.academic_year >= 6) return { ...base, action: 'skip', toYear: null, note: 'Already in year 6; set a programme to graduate them' };
    const toYear = r.academic_year + 1;
    const candidates = classes.filter((c) => c.department_id === r.department_id && c.student_year === toYear && same(c.programme_id, r.programme_id) && same(c.batch_id, r.batch_id) && same(c.section, r.section));
    const target = candidates.find((c) => c.academic_year_id === criteria.toSessionId) ?? candidates.find((c) => !c.academic_year_id);
    const note = r.class_id && !target ? `No year ${toYear} class yet; promoted without a class` : null;
    return { ...base, action: 'promote', toYear, toClassId: target?.id ?? null, toClass: target?.name ?? null, note };
  });
}

const publicRow = ({ record: _record, ...row }) => row;
const summaryOf = (rows) => ({ promote: rows.filter((r) => r.action === 'promote').length, graduate: rows.filter((r) => r.action === 'graduate').length, skip: rows.filter((r) => r.action === 'skip').length });

async function checkSession(db, toSessionId) {
  const { rows } = await db.query('SELECT id, label FROM academic_years WHERE id = $1 AND deleted_at IS NULL', [toSessionId]);
  if (!rows[0]) throw ApiError.validation(undefined, { toSessionId: 'Choose the academic session students move into' });
  return rows[0];
}

export async function previewPromotion(criteria) {
  return withTransaction(async (db) => {
    const session = await checkSession(db, criteria.toSessionId);
    const rows = await plan(db, criteria);
    return { session, summary: summaryOf(rows), rows: rows.map(publicRow) };
  });
}

/**
 * Apply a previewed promotion. The plan is computed again inside the transaction; only the students the admin kept
 * selected (`students`) are changed, and only if they still match.
 */
export async function runPromotion(actor, criteria) {
  return withTransaction(async (db) => {
    await db.query('SELECT pg_advisory_xact_lock(74201012, 1)');
    const session = await checkSession(db, criteria.toSessionId);
    const chosen = new Set(criteria.students.map(keyOf));
    const rows = (await plan(db, criteria)).filter((r) => chosen.has(keyOf(r)));
    if (rows.length !== chosen.size) throw ApiError.conflict('Some students no longer match this promotion (they may have been promoted already). Preview again.', 'PROMOTION_STALE');
    const runId = await startRun(db, actor, 'promotion', { ...criteria, students: chosen.size }, session.id);
    for (const row of rows) {
      const r = row.record;
      if (row.action === 'promote') {
        await update(db, r, { class_id: row.toClassId, academic_year: row.toYear, academic_year_id: session.id });
        await historyRow(db, actor, r, runId, 'promoted', snapshot(r), { academicYear: row.toYear, classId: row.toClassId, className: row.toClass, academicYearId: session.id });
      } else if (row.action === 'graduate') {
        // Graduation is recorded; the account, room and hostel stay until the hostel office deactivates or vacates them.
        if (r.kind === 'account') await db.query("UPDATE students SET academic_status = 'graduated', actual_graduation_date = COALESCE(actual_graduation_date, CURRENT_DATE) WHERE user_id = $1", [r.id]);
        else await db.query('UPDATE student_registry SET is_active = FALSE, deactivated_at = now() WHERE id = $1', [r.id]);
        await historyRow(db, actor, r, runId, 'graduated', snapshot(r), { academicStatus: 'graduated', academicYearId: session.id });
      }
    }
    const summary = summaryOf(rows);
    await db.query('UPDATE academic_promotions SET changed = $2, graduated = $3, skipped = $4 WHERE id = $1', [runId, summary.promote, summary.graduate, summary.skip]);
    await recordAdminAction(db, actor, {
      action: 'academic.promotion', entityType: 'academic_promotion', entityId: runId, entityLabel: `Year ${criteria.fromYear} → ${session.label}`, next: summary,
    });
    return { id: runId, session, summary };
  });
}

/** A student's academic history (promotions, transfers, class and mentor changes), newest first. */
export async function academicHistory(db, { studentId = null, registryId = null }) {
  const { rows } = await db.query(
    `SELECT h.id, h.action, h.previous, h.next, h.created_at, u.full_name AS performed_by
       FROM student_academic_history h LEFT JOIN users u ON u.id = h.performed_by
      WHERE ($1::int IS NOT NULL AND h.student_id = $1) OR ($2::int IS NOT NULL AND h.registry_id = $2)
      ORDER BY h.created_at DESC, h.id DESC LIMIT 100`,
    [studentId, registryId],
  );
  return rows.map((r) => ({ id: r.id, action: r.action, previous: r.previous, next: r.next, at: r.created_at, by: r.performed_by }));
}

/** Promotion and allocation runs, newest first. */
export async function listRuns(db) {
  const { rows } = await db.query(
    `SELECT p.id, p.kind, p.criteria, p.changed, p.graduated, p.skipped, p.created_at, y.label AS session, u.full_name AS performed_by
       FROM academic_promotions p LEFT JOIN academic_years y ON y.id = p.to_session_id LEFT JOIN users u ON u.id = p.performed_by
      ORDER BY p.id DESC LIMIT 50`,
  );
  return rows.map((r) => ({ id: r.id, kind: r.kind, criteria: r.criteria, changed: r.changed, graduated: r.graduated, skipped: r.skipped, session: r.session, at: r.created_at, by: r.performed_by }));
}
