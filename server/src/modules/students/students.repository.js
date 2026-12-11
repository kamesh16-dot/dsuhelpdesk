import { pool } from '../../config/db.js';

// ─── College roster (identity verification source) ──────────────────────────

export async function findRegistryEntry(registerNumber, db = pool) {
  const { rows } = await db.query(
    `SELECT id, register_number, full_name, department, academic_year, email, mobile, is_active, allocated_room_id
       FROM student_registry WHERE register_number = $1`,
    [registerNumber],
  );
  return rows[0] ?? null;
}

/** Departments offered on the registration form. */
export async function listRegistryDepartments(db = pool) {
  const { rows } = await db.query(
    'SELECT DISTINCT department FROM student_registry WHERE is_active ORDER BY department',
  );
  return rows.map((row) => row.department);
}

/** The school of each roster department, so the registration form can narrow departments by school. */
export async function listRegistryDepartmentSchools(db = pool) {
  const { rows } = await db.query(
    `SELECT DISTINCT r.department AS name, s.id AS school_id, s.name AS school
       FROM student_registry r
       LEFT JOIN academic_departments d ON d.id = r.department_id
       LEFT JOIN schools s ON s.id = d.school_id AND s.deleted_at IS NULL
      WHERE r.is_active ORDER BY s.name NULLS LAST, r.department`,
  );
  return rows.map((row) => ({ name: row.name, schoolId: row.school_id, school: row.school }));
}

// ─── Students ───────────────────────────────────────────────────────────────

export async function registerNumberTaken(registerNumber, db = pool) {
  const { rowCount } = await db.query('SELECT 1 FROM students WHERE register_number = $1', [registerNumber]);
  return rowCount > 0;
}

export async function createStudent(
  { userId, registerNumber, department, academicYear, registryId, verificationMethod },
  db,
) {
  await db.query(
    `INSERT INTO students (user_id, register_number, department, academic_year, registry_id, verification_method, verified_at)
     VALUES ($1, $2, $3, $4, $5, $6, now())`,
    [userId, registerNumber, department, academicYear, registryId, verificationMethod],
  );
  // Carry over the optional details an administrator entered or imported for this student.
  await db.query(
    `UPDATE students s
        SET course = sr.course, batch = sr.batch, section = sr.section, admission_date = sr.admission_date, bed_number = sr.bed_number,
            alternate_mobile = sr.alternate_mobile, expected_graduation_date = sr.expected_graduation_date,
            admission_year = COALESCE(extract(year from sr.admission_date)::smallint, s.admission_year),
            -- Academic links (by ID) chosen by the hostel office: class, programme, batch, session, roll number.
            roll_number = COALESCE(sr.roll_number, s.roll_number), department_id = COALESCE(sr.department_id, s.department_id),
            programme_id = sr.programme_id, batch_id = sr.batch_id, class_id = sr.class_id, academic_year_id = sr.academic_year_id
       FROM student_registry sr
      WHERE s.user_id = $1 AND sr.id = $2`,
    [userId, registryId],
  );
}

/** Label of the room the hostel office allocated to a roster entry, if any. */
export async function allocatedRoomLabel(roomId, db = pool) {
  const { rows } = await db.query(
    `SELECT h.code, b.name AS block, r.room_number FROM rooms r JOIN blocks b ON b.id = r.block_id JOIN hostels h ON h.id = b.hostel_id WHERE r.id = $1`,
    [roomId],
  );
  return rows[0] ? `${rows[0].code} · ${rows[0].block} · Room ${rows[0].room_number}` : 'another room';
}
