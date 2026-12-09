import { pool } from '../../config/db.js';
import { ROLES } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';

/**
 * The academic hierarchy as one viewer may see it: University → School → Dean → AD → HOD → Mentor → Student.
 * Scope is applied in SQL: a dean, AD or HOD gets the departments they are the resolved authority of,
 * a mentor only their own students' departments and counts, an administrator everything.
 */
const COLUMN = { [ROLES.DEAN]: 'dean_id', [ROLES.AD]: 'ad_id', [ROLES.HOD]: 'hod_id' };

export async function hierarchyFor(viewer) {
  const params = [];
  const add = (v) => `$${params.push(v)}`;
  let departmentScope;
  let studentScope;
  if (viewer.role === ROLES.ADMIN) {
    departmentScope = 'TRUE';
    studentScope = 'TRUE';
  } else if (COLUMN[viewer.role]) {
    const me = add(viewer.id);
    departmentScope = `da.${COLUMN[viewer.role]} = ${me}`;
    studentScope = `v.${COLUMN[viewer.role]} = ${me}`;
  } else if (viewer.role === ROLES.MENTOR) {
    studentScope = `v.mentor_id = ${add(viewer.id)}`;
    departmentScope = `da.department_id IN (SELECT v.department_id FROM student_outpass_authorities v WHERE ${studentScope})`;
  } else throw ApiError.forbidden();

  const { rows: departments } = await pool.query(
    `SELECT da.*, hu.full_name AS hod_name, au.full_name AS ad_name, du.full_name AS dean_name
       FROM department_authorities da
       LEFT JOIN users hu ON hu.id = da.hod_id LEFT JOIN users au ON au.id = da.ad_id LEFT JOIN users du ON du.id = da.dean_id
      WHERE ${departmentScope}
      ORDER BY da.school_name NULLS LAST, da.department_name`,
    params,
  );
  const ids = add(departments.map((d) => d.department_id));
  // Mentors with students in scope, plus mentors based in these departments who have none yet (not shown to a mentor).
  const { rows: mentors } = await pool.query(
    `SELECT x.department_id, x.mentor_id, u.full_name, sum(x.students)::int AS students
       FROM (SELECT v.department_id, v.mentor_id, count(*) AS students FROM student_outpass_authorities v
              WHERE v.user_active AND v.mentor_id IS NOT NULL AND v.department_id = ANY(${ids}::int[]) AND ${studentScope}
              GROUP BY 1, 2
             UNION ALL
             SELECT ms.academic_department_id, ms.user_id, 0 FROM management_staff ms
              WHERE ms.role = 'mentor' AND ms.academic_department_id = ANY(${ids}::int[]) AND ${viewer.role === ROLES.MENTOR ? 'FALSE' : 'TRUE'}) x
       JOIN users u ON u.id = x.mentor_id AND u.deleted_at IS NULL
      GROUP BY 1, 2, 3 ORDER BY u.full_name`,
    params,
  );
  const { rows: counts } = await pool.query(
    `SELECT v.department_id, count(*)::int AS students, count(*) FILTER (WHERE v.mentor_id IS NULL)::int AS without_mentor
       FROM student_outpass_authorities v WHERE v.user_active AND v.department_id = ANY(${ids}::int[]) AND ${studentScope} GROUP BY 1`,
    params,
  );
  const person = (id, name) => (id ? { id, name } : null);
  const schools = new Map();
  for (const d of departments) {
    const key = d.school_id ?? 0;
    if (!schools.has(key)) {
      schools.set(key, { id: d.school_id, name: d.school_name ?? 'Not assigned to a school', code: d.school_code, dean: person(d.dean_id, d.dean_name), departments: [] });
    }
    const count = counts.find((c) => c.department_id === d.department_id);
    schools.get(key).departments.push({
      id: d.department_id, name: d.department_name, code: d.department_code, isActive: d.is_active,
      hod: person(d.hod_id, d.hod_name), ad: person(d.ad_id, d.ad_name), dean: person(d.dean_id, d.dean_name),
      students: count?.students ?? 0, withoutMentor: count?.without_mentor ?? 0,
      mentors: mentors.filter((m) => m.department_id === d.department_id).map((m) => ({ id: m.mentor_id, name: m.full_name, students: m.students })),
    });
  }
  return { role: viewer.role, schools: [...schools.values()] };
}
