import { pool, withTransaction } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';
import { likePattern, pageMeta, pagination } from '../../utils/request.js';
import { recordAdminAction } from '../audit/audit.service.js';

/**
 * Academic master data: School → Degree programme → Department → Batch → Academic session → Class.
 * Schools and departments are saved through their own endpoints (outpass schools, academic departments) and listed here.
 * Everything references these rows by ID; rows in use are deactivated (archived), not removed.
 */

/** Students (registered accounts and roster entries not registered yet) whose `column` is the row's id. */
const students = (column, alias = 'x.id') => `(SELECT count(*)::int FROM academic_student_records r WHERE r.${column} = ${alias} AND r.academic_status = 'active')`;

/**
 * key: primary key; columns: API field → column (saved fields); soft: has deleted_at; search: columns matched by `q`;
 * inUse: SQL returning a row when the entry is referenced; unique/checks/foreign: constraint → [field, message];
 * filters: query field → SQL (`$n` placeholder); readOnly: listed here, saved elsewhere.
 */
export const ENTITIES = {
  schools: {
    label: 'School', table: 'schools', key: 'id', soft: true, readOnly: true, order: 'x.name', search: ['x.name', 'x.code'],
    select: `SELECT x.*, (SELECT count(*)::int FROM academic_departments d WHERE d.school_id = x.id AND d.deleted_at IS NULL) AS departments,
                    (SELECT count(*)::int FROM programmes p WHERE p.school_id = x.id AND p.deleted_at IS NULL) AS programmes,
                    (SELECT count(*)::int FROM academic_student_records r JOIN academic_departments d ON d.id = r.department_id
                      WHERE d.school_id = x.id AND r.academic_status = 'active') AS students
               FROM schools x`,
    columns: { name: 'name', code: 'code', isActive: 'is_active' },
    dto: (r) => ({ counts: { departments: r.departments, programmes: r.programmes, students: r.students } }),
  },
  departments: {
    label: 'Department', table: 'academic_departments', key: 'id', soft: true, readOnly: true, order: 's.name NULLS LAST, x.name', search: ['x.name', 'x.code'],
    select: `SELECT x.*, s.name AS school_name,
                    (SELECT count(*)::int FROM department_programmes dp WHERE dp.department_id = x.id) AS programmes,
                    (SELECT count(*)::int FROM academic_classes c WHERE c.department_id = x.id AND c.deleted_at IS NULL) AS classes,
                    ${students('department_id')} AS students
               FROM academic_departments x LEFT JOIN schools s ON s.id = x.school_id`,
    columns: { name: 'name', code: 'code', schoolId: 'school_id', isActive: 'is_active' },
    dto: (r) => ({ schoolName: r.school_name, aliases: r.aliases, counts: { programmes: r.programmes, classes: r.classes, students: r.students } }),
    filters: { schoolId: 'x.school_id = $n' },
  },
  programmes: {
    label: 'Degree programme', table: 'programmes', key: 'id', soft: true, order: 's.name NULLS LAST, x.name', search: ['x.name', 'x.code'],
    select: `SELECT x.*, s.name AS school_name,
                    COALESCE((SELECT json_agg(json_build_object('id', d.id, 'name', d.name) ORDER BY d.name)
                                FROM department_programmes dp JOIN academic_departments d ON d.id = dp.department_id WHERE dp.programme_id = x.id), '[]') AS departments,
                    ${students('programme_id')} AS students
               FROM programmes x LEFT JOIN schools s ON s.id = x.school_id`,
    columns: { schoolId: 'school_id', name: 'name', code: 'code', level: 'level', durationYears: 'duration_years', isActive: 'is_active' },
    dto: (r) => ({ schoolName: r.school_name, departments: r.departments, departmentIds: r.departments.map((d) => d.id), counts: { students: r.students } }),
    inUse: `SELECT 1 FROM students WHERE programme_id = $1 UNION ALL SELECT 1 FROM student_registry WHERE programme_id = $1
            UNION ALL SELECT 1 FROM academic_classes WHERE programme_id = $1 AND deleted_at IS NULL LIMIT 1`,
    unique: { programmes_name_key: ['name', 'This school already has a programme with this name'], programmes_code_key: ['code', 'This code is in use in the school'] },
    filters: { schoolId: 'x.school_id = $n', departmentId: 'EXISTS (SELECT 1 FROM department_programmes dp WHERE dp.programme_id = x.id AND dp.department_id = $n)' },
  },
  'academic-years': {
    label: 'Academic session', table: 'academic_years', key: 'id', soft: true, order: 'x.start_date DESC', search: ['x.label'],
    select: `SELECT x.*, to_char(x.start_date, 'YYYY-MM-DD') AS start_iso, to_char(x.end_date, 'YYYY-MM-DD') AS end_iso,
                    ${students('academic_year_id')} AS students FROM academic_years x`,
    columns: { label: 'label', startDate: 'start_date', endDate: 'end_date', isCurrent: 'is_current', isActive: 'is_active' },
    dto: (r) => ({ startDate: r.start_iso, endDate: r.end_iso, counts: { students: r.students } }),
    inUse: `SELECT 1 FROM students WHERE academic_year_id = $1 UNION ALL SELECT 1 FROM student_registry WHERE academic_year_id = $1
            UNION ALL SELECT 1 FROM academic_classes WHERE academic_year_id = $1 AND deleted_at IS NULL LIMIT 1`,
    unique: { academic_years_label_key: ['label', 'This academic session exists'] },
    checks: { academic_years_dates_check: ['endDate', 'The end must be after the start, within about a year'] },
  },
  batches: {
    label: 'Batch', table: 'batches', key: 'id', soft: true, order: 'x.start_year DESC, x.end_year', search: ['x.label'],
    select: `SELECT x.*, ${students('batch_id')} AS students,
                    (SELECT count(*)::int FROM academic_classes c WHERE c.batch_id = x.id AND c.deleted_at IS NULL) AS classes FROM batches x`,
    columns: { startYear: 'start_year', endYear: 'end_year', isActive: 'is_active' },
    dto: (r) => ({ label: r.label, counts: { students: r.students, classes: r.classes } }),
    inUse: `SELECT 1 FROM students WHERE batch_id = $1 UNION ALL SELECT 1 FROM student_registry WHERE batch_id = $1
            UNION ALL SELECT 1 FROM academic_classes WHERE batch_id = $1 AND deleted_at IS NULL LIMIT 1`,
    unique: { batches_years_key: ['startYear', 'This batch exists'] },
    checks: { batches_years_check: ['endYear', 'The end year must be 1–6 years after the start'] },
  },
  sections: {
    label: 'Section', table: 'sections', key: 'code', soft: false, order: 'x.code', search: ['x.code'],
    select: `SELECT x.*, (SELECT count(*)::int FROM academic_student_records r WHERE r.section = x.code AND r.academic_status = 'active') AS students FROM sections x`,
    columns: { code: 'code', isActive: 'is_active' },
    dto: (r) => ({ counts: { students: r.students } }),
    inUse: `SELECT 1 FROM students WHERE section = $1 UNION ALL SELECT 1 FROM student_registry WHERE section = $1
            UNION ALL SELECT 1 FROM mentor_assignments WHERE section = $1 UNION ALL SELECT 1 FROM academic_classes WHERE section = $1 LIMIT 1`,
    unique: { sections_pkey: ['code', 'This section exists'] },
  },
  classes: {
    label: 'Class', table: 'academic_classes', key: 'id', soft: true, order: 'd.name, x.student_year, x.section NULLS FIRST, x.name', search: ['x.name', 'd.name', 'd.code'],
    select: `SELECT x.*, d.name AS department_name, d.school_id, p.name AS programme_name, b.label AS batch_label, y.label AS session_label,
                    m.mentor_id, m.mentor_name, ${students('class_id')} AS students
               FROM academic_classes x JOIN academic_departments d ON d.id = x.department_id
               LEFT JOIN programmes p ON p.id = x.programme_id LEFT JOIN batches b ON b.id = x.batch_id
               LEFT JOIN academic_years y ON y.id = x.academic_year_id
               LEFT JOIN LATERAL (SELECT ma.mentor_id, u.full_name AS mentor_name FROM mentor_assignments ma JOIN users u ON u.id = ma.mentor_id
                                   WHERE ma.ended_at IS NULL AND ma.department_id = x.department_id AND ma.academic_year = x.student_year
                                     AND (ma.section = x.section OR ma.section IS NULL)
                                   ORDER BY ma.section NULLS LAST LIMIT 1) m ON TRUE`,
    columns: { name: 'name', departmentId: 'department_id', programmeId: 'programme_id', batchId: 'batch_id', academicYearId: 'academic_year_id', studentYear: 'student_year', section: 'section', isActive: 'is_active' },
    dto: (r) => ({
      departmentName: r.department_name, schoolId: r.school_id, programmeName: r.programme_name, batchLabel: r.batch_label, sessionLabel: r.session_label,
      mentor: r.mentor_id ? { id: r.mentor_id, name: r.mentor_name } : null, counts: { students: r.students },
    }),
    inUse: 'SELECT 1 FROM students WHERE class_id = $1 UNION ALL SELECT 1 FROM student_registry WHERE class_id = $1 LIMIT 1',
    unique: { academic_classes_key: ['name', 'This class (department, programme, batch, session, year and section) exists'] },
    foreign: { academic_classes_programme_fk: ['programmeId', 'The department doesn’t offer this programme'] },
    filters: {
      schoolId: 'd.school_id = $n', departmentId: 'x.department_id = $n', programmeId: 'x.programme_id = $n', batchId: 'x.batch_id = $n',
      academicYearId: 'x.academic_year_id = $n', studentYear: 'x.student_year = $n',
    },
  },
};

/** Audit action names allow letters, dots and underscores only. */
const slug = (name) => name.replace(/-/g, '_');

const entityOf = (name, { write = false } = {}) => {
  const entity = ENTITIES[name];
  if (!entity) throw ApiError.notFound('Unknown academic list.', 'NOT_FOUND');
  if (write && entity.readOnly) throw ApiError.notFound('Save this list through its own page.', 'NOT_FOUND');
  return entity;
};

function toDto(entity, row) {
  const out = { id: row[entity.key] };
  for (const [field, column] of Object.entries(entity.columns)) {
    const value = row[column];
    out[field] = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  }
  return { ...out, ...entity.dto(row), createdAt: row.created_at ?? null, updatedAt: row.updated_at ?? null };
}

/** One page of a master list: search (`q`), status (`active`), the entity's filters; newest data, with record counts. */
export async function listEntries(name, query = {}) {
  const entity = entityOf(name);
  const params = [];
  const where = entity.soft ? ['x.deleted_at IS NULL'] : ['TRUE'];
  for (const [field, sql] of Object.entries(entity.filters ?? {})) {
    if (query[field] !== undefined && query[field] !== '') where.push(sql.replace('$n', `$${params.push(query[field])}`));
  }
  if (query.active !== undefined) where.push(`x.is_active = $${params.push(query.active === 'true' || query.active === true)}`);
  if (query.q) {
    const n = params.push(likePattern(query.q));
    where.push(`(${entity.search.map((column) => `${column}::text ILIKE $${n}`).join(' OR ')})`);
  }
  const base = `${entity.select} WHERE ${where.join(' AND ')}`;
  const page = pagination(query, 25);
  const [{ rows }, { rows: [{ total }] }] = await Promise.all([
    pool.query(`${base} ORDER BY ${entity.order} LIMIT ${page.pageSize} OFFSET ${page.offset}`, params),
    pool.query(`SELECT count(*)::int AS total FROM (${base}) t`, params),
  ]);
  return { items: rows.map((row) => toDto(entity, row)), meta: pageMeta(page, total) };
}

function mapDbError(entity, err) {
  const hit = (map) => map?.[err.constraint];
  if (err.code === '23505' && hit(entity.unique)) {
    const [field, message] = hit(entity.unique);
    throw ApiError.validation(message, { [field]: message });
  }
  if (err.code === '23514' && hit(entity.checks)) {
    const [field, message] = hit(entity.checks);
    throw ApiError.validation(message, { [field]: message });
  }
  if (err.code === '23503') {
    const [field, message] = hit(entity.foreign) ?? [null, 'A linked record does not exist.'];
    throw ApiError.validation(message, field ? { [field]: message } : {});
  }
  throw err;
}

const exists = async (db, sql, value) => (await db.query(sql, [value])).rowCount > 0;

/** Parents must exist; a programme's school, a class's department (in a school) and session. */
async function checkParents(db, input) {
  if (input.schoolId && !(await exists(db, 'SELECT 1 FROM schools WHERE id = $1 AND deleted_at IS NULL', input.schoolId))) {
    throw ApiError.validation(undefined, { schoolId: 'Choose a school' });
  }
  if (input.departmentId) {
    const { rows } = await db.query('SELECT school_id FROM academic_departments WHERE id = $1 AND deleted_at IS NULL', [input.departmentId]);
    if (!rows[0]) throw ApiError.validation(undefined, { departmentId: 'Choose a department' });
    if (!rows[0].school_id) throw ApiError.validation(undefined, { departmentId: 'Assign this department to a school first' });
  }
  if (input.batchId && !(await exists(db, 'SELECT 1 FROM batches WHERE id = $1 AND deleted_at IS NULL', input.batchId))) {
    throw ApiError.validation(undefined, { batchId: 'Choose a batch' });
  }
  if (input.academicYearId && !(await exists(db, 'SELECT 1 FROM academic_years WHERE id = $1 AND deleted_at IS NULL', input.academicYearId))) {
    throw ApiError.validation(undefined, { academicYearId: 'Choose an academic session' });
  }
  if (input.section) {
    // A class is its section (A1, A2 …): saving the class adds its code to the section list, unless that code was archived.
    const { rows } = await db.query('SELECT is_active FROM sections WHERE code = $1', [input.section]);
    if (rows[0] && !rows[0].is_active) throw ApiError.validation(undefined, { section: `Section ${input.section} is archived. Restore it first.` });
    if (!rows[0]) await db.query('INSERT INTO sections (code) VALUES ($1)', [input.section]);
  }
}

/** A class is named after its section unless it has its own name (names need two characters: "A" → "Section A"). */
export const classNameFor = (section) => (section.length >= 2 ? section : `Section ${section}`);

/**
 * The departments offering a programme. They must be in the programme's school; an offering that students or classes use
 * can't be withdrawn (they'd be left with a programme their department doesn't offer).
 */
async function saveOfferings(db, programmeId, schoolId, departmentIds) {
  const wanted = [...new Set(departmentIds)];
  if (wanted.length) {
    const { rows } = await db.query('SELECT id, school_id FROM academic_departments WHERE id = ANY($1::int[]) AND deleted_at IS NULL', [wanted]);
    if (rows.length !== wanted.length) throw ApiError.validation(undefined, { departmentIds: 'One of the departments no longer exists' });
    if (rows.some((d) => d.school_id !== schoolId)) throw ApiError.validation(undefined, { departmentIds: 'Choose departments of the programme’s school' });
  }
  const { rows: dropped } = await db.query(
    `SELECT d.name FROM department_programmes dp JOIN academic_departments d ON d.id = dp.department_id
      WHERE dp.programme_id = $1 AND dp.department_id <> ALL($2::int[])
        AND (EXISTS (SELECT 1 FROM students s WHERE s.programme_id = $1 AND s.department_id = dp.department_id)
          OR EXISTS (SELECT 1 FROM student_registry r WHERE r.programme_id = $1 AND r.department_id = dp.department_id)
          OR EXISTS (SELECT 1 FROM academic_classes c WHERE c.programme_id = $1 AND c.department_id = dp.department_id AND c.deleted_at IS NULL))`,
    [programmeId, wanted],
  );
  if (dropped.length) {
    throw ApiError.conflict(`${dropped.map((d) => d.name).join(', ')} still ${dropped.length > 1 ? 'have' : 'has'} students or classes on this programme, so it keeps offering it.`, 'ACADEMIC_IN_USE');
  }
  await db.query('DELETE FROM department_programmes WHERE programme_id = $1 AND department_id <> ALL($2::int[])', [programmeId, wanted]);
  await db.query('INSERT INTO department_programmes (department_id, programme_id) SELECT unnest($2::int[]), $1 ON CONFLICT DO NOTHING', [programmeId, wanted]);
}

export async function saveEntry(actor, name, id, input) {
  const entity = entityOf(name, { write: true });
  return withTransaction(async (db) => {
    let before = null;
    if (id !== null) {
      before = (await db.query(`${entity.select} WHERE x.${entity.key} = $1 ${entity.soft ? 'AND x.deleted_at IS NULL' : ''} FOR UPDATE OF x`, [id])).rows[0];
      if (!before) throw ApiError.notFound(`${entity.label} not found.`, 'NOT_FOUND');
    }
    await checkParents(db, input);
    if (name === 'classes' && !input.name && input.section) input.name = classNameFor(input.section);
    const { table } = entity;
    // Students follow their class's department, so a class in use keeps its department; a programme in use keeps its school.
    const moving = (field, column) => before && input[field] !== undefined && input[field] !== before[column];
    if ((moving('departmentId', 'department_id') || moving('schoolId', 'school_id')) && (await db.query(entity.inUse, [id])).rowCount) {
      throw ApiError.conflict(`This ${entity.label.toLowerCase()} is in use, so it can't move. Create a new one instead.`, 'ACADEMIC_IN_USE');
    }
    // Only one current academic session.
    if (name === 'academic-years' && input.isCurrent) await db.query('UPDATE academic_years SET is_current = FALSE WHERE is_current AND id IS DISTINCT FROM $1', [id]);
    const sets = Object.entries(entity.columns).filter(([field]) => input[field] !== undefined).map(([field, column]) => [column, input[field]]);
    let key;
    try {
      if (before) {
        if (sets.length) await db.query(`UPDATE ${table} SET ${sets.map(([c], i) => `${c} = $${i + 2}`).join(', ')} WHERE ${entity.key} = $1`, [id, ...sets.map(([, v]) => v)]);
        key = id;
      } else {
        const { rows } = await db.query(`INSERT INTO ${table} (${sets.map(([c]) => c).join(', ')}) VALUES (${sets.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING ${entity.key}`, sets.map(([, v]) => v));
        key = rows[0][entity.key];
      }
      if (name === 'programmes' && input.departmentIds !== undefined) await saveOfferings(db, key, input.schoolId ?? before.school_id, input.departmentIds);
    } catch (err) {
      mapDbError(entity, err);
    }
    const saved = (await db.query(`${entity.select} WHERE x.${entity.key} = $1`, [key])).rows[0];
    await recordAdminAction(db, actor, {
      action: `academic.${slug(name)}.${before ? 'updated' : 'created'}`, entityType: `academic_${slug(name)}`, entityId: typeof key === 'number' ? key : null,
      entityLabel: saved.name ?? saved.label ?? saved.code, previous: before && toDto(entity, before), next: toDto(entity, saved),
    });
    return toDto(entity, saved);
  });
}

/** Remove an unused entry; one that students or classes reference must be deactivated (archived) instead. */
export async function removeEntry(actor, name, id) {
  const entity = entityOf(name, { write: true });
  const { table } = entity;
  await withTransaction(async (db) => {
    const { rows } = await db.query(`SELECT * FROM ${table} WHERE ${entity.key} = $1 ${entity.soft ? 'AND deleted_at IS NULL' : ''} FOR UPDATE`, [id]);
    if (!rows[0]) throw ApiError.notFound(`${entity.label} not found.`, 'NOT_FOUND');
    if ((await db.query(entity.inUse, [id])).rowCount) {
      throw ApiError.conflict(`This ${entity.label.toLowerCase()} is in use. Deactivate it instead, so existing records keep it.`, 'ACADEMIC_IN_USE');
    }
    if (name === 'programmes') await db.query('DELETE FROM department_programmes WHERE programme_id = $1', [id]);
    if (entity.soft) await db.query(`UPDATE ${table} SET deleted_at = now(), is_active = FALSE${name === 'academic-years' ? ', is_current = FALSE' : ''} WHERE ${entity.key} = $1`, [id]);
    else await db.query(`DELETE FROM ${table} WHERE ${entity.key} = $1`, [id]);
    await recordAdminAction(db, actor, {
      action: `academic.${slug(name)}.removed`, entityType: `academic_${slug(name)}`, entityId: typeof id === 'number' ? id : null, entityLabel: rows[0].name ?? rows[0].label ?? rows[0].code,
    });
  });
}

/**
 * Everything a form or filter needs, active entries only (pass `all` for inactive too), for the cascade
 * School → Degree programme → Department → Batch → Year → Class (→ mentor).
 */
export async function academicOptions({ all = false } = {}) {
  const active = all ? 'TRUE' : 'x.is_active';
  const q = (sql) => pool.query(sql).then((r) => r.rows);
  const [schools, departments, programmes, years, batches, sections, classes, studentYears] = await Promise.all([
    q(`SELECT x.id, x.name, x.code FROM schools x WHERE x.deleted_at IS NULL AND ${active} ORDER BY x.name`),
    q(`SELECT x.id, x.name, x.code, x.school_id FROM academic_departments x WHERE x.deleted_at IS NULL AND ${active} ORDER BY x.name`),
    q(`SELECT x.id, x.name, x.code, x.school_id, x.level, x.duration_years,
              COALESCE((SELECT array_agg(dp.department_id ORDER BY dp.department_id) FROM department_programmes dp WHERE dp.programme_id = x.id), '{}') AS department_ids
         FROM programmes x WHERE x.deleted_at IS NULL AND ${active} ORDER BY x.name`),
    q(`SELECT x.id, x.label, x.is_current FROM academic_years x WHERE x.deleted_at IS NULL AND ${active} ORDER BY x.start_date DESC`),
    q(`SELECT x.id, x.label, x.start_year, x.end_year FROM batches x WHERE x.deleted_at IS NULL AND ${active} ORDER BY x.start_year DESC`),
    q(`SELECT x.code FROM sections x WHERE ${active} ORDER BY x.code`),
    q(`${ENTITIES.classes.select} WHERE x.deleted_at IS NULL AND ${active} ORDER BY x.name`),
    q('SELECT year, label FROM student_years ORDER BY year'),
  ]);
  return {
    schools,
    departments: departments.map((d) => ({ id: d.id, name: d.name, code: d.code, schoolId: d.school_id })),
    programmes: programmes.map((p) => ({ id: p.id, name: p.name, code: p.code, schoolId: p.school_id, level: p.level, durationYears: p.duration_years, departmentIds: p.department_ids })),
    academicYears: years.map((y) => ({ id: y.id, label: y.label, isCurrent: y.is_current })),
    batches: batches.map((b) => ({ id: b.id, label: b.label, startYear: b.start_year, endYear: b.end_year })),
    sections: sections.map((s) => s.code),
    classes: classes.map((c) => ({
      id: c.id, name: c.name, departmentId: c.department_id, programmeId: c.programme_id, batchId: c.batch_id, academicYearId: c.academic_year_id,
      studentYear: c.student_year, section: c.section, mentor: c.mentor_id ? { id: c.mentor_id, name: c.mentor_name } : null,
    })),
    studentYears,
  };
}

/** Academic Management dashboard counts. */
export async function academicSummary() {
  const { rows: [row] } = await pool.query(`
    SELECT (SELECT count(*)::int FROM schools WHERE deleted_at IS NULL AND is_active) AS schools,
           (SELECT count(*)::int FROM programmes WHERE deleted_at IS NULL AND is_active) AS programmes,
           (SELECT count(*)::int FROM academic_departments WHERE deleted_at IS NULL AND is_active) AS departments,
           (SELECT count(*)::int FROM academic_departments WHERE deleted_at IS NULL AND school_id IS NULL) AS departments_without_school,
           (SELECT count(*)::int FROM batches WHERE deleted_at IS NULL AND is_active) AS active_batches,
           (SELECT count(*)::int FROM academic_classes WHERE deleted_at IS NULL AND is_active) AS classes,
           (SELECT count(DISTINCT mentor_id)::int FROM mentor_assignments WHERE ended_at IS NULL) AS assigned_mentors,
           (SELECT count(*)::int FROM academic_student_records WHERE academic_status = 'active') AS students,
           (SELECT count(*)::int FROM academic_student_records WHERE academic_status = 'active' AND class_id IS NULL) AS students_without_class,
           (SELECT count(*)::int FROM student_outpass_authorities WHERE mentor_id IS NULL) AS students_without_mentor,
           (SELECT count(*)::int FROM academic_classes c WHERE c.deleted_at IS NULL AND c.is_active AND NOT EXISTS (
              SELECT 1 FROM mentor_assignments ma WHERE ma.ended_at IS NULL AND ma.department_id = c.department_id AND ma.academic_year = c.student_year
                 AND (ma.section = c.section OR ma.section IS NULL))) AS classes_without_mentor,
           (SELECT label FROM academic_years WHERE is_current AND deleted_at IS NULL) AS current_session`);
  return {
    schools: row.schools, programmes: row.programmes, departments: row.departments, departmentsWithoutSchool: row.departments_without_school,
    activeBatches: row.active_batches, classes: row.classes, assignedMentors: row.assigned_mentors, students: row.students,
    studentsWithoutClass: row.students_without_class, studentsWithoutMentor: row.students_without_mentor, classesWithoutMentor: row.classes_without_mentor,
    currentSession: row.current_session,
  };
}
