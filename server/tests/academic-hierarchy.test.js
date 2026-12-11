import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import * as XLSX from 'xlsx';
import { createApp } from '../src/app.js';
import { closePool, pool } from '../src/config/db.js';
import { testOutbox } from '../src/integrations/email/index.js';
import { processPendingImports } from '../src/modules/student-import/import.service.js';
import { bearer, hostelQrToken, loginAs } from './helpers/fixtures.js';
import { resetTestDatabase } from './helpers/testDb.js';

/** Academic master data, University → School → Dean → AD → HOD → Mentor → Student, scoping and import checks (migration 011). */
const app = createApp();
const tokens = {};
const ids = {};
const call = (method) => (who, url, body) => {
  const req = request(app)[method](url).set(bearer(tokens[who]));
  return body === undefined ? req : req.send(body);
};
const get = call('get');
const post = call('post');
const patch = call('patch');
const del = call('delete');
const one = async (sql, params = []) => (await pool.query(sql, params)).rows[0];
const deptId = async (name) => (await one('SELECT id FROM academic_departments WHERE name = $1', [name])).id;
const staffId = async (code) => (await one('SELECT user_id FROM management_staff WHERE employee_code = $1', [code])).user_id;
const fieldError = (res, field) => {
  assert.equal(res.status, 422, JSON.stringify(res.body));
  assert.ok(res.body.error.details?.fields?.[field], `expected an error on ${field}: ${JSON.stringify(res.body.error)}`);
};
const names = (tree) => tree.schools.flatMap((s) => s.departments.map((d) => d.name)).sort();

before(async () => {
  await resetTestDatabase();
  tokens.admin = await loginAs(app, 'admin1@example.com', 'Admin@12345');
  await post('admin', '/api/auth/change-password', { currentPassword: 'Admin@12345', newPassword: 'Warden@2026' });
  tokens.admin = await loginAs(app, 'admin1@example.com', 'Warden@2026');
  for (const [who, login] of Object.entries({ student: '22CSE1001', mentor: 'MEN-CSE', mentorIt: 'MEN-IT', hod: 'HOD-CSE', hodIt: 'HOD-IT', ad: 'AD-SET', dean: 'DEAN-SET', warden: 'WRD-NGH' })) {
    tokens[who] = await loginAs(app, login);
  }
  ids.cse = await deptId('Computer Science and Engineering');
  ids.it = await deptId('Information Technology');
  ids.school = (await one("SELECT id FROM schools WHERE code = 'SET'")).id;
});
after(closePool);

describe('academic master data', () => {
  it('manages programmes, academic years, batches, sections and classes with their relationships', async () => {
    // A degree programme belongs to a school; departments of that school offer it.
    const btech = await post('admin', '/api/admin/academic/programmes', { schoolId: ids.school, departmentIds: [ids.cse], name: 'B.Tech', code: 'BTECH', level: 'UG', durationYears: 4 });
    assert.equal(btech.status, 201, JSON.stringify(btech.body));
    ids.btech = btech.body.data.id;
    fieldError(await post('admin', '/api/admin/academic/programmes', { schoolId: ids.school, name: 'b.tech' }), 'name');
    ids.itProg = (await post('admin', '/api/admin/academic/programmes', { schoolId: ids.school, departmentIds: [ids.it], name: 'M.Tech', level: 'PG', durationYears: 2 })).body.data.id;
    // B.Tech is offered by IT as well: one programme, two departments.
    const both = await patch('admin', `/api/admin/academic/programmes/${ids.btech}`, { schoolId: ids.school, departmentIds: [ids.cse, ids.it], name: 'B.Tech', code: 'BTECH', level: 'UG', durationYears: 4 });
    assert.deepEqual(both.body.data.departments.map((d) => d.id).sort(), [ids.cse, ids.it].sort());
    const page = await get('admin', '/api/admin/academic/programmes?q=b.t&pageSize=1');
    assert.equal(page.status, 200, JSON.stringify(page.body));
    assert.deepEqual([page.body.data.length, page.body.meta.total, page.body.data[0].name], [1, 1, 'B.Tech']);
    assert.ok(page.body.data[0].createdAt && page.body.data[0].counts.students === 0);
    const departments = (await get('admin', `/api/admin/academic/departments?schoolId=${ids.school}&q=computer`)).body.data;
    assert.equal(departments[0].counts.programmes, 1);
    assert.equal((await post('admin', '/api/admin/academic/schools', { name: 'X' })).status, 422, 'schools are saved through their own endpoint');

    const y1 = await post('admin', '/api/admin/academic/academic-years', { label: '2026-27', startDate: '2026-06-01', endDate: '2027-05-31', isCurrent: true });
    const y2 = await post('admin', '/api/admin/academic/academic-years', { label: '2027-28', startDate: '2027-06-01', endDate: '2028-05-31', isCurrent: true });
    assert.equal(y1.status, 201, JSON.stringify(y1.body));
    assert.equal(y2.status, 201, JSON.stringify(y2.body));
    ids.year = y1.body.data.id;
    assert.deepEqual((await pool.query('SELECT label FROM academic_years WHERE is_current')).rows, [{ label: '2027-28' }], 'only one current academic year');
    fieldError(await post('admin', '/api/admin/academic/academic-years', { label: '2028-29', startDate: '2029-06-01', endDate: '2030-05-31' }), 'label');

    ids.batch = (await post('admin', '/api/admin/academic/batches', { startYear: 2023, endYear: 2027 })).body.data.id;
    fieldError(await post('admin', '/api/admin/academic/batches', { startYear: 2023, endYear: 2035 }), 'endYear');
    fieldError(await post('admin', '/api/admin/academic/batches', { startYear: 2023, endYear: 2027 }), 'startYear');

    assert.equal((await post('admin', '/api/admin/academic/sections', { code: 'g' })).status, 201);
    fieldError(await post('admin', '/api/admin/academic/sections', { code: 'G' }), 'code');

    const cls = await post('admin', '/api/admin/academic/classes', { name: 'CSE III-A', departmentId: ids.cse, programmeId: ids.btech, batchId: ids.batch, studentYear: 3, section: 'A' });
    assert.equal(cls.status, 201, JSON.stringify(cls.body));
    ids.class = cls.body.data.id;
    fieldError(await post('admin', '/api/admin/academic/classes', { name: 'Mixed', departmentId: ids.cse, programmeId: ids.itProg, studentYear: 3, section: 'A' }), 'programmeId');

    const options = (await get('hod', '/api/hod/academic-options')).body.data;
    assert.ok(options.programmes.some((p) => p.id === ids.btech && p.schoolId === ids.school && p.departmentIds.includes(ids.cse)));
    assert.ok(options.departments.every((d) => 'schoolId' in d));
    assert.equal((await post('hod', '/api/admin/academic/sections', { code: 'Z' })).status, 403);
  });

  it('keeps entries that are in use: deactivate instead of remove, and no withdrawn offering', async () => {
    await pool.query("UPDATE student_registry SET programme_id = $1 WHERE register_number = '23CSE1004'", [ids.btech]);
    assert.equal((await del('admin', `/api/admin/academic/programmes/${ids.btech}`)).status, 409);
    const withdrawn = await patch('admin', `/api/admin/academic/programmes/${ids.btech}`, { schoolId: ids.school, departmentIds: [ids.it], name: 'B.Tech', level: 'UG', durationYears: 4 });
    assert.equal(withdrawn.status, 409, 'CSE has a student on B.Tech');
    assert.match(withdrawn.body.error.message, /Computer Science/);
    assert.equal((await patch('admin', `/api/admin/academic/programmes/${ids.btech}`, { isActive: false })).status, 200);
    assert.equal((await patch('admin', `/api/admin/academic/programmes/${ids.btech}`, { isActive: true })).status, 200);
    assert.equal((await del('admin', '/api/admin/academic/sections/G')).status, 200);
  });

  it('every department belongs to a school', async () => {
    fieldError(await post('admin', '/api/admin/academic-departments', { name: 'Robotics' }), 'schoolId');
    const created = await post('admin', '/api/admin/academic-departments', { name: 'Robotics', schoolId: ids.school });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.schoolId, ids.school);
    const school = await one('SELECT array_agg(id) AS ids FROM academic_departments WHERE school_id = $1', [ids.school]);
    const dropped = await patch('admin', `/api/admin/schools/${ids.school}`, { departmentIds: school.ids.filter((id) => id !== created.body.data.id) });
    assert.equal(dropped.status, 422);
    assert.match(dropped.body.error.message, /Robotics/);
  });
});

describe('student academic links', () => {
  it('keeps department, class, programme and batch consistent, and roll numbers unique', async () => {
    const roster = (await one("SELECT id FROM student_registry WHERE register_number = '23CSE1004'")).id;
    fieldError(await patch('admin', `/api/admin/students/roster/${roster}`, { programmeId: ids.itProg }), 'programmeId');
    const ok = await patch('admin', `/api/admin/students/roster/${roster}`, { classId: ids.class, rollNumber: 'cse-23-04', academicYearId: ids.year });
    assert.equal(ok.status, 200, JSON.stringify(ok.body));
    assert.deepEqual(await one("SELECT department, department_id, academic_year, section, programme_id, batch, course, roll_number FROM student_registry WHERE id = $1", [roster]), {
      department: 'Computer Science and Engineering', department_id: ids.cse, academic_year: 3, section: 'A', programme_id: ids.btech, batch: '2023-2027', course: 'B.Tech', roll_number: 'CSE-23-04',
    });
    // A department change has to clear the class first.
    fieldError(await patch('admin', `/api/admin/students/roster/${roster}`, { departmentId: ids.it }), 'classId');
    const other = (await one("SELECT id FROM student_registry WHERE register_number = '24CIV1006'")).id;
    fieldError(await patch('admin', `/api/admin/students/roster/${other}`, { rollNumber: 'CSE-23-04' }), 'rollNumber');
    fieldError(await patch('admin', `/api/admin/students/roster/${other}`, { section: 'Q' }), 'section');

    // Older code that writes only the department text keeps the ID in step.
    await pool.query("UPDATE student_registry SET department = 'Information Technology', department_id = NULL WHERE id = $1", [other]);
    assert.equal((await one('SELECT department_id FROM student_registry WHERE id = $1', [other])).department_id, ids.it);

    const list = await get('admin', `/api/admin/students?registration=all&classId=${ids.class}`);
    assert.equal(list.status, 200, JSON.stringify(list.body));
    assert.deepEqual(list.body.data.map((s) => s.registerNumber), ['23CSE1004']);
    assert.equal(list.body.data[0].school.name, 'School of Engineering and Technology');
    assert.equal(list.body.data[0].mentor.name, 'Dr. N. Kavitha', 'the CSE year-3 class mentor');
  });

  it('a roster student who registers by QR keeps the class, programme, batch, session and roll number', async () => {
    const added = await post('admin', '/api/admin/students', {
      fullName: 'Lokesh Varadhan', registerNumber: '23CSE1099', email: 'lokesh.varadhan@example.com', mobile: '9876512345', department: 'Computer Science and Engineering',
      academicYear: 3, classId: ids.class, rollNumber: 'CSE-23-99', academicYearId: ids.year,
    });
    assert.equal(added.status, 201, JSON.stringify(added.body));
    const started = await request(app).post('/api/registration/start').send({
      hostelQrToken: await hostelQrToken('ABH'), blockCode: 'A', roomNumber: 'G03', fullName: 'Lokesh Varadhan', registerNumber: '23CSE1099',
      department: 'Computer Science and Engineering', academicYear: 3, email: 'lokesh.varadhan@example.com', mobile: '9876512345',
    });
    assert.equal(started.status, 200, JSON.stringify(started.body));
    const code = testOutbox.at(-1).text.match(/\b(\d{6})\b/)[1];
    const done = await request(app).post('/api/registration/complete').send({ verificationId: started.body.data.verificationId, code, password: 'Hostel@2026' });
    assert.equal(done.status, 201, JSON.stringify(done.body));
    assert.deepEqual(await one("SELECT class_id, programme_id, batch_id, academic_year_id, roll_number, department_id FROM students WHERE register_number = '23CSE1099'"), {
      class_id: ids.class, programme_id: ids.btech, batch_id: ids.batch, academic_year_id: ids.year, roll_number: 'CSE-23-99', department_id: ids.cse,
    });
  });
});

describe('hierarchy and assignments', () => {
  it('lets an AD cover single departments; department beats school beats university', async () => {
    const created = await post('admin', '/api/admin/users', {
      role: 'ad', fullName: 'Dr. CSE Associate Dean', email: 'ad.cse@example.com', mobile: '9876503099', employeeCode: 'AD-CSE', designation: 'AD, CSE',
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    ids.adCse = created.body.data.user.id;
    const assigned = await post('admin', '/api/admin/ad-assignments', { facultyId: ids.adCse, departmentId: ids.cse });
    assert.equal(assigned.status, 201, JSON.stringify(assigned.body));
    const list = (await get('admin', '/api/admin/ad-assignments')).body.data;
    assert.ok(list.some((a) => a.kind === 'department' && a.target === 'Computer Science and Engineering'));
    assert.ok(list.some((a) => a.kind === 'school'), 'the school-wide AD stays');

    const auth = async (reg) => one('SELECT v.ad_id FROM student_outpass_authorities v WHERE v.register_number = $1', [reg]);
    assert.equal((await auth('22CSE1001')).ad_id, ids.adCse);
    const options = (await get('student', '/api/outpasses/options')).body.data;
    assert.equal(options.authorities.ad, 'Dr. CSE Associate Dean');

    const temp = await loginAs(app, 'AD-CSE', created.body.data.temporaryPassword);
    await request(app).post('/api/auth/change-password').set(bearer(temp)).send({ currentPassword: created.body.data.temporaryPassword, newPassword: 'Associate@2026' });
    tokens.adCse = await loginAs(app, 'AD-CSE', 'Associate@2026');
    assert.deepEqual(names((await get('adCse', '/api/ad/hierarchy')).body.data), ['Computer Science and Engineering']);
    assert.ok(!names((await get('ad', '/api/ad/hierarchy')).body.data).includes('Computer Science and Engineering'), 'the school AD no longer covers CSE');
  });

  it('shows each portal only its own branch', async () => {
    const dean = (await get('dean', '/api/dean/hierarchy')).body.data;
    assert.ok(names(dean).includes('Computer Science and Engineering') && names(dean).includes('Information Technology'));
    assert.equal(dean.schools[0].dean.name, 'Dr. V. Subramanian');
    const hod = (await get('hod', '/api/hod/hierarchy')).body.data;
    assert.deepEqual(names(hod), ['Computer Science and Engineering']);
    const cse = hod.schools[0].departments[0];
    assert.deepEqual([cse.hod.name, cse.ad.name, cse.dean.name], ['Dr. B. Ramesh', 'Dr. CSE Associate Dean', 'Dr. V. Subramanian']);
    assert.ok(cse.mentors.some((m) => m.name === 'Dr. N. Kavitha' && m.students >= 1));
    assert.deepEqual(names((await get('hodIt', '/api/hod/hierarchy')).body.data), ['Information Technology']);
    const mentor = (await get('mentorIt', '/api/mentor/hierarchy')).body.data;
    assert.ok(!names(mentor).includes('Computer Science and Engineering'), 'a mentor sees only their own students’ departments');
    assert.equal((await get('student', '/api/mentor/hierarchy')).status, 403);
    assert.equal((await get('warden', '/api/dean/hierarchy')).status, 403);
    const all = (await get('admin', '/api/admin/academic-hierarchy')).body.data;
    assert.ok(names(all).length >= names(dean).length);
    // Students outside the HOD's department stay invisible to the HOD.
    const students = (await get('hodIt', '/api/hod/outpasses/students')).body.data;
    assert.ok(students.every((s) => s.department === 'Information Technology'));
  });

  it('refuses assignments outside a mentor’s or HOD’s home department', async () => {
    const wrong = await post('admin', '/api/admin/mentor-assignments', { facultyId: await staffId('MEN-IT'), departmentId: ids.cse, academicYear: 2 });
    fieldError(wrong, 'facultyId');
    fieldError(await post('admin', '/api/admin/hod-assignments', { facultyId: await staffId('HOD-IT'), departmentId: ids.cse }), 'facultyId');
    const move = await patch('admin', `/api/admin/users/${await staffId('MEN-CSE')}`, { academicDepartmentId: ids.it });
    assert.equal(move.status, 409, 'the CSE class assignment would fall outside the new department');
    fieldError(await patch('admin', `/api/admin/users/${await staffId('AD-SET')}`, { academicDepartmentId: ids.cse }), 'academicDepartmentId');
    const user = (await get('admin', `/api/admin/users/${await staffId('MEN-CSE')}`)).body.data;
    assert.equal(user.academicDepartment.name, 'Computer Science and Engineering');
  });

  it('shows the school of every mentor, HOD, AD and dean', async () => {
    const school = (await one('SELECT name FROM schools WHERE id = $1', [ids.school])).name;
    for (const role of ['mentor', 'hod', 'ad', 'dean']) {
      const users = (await get('admin', `/api/admin/users?role=${role}&pageSize=100`)).body.data;
      assert.ok(users.length, `seeded ${role}s`);
      for (const u of users) {
        assert.ok(u.universityWide || u.schools.some((s) => s.name === school), `${role} ${u.fullName} has a school: ${JSON.stringify(u.schools)}`);
      }
    }
    const adCse = (await get('admin', `/api/admin/users/${ids.adCse}`)).body.data;
    assert.deepEqual(adCse.schools.map((s) => s.name), [school], 'a department-level AD gets the school of that department');
  });

  it('takes the school on the account form: assigns a dean, checks a mentor’s department', async () => {
    const law = await post('admin', '/api/admin/schools', { name: 'School of Law', code: 'SOL' });
    assert.equal(law.status, 201, JSON.stringify(law.body));
    const lawId = law.body.data.id;
    const dean = await post('admin', '/api/admin/users', { role: 'dean', fullName: 'Dr. Law Dean', email: 'dean.law@example.com', employeeCode: 'DEAN-LAW', schoolId: lawId });
    assert.equal(dean.status, 201, JSON.stringify(dean.body));
    assert.deepEqual(dean.body.data.user.schools.map((s) => s.id), [lawId]);
    const active = await one('SELECT count(*)::int AS n FROM dean_assignments WHERE dean_id = $1 AND school_id = $2 AND ended_at IS NULL', [dean.body.data.user.id, lawId]);
    assert.equal(active.n, 1);
    assert.equal((await one('SELECT count(*)::int AS n FROM dean_assignments WHERE school_id = $1 AND ended_at IS NULL', [ids.school])).n, 1, 'the engineering dean is untouched');

    fieldError(await post('admin', '/api/admin/users', { role: 'mentor', fullName: 'Wrong School', email: 'wrong.school@example.com', employeeCode: 'MEN-WRONG', schoolId: lawId, academicDepartmentId: ids.cse }), 'academicDepartmentId');
    assert.equal(await one("SELECT 1 FROM management_staff WHERE employee_code = 'MEN-WRONG'"), undefined, 'nothing is created');
    const mentor = await post('admin', '/api/admin/users', { role: 'mentor', fullName: 'Right School', email: 'right.school@example.com', employeeCode: 'MEN-RIGHT', schoolId: ids.school, academicDepartmentId: ids.cse });
    assert.equal(mentor.status, 201, JSON.stringify(mentor.body));
    assert.deepEqual(mentor.body.data.user.schools.map((s) => s.id), [ids.school]);
  });

  it('assigns a new AD to one department when the form names it', async () => {
    const lawId = (await one("SELECT id FROM schools WHERE code = 'SOL'")).id;
    fieldError(await post('admin', '/api/admin/users', { role: 'ad', fullName: 'Wrong AD', email: 'wrong.ad@example.com', schoolId: lawId, adDepartmentId: ids.it }), 'adDepartmentId');
    const ad = await post('admin', '/api/admin/users', { role: 'ad', fullName: 'Dr. IT Associate Dean', email: 'ad.it@example.com', schoolId: ids.school, adDepartmentId: ids.it });
    assert.equal(ad.status, 201, JSON.stringify(ad.body));
    const rows = (await pool.query('SELECT school_id, department_id FROM ad_assignments WHERE ad_id = $1 AND ended_at IS NULL', [ad.body.data.user.id])).rows;
    assert.deepEqual(rows, [{ school_id: null, department_id: ids.it }], 'a department assignment, not the whole school');
    assert.equal((await one('SELECT ad_id FROM student_outpass_authorities WHERE register_number = $1', ['21ITE1007'])).ad_id, ad.body.data.user.id);
  });

  it('makes an HOD the head of their home department when the form is saved', async () => {
    const dept = await post('admin', '/api/admin/academic-departments', { name: 'Artificial Intelligence and Data Science', code: 'AIDS', schoolId: ids.school });
    assert.equal(dept.status, 201, JSON.stringify(dept.body));
    const aids = dept.body.data.id;
    const heads = async () => (await pool.query('SELECT hod_id FROM hod_assignments WHERE department_id = $1 AND ended_at IS NULL', [aids])).rows.map((r) => r.hod_id);
    const first = await post('admin', '/api/admin/users', { role: 'hod', fullName: 'Dr. AIDS Head', email: 'hod.aids@example.com', schoolId: ids.school, academicDepartmentId: aids });
    assert.equal(first.status, 201, JSON.stringify(first.body));
    const firstId = first.body.data.user.id;
    assert.deepEqual(await heads(), [firstId], 'no separate Faculty Assignments step');
    const second = await post('admin', '/api/admin/users', { role: 'hod', fullName: 'Dr. New AIDS Head', email: 'hod.aids2@example.com', schoolId: ids.school, academicDepartmentId: aids });
    assert.deepEqual(await heads(), [second.body.data.user.id], 'a new HOD of the department replaces the previous one');
    const resaved = await patch('admin', `/api/admin/users/${firstId}`, { fullName: 'Dr. AIDS Head', schoolId: ids.school, academicDepartmentId: aids });
    assert.equal(resaved.status, 200, JSON.stringify(resaved.body));
    assert.deepEqual(await heads(), [second.body.data.user.id], 're-saving the old HOD does not take the department back');
    await pool.query('UPDATE hod_assignments SET ended_at = now() WHERE department_id = $1 AND ended_at IS NULL', [aids]);
    await patch('admin', `/api/admin/users/${firstId}`, { fullName: 'Dr. AIDS Head', schoolId: ids.school, academicDepartmentId: aids });
    assert.deepEqual(await heads(), [firstId], 'a department without an HOD is filled when the form is saved');
  });

  it('gives the registration form the school of each department', async () => {
    const qr = (await request(app).get(`/api/registration/hostel-qr/${await hostelQrToken('ABH')}`)).body.data;
    const school = (await one('SELECT name FROM schools WHERE id = $1', [ids.school])).name;
    assert.ok(qr.departments.length && qr.departments.every((name) => typeof name === 'string'), 'the department list is unchanged');
    assert.ok(qr.departmentSchools.some((d) => d.name === 'Computer Science and Engineering' && d.school === school));
  });

  it('suggests the next employee ID per role and fills it in when left empty', async () => {
    await pool.query("UPDATE management_staff SET employee_code = 'MEN-041' WHERE employee_code = 'MEN-RIGHT'");
    const next = await get('admin', '/api/admin/users/next-employee-code?role=mentor');
    assert.equal(next.status, 200, JSON.stringify(next.body));
    assert.equal(next.body.data.employeeCode, 'MEN-042');
    assert.equal((await get('admin', '/api/admin/users/next-employee-code?role=warden')).body.data.employeeCode.slice(0, 4), 'WRD-');
    assert.equal((await get('admin', '/api/admin/users/next-employee-code?role=student')).status, 422);
    assert.equal((await get('hod', '/api/admin/users/next-employee-code?role=mentor')).status, 403);
    const auto = await post('admin', '/api/admin/users', { role: 'mentor', fullName: 'Auto Code', email: 'auto.code@example.com' });
    assert.equal(auto.status, 201, JSON.stringify(auto.body));
    assert.equal(auto.body.data.user.employeeCode, 'MEN-042');
    const typed = await post('admin', '/api/admin/users', { role: 'mentor', fullName: 'Typed Code', email: 'typed.code@example.com', employeeCode: 'men-cse-9' });
    assert.equal(typed.body.data.user.employeeCode, 'MEN-CSE-9', 'a typed ID is kept');
    fieldError(await post('admin', '/api/admin/users', { role: 'mentor', fullName: 'Taken Code', email: 'taken.code@example.com', employeeCode: 'MEN-042' }), 'employeeCode');
  });
});

describe('Excel import against the master data', () => {
  it('reports unknown sections and programmes, mentors of other departments and duplicate roll numbers', async () => {
    const setRoll = async (value) => assert.equal((await request(app).put('/api/admin/student-imports/settings').set(bearer(tokens.admin)).send({ rollNumberIsRegisterNumber: value })).status, 200);
    await setRoll(false);
    const header = ['Student Name', 'Register Number', 'Roll No', 'Mail ID', 'Mobile', 'Dept', 'Year', 'Section', 'Degree', 'Batch', 'Mentor', 'AD', 'Class'];
    const row = (i, over = {}) => {
      const v = { roll: `R26-${i}`, section: 'A', course: 'BTech', batch: '2023-2027', mentor: '', ad: '', cls: '', ...over };
      return [`Master Check ${String.fromCharCode(65 + i)}`, `26MST${String(i).padStart(4, '0')}`, v.roll, `mst${i}@dsu.test`, `98700000${String(i).padStart(2, '0')}`, 'CSE', '3', v.section, v.course, v.batch, v.mentor, v.ad, v.cls];
    };
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([header,
      row(1), row(2, { section: 'Q' }), row(3, { course: 'B.Sc Physics' }), row(4, { mentor: 'MEN-IT' }), row(5, { roll: 'R26-1' }),
      row(6, { roll: 'CSE-23-04' }), row(7, { ad: 'AD-SET' }), row(8, { batch: '2019-2023' }), row(9, { cls: 'cse iii a' }), row(10, { cls: 'CSE IV-A' }),
      row(11, { cls: 'CSE III-A', section: 'B' })]), 'Students');
    const up = await request(app).post('/api/admin/student-imports').set(bearer(tokens.admin)).attach('file', XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }), 'master.xlsx');
    assert.equal(up.status, 201, JSON.stringify(up.body));
    const id = up.body.data.id;
    assert.equal(up.body.data.mapping.find((m) => m.header === 'Roll No').field, 'roll_number');
    const mapped = await post('admin', `/api/admin/student-imports/${id}/mapping`, { choices: [] });
    assert.equal(mapped.status, 200, JSON.stringify(mapped.body));
    const rows = (await get('admin', `/api/admin/student-imports/${id}/rows?pageSize=100`)).body.data;
    const codes = rows.map((r) => r.issues.find((i) => i.severity === 'error')?.code ?? (r.issues.some((i) => i.code === 'batch_not_in_list') ? 'batch_not_in_list' : null));
    assert.deepEqual(codes, [null, 'unknown_section', 'unknown_programme', 'mentor_department_mismatch', 'duplicate_in_file', 'roll_number_in_use', 'authority_mismatch', 'batch_not_in_list', null, 'unknown_class', 'class_mismatch']);

    const confirmed = await post('admin', `/api/admin/student-imports/${id}/confirm`, { importMode: 'valid_only', confirm: true });
    assert.equal(confirmed.status, 202, JSON.stringify(confirmed.body));
    await processPendingImports();
    const saved = await one("SELECT roll_number, department_id, programme_id, batch_id, section FROM student_registry WHERE register_number = '26MST0001'");
    assert.deepEqual(saved, { roll_number: 'R26-1', department_id: ids.cse, programme_id: ids.btech, batch_id: ids.batch, section: 'A' });
    assert.equal((await one("SELECT count(*)::int AS n FROM student_registry WHERE register_number IN ('26MST0002', '26MST0003', '26MST0004', '26MST0005', '26MST0006', '26MST0007', '26MST0010', '26MST0011')")).n, 0);
    assert.equal((await one("SELECT class_id FROM student_registry WHERE register_number = '26MST0009'")).class_id, ids.class, 'the class column links the class');
    assert.equal((await one("SELECT class_id FROM student_registry WHERE register_number = '26MST0001'")).class_id, ids.class, 'a section without a class column joins the class of that section');
    await setRoll(true);
  });
});

describe('Academic Management: allocation and promotion', () => {
  const roster = async (reg) => (await one('SELECT id FROM student_registry WHERE register_number = $1', [reg])).id;

  it('summarises the academic structure for admins only', async () => {
    const res = await get('admin', '/api/admin/academic/summary');
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.ok(res.body.data.schools >= 1 && res.body.data.programmes >= 2 && res.body.data.classes >= 1 && res.body.data.students > 0);
    assert.equal(res.body.data.currentSession, '2027-28');
    assert.equal((await get('hod', '/api/admin/academic/summary')).status, 403);
  });

  it('allocates students to a class, a mentor or another department, with history', async () => {
    const civ = await roster('24CIV1006');
    const one_ = [{ kind: 'roster', id: civ }];
    fieldError(await post('admin', '/api/admin/academic/allocations', { students: one_, classId: ids.class, mentorId: 1 }), 'classId');
    const moved = await post('admin', '/api/admin/academic/allocations', { students: one_, classId: ids.class });
    assert.equal(moved.status, 200, JSON.stringify(moved.body));
    assert.deepEqual(await one('SELECT department_id, class_id, academic_year, section FROM student_registry WHERE id = $1', [civ]), { department_id: ids.cse, class_id: ids.class, academic_year: 3, section: 'A' });
    const mentor = await post('admin', '/api/admin/academic/allocations', { students: one_, mentorId: await staffId('MEN-CSE') });
    assert.equal(mentor.status, 200, JSON.stringify(mentor.body));
    fieldError(await post('admin', '/api/admin/academic/allocations', { students: one_, mentorId: await staffId('MEN-IT') }), 'facultyId');
    const transfer = await post('admin', '/api/admin/academic/allocations', { students: one_, departmentId: ids.it });
    assert.equal(transfer.status, 200, JSON.stringify(transfer.body));
    assert.deepEqual(await one('SELECT department_id, class_id, programme_id FROM student_registry WHERE id = $1', [civ]), { department_id: ids.it, class_id: null, programme_id: ids.btech }, 'IT offers B.Tech too, so the programme is kept');
    assert.equal((await one('SELECT count(*)::int AS n FROM mentor_assignments WHERE registry_id = $1 AND ended_at IS NULL', [civ])).n, 0, 'the CSE mentor no longer applies');
    const noClass = await get('admin', '/api/admin/students?registration=all&classStatus=none&search=24CIV1006');
    assert.equal(noClass.status, 200, JSON.stringify(noClass.body));
    assert.deepEqual(noClass.body.data.map((s) => s.registerNumber), ['24CIV1006'], 'the directory lists students without a class');
    assert.equal((await get('admin', `/api/admin/students?registration=all&classId=${ids.class}&search=24CIV1006`)).body.data.length, 0);
    const history = (await get('admin', `/api/admin/academic/history?registryId=${civ}`)).body.data.map((h) => h.action);
    assert.deepEqual(history, ['department_transferred', 'mentor_changed', 'department_transferred']);
    assert.equal((await post('hod', '/api/admin/academic/allocations', { students: one_, classId: ids.class })).status, 403);
  });

  it('previews, then promotes a class to the next year and graduates the final year', async () => {
    const next = (await one("SELECT id FROM academic_years WHERE label = '2027-28'")).id;
    const iv = await post('admin', '/api/admin/academic/classes', { name: 'CSE IV-A', departmentId: ids.cse, programmeId: ids.btech, batchId: ids.batch, academicYearId: next, studentYear: 4, section: 'A' });
    assert.equal(iv.status, 201, JSON.stringify(iv.body));
    const criteria = { fromYear: 3, toSessionId: next, classId: ids.class };
    const preview = await post('admin', '/api/admin/academic/promotions/preview', criteria);
    assert.equal(preview.status, 200, JSON.stringify(preview.body));
    const rows = preview.body.data.rows;
    assert.ok(rows.length >= 2 && rows.every((r) => r.action === 'promote' && r.toYear === 4 && r.toClass === 'CSE IV-A'));
    assert.equal((await one("SELECT academic_year FROM student_registry WHERE register_number = '23CSE1004'")).academic_year, 3, 'a preview changes nothing');

    const run = await post('admin', '/api/admin/academic/promotions', { ...criteria, students: rows.map(({ kind, id }) => ({ kind, id })) });
    assert.equal(run.status, 201, JSON.stringify(run.body));
    assert.equal(run.body.data.summary.promote, rows.length);
    assert.deepEqual(await one("SELECT academic_year, class_id, academic_year_id, batch_id FROM student_registry WHERE register_number = '23CSE1004'"),
      { academic_year: 4, class_id: iv.body.data.id, academic_year_id: next, batch_id: ids.batch }, 'the admission batch is kept');
    const again = await post('admin', '/api/admin/academic/promotions', { ...criteria, students: rows.map(({ kind, id }) => ({ kind, id })) });
    assert.equal(again.status, 409, 'a promotion is not applied twice');

    const final = await post('admin', '/api/admin/academic/promotions/preview', { fromYear: 4, toSessionId: next, classId: iv.body.data.id });
    const graduate = final.body.data.rows.find((r) => r.registerNumber === '23CSE1004');
    assert.equal(graduate.action, 'graduate');
    const done = await post('admin', '/api/admin/academic/promotions', { fromYear: 4, toSessionId: next, classId: iv.body.data.id, students: [{ kind: graduate.kind, id: graduate.id }] });
    assert.equal(done.body.data.summary.graduate, 1);
    assert.equal((await one("SELECT is_active FROM student_registry WHERE register_number = '23CSE1004'")).is_active, false, 'the graduated roster entry is archived');
    const runs = (await get('admin', '/api/admin/academic/runs')).body.data;
    assert.deepEqual(runs.slice(0, 2).map((r) => [r.kind, r.graduated]), [['promotion', 1], ['promotion', 0]]);
  });
});

describe('Classes: ranges, class mentor, students and class import', () => {
  it('creates classes A1–A3 once; a class is its section', async () => {
    const body = { departmentId: ids.cse, programmeId: ids.btech, studentYear: 2, prefix: 'a', from: 1, to: 3, namePrefix: 'CSE' };
    const made = await post('admin', '/api/admin/academic/classes/range', body);
    assert.equal(made.status, 201, JSON.stringify(made.body));
    assert.deepEqual(made.body.data.created.map((c) => c.name), ['CSE A1', 'CSE A2', 'CSE A3']);
    assert.deepEqual(made.body.data.sectionsCreated, ['A1', 'A2', 'A3'], 'the class codes are the sections');
    const again = await post('admin', '/api/admin/academic/classes/range', body);
    assert.deepEqual([again.body.data.created.length, again.body.data.skipped.length], [0, 3], 'existing classes are skipped');
    fieldError(await post('admin', '/api/admin/academic/classes/range', { ...body, departmentId: ids.it, programmeId: ids.itProg + 1000 }), 'programmeId');
    assert.equal((await post('hod', '/api/admin/academic/classes/range', body)).status, 403);

    // One class: just its code. The name defaults to it and the code joins the section list.
    fieldError(await post('admin', '/api/admin/academic/classes', { departmentId: ids.cse, studentYear: 2 }), 'section');
    const b1 = await post('admin', '/api/admin/academic/classes', { departmentId: ids.cse, programmeId: ids.btech, studentYear: 2, section: 'b1' });
    assert.equal(b1.status, 201, JSON.stringify(b1.body));
    assert.deepEqual([b1.body.data.name, b1.body.data.section], ['B1', 'B1']);
    assert.equal((await one("SELECT count(*)::int AS n FROM sections WHERE code = 'B1' AND is_active")).n, 1);
    ids.a1 = made.body.data.created[0].id;
  });

  it('assigns, changes and removes the class mentor', async () => {
    const detail = await get('admin', `/api/admin/academic/classes/${ids.a1}`);
    assert.equal(detail.status, 200, JSON.stringify(detail.body));
    assert.deepEqual([detail.body.data.department.id, detail.body.data.programme.id, detail.body.data.section, detail.body.data.mentor], [ids.cse, ids.btech, 'A1', null]);
    const wrong = await request(app).put(`/api/admin/academic/classes/${ids.a1}/mentor`).set(bearer(tokens.admin)).send({ mentorId: await staffId('MEN-IT') });
    assert.equal(wrong.status, 422, 'a mentor of another department is refused');
    const set = await request(app).put(`/api/admin/academic/classes/${ids.a1}/mentor`).set(bearer(tokens.admin)).send({ mentorId: await staffId('MEN-CSE') });
    assert.equal(set.status, 200, JSON.stringify(set.body));
    assert.deepEqual([set.body.data.mentor.employeeCode, set.body.data.mentor.inherited], ['MEN-CSE', false]);
    assert.equal((await one("SELECT count(*)::int AS n FROM mentor_assignments WHERE ended_at IS NULL AND section = 'A1' AND academic_year = 2")).n, 1);
    const removed = await del('admin', `/api/admin/academic/classes/${ids.a1}/mentor`);
    assert.equal(removed.status, 200, JSON.stringify(removed.body));
    assert.equal(removed.body.data.mentor, null);
    assert.equal((await del('admin', `/api/admin/academic/classes/${ids.a1}/mentor`)).status, 409);
    assert.equal((await request(app).put(`/api/admin/academic/classes/${ids.a1}/mentor`).set(bearer(tokens.hod)).send({ mentorId: 1 })).status, 403);
  });

  it('imports a sheet of names into one class, then takes a student out of the class', async () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Student Name', 'Register Number', 'Mail ID', 'Mobile'],
      ['Class Import One', '26CLS0001', 'cls1@dsu.test', '9871000001'], ['Class Import Two', '26CLS0002', 'cls2@dsu.test', '9871000002']]), 'Students');
    const up = await request(app).post('/api/admin/student-imports').set(bearer(tokens.admin))
      .field('classId', String(ids.a1)).attach('file', XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }), 'a1.xlsx');
    assert.equal(up.status, 201, JSON.stringify(up.body));
    assert.equal(up.body.data.targetClass.name, 'CSE A1');
    assert.deepEqual([up.body.data.defaults.department, up.body.data.defaults.academic_year, up.body.data.defaults.section], ['Computer Science and Engineering', '2', 'A1']);
    const id = up.body.data.id;
    const mapped = await post('admin', `/api/admin/student-imports/${id}/mapping`, { choices: [] });
    assert.equal(mapped.status, 200, JSON.stringify(mapped.body));
    assert.ok(mapped.body.data.mappingCheck.ok, 'department and year come from the class');
    const rows = (await get('admin', `/api/admin/student-imports/${id}/rows?pageSize=100`)).body.data;
    assert.deepEqual(rows.map((r) => r.issues.filter((i) => i.severity === 'error').map((i) => i.code)), [[], []]);
    assert.equal((await post('admin', `/api/admin/student-imports/${id}/confirm`, { importMode: 'valid_only', confirm: true })).status, 202);
    await processPendingImports();
    const saved = await one("SELECT id, department_id, academic_year, section, programme_id, class_id FROM student_registry WHERE register_number = '26CLS0001'");
    assert.deepEqual({ ...saved, id: undefined }, { id: undefined, department_id: ids.cse, academic_year: 2, section: 'A1', programme_id: ids.btech, class_id: ids.a1 });
    const inClass = await get('admin', `/api/admin/students?registration=all&classId=${ids.a1}`);
    assert.equal(inClass.body.meta.total, 2);

    const out = await post('admin', '/api/admin/academic/allocations', { students: [{ kind: 'roster', id: saved.id }], removeFromClass: true });
    assert.equal(out.status, 200, JSON.stringify(out.body));
    assert.deepEqual(await one('SELECT class_id, department_id, section FROM student_registry WHERE id = $1', [saved.id]), { class_id: null, department_id: ids.cse, section: 'A1' });
    const history = (await get('admin', `/api/admin/academic/history?registryId=${saved.id}`)).body.data;
    assert.equal(history[0].action, 'class_changed');
  });
});

describe('class mentor applies to every student of the class', () => {
  it('replaces a personal mentor when the class mentor is assigned, and when a student joins a class', async () => {
    const second = await post('admin', '/api/admin/users', { role: 'mentor', fullName: 'Dr. Second CSE Mentor', email: 'men.cse2@example.com', schoolId: ids.school, academicDepartmentId: ids.cse });
    assert.equal(second.status, 201, JSON.stringify(second.body));
    const secondId = second.body.data.user.id;
    const studentId = (await one("SELECT user_id FROM students WHERE register_number = '22CSE1001'")).user_id;
    const me = [{ kind: 'account', id: studentId }];
    const mentorShown = async () => (await get('student', '/api/outpasses/options')).body.data.authorities.mentor;

    assert.equal((await post('admin', '/api/admin/academic/allocations', { students: me, classId: ids.a1 })).status, 200);
    assert.equal((await post('admin', '/api/admin/academic/allocations', { students: me, mentorId: secondId })).status, 200);
    assert.equal(await mentorShown(), 'Dr. Second CSE Mentor', 'a personal mentor beats the class mentor');

    const set = await request(app).put(`/api/admin/academic/classes/${ids.a1}/mentor`).set(bearer(tokens.admin)).send({ mentorId: await staffId('MEN-CSE') });
    assert.equal(set.status, 200, JSON.stringify(set.body));
    assert.equal(set.body.data.followed.ended, 1);
    const classMentor = (await one("SELECT u.full_name FROM users u JOIN management_staff m ON m.user_id = u.id WHERE m.employee_code = 'MEN-CSE'")).full_name;
    assert.equal(await mentorShown(), classMentor, 'the student portal shows the class mentor');

    // A personal mentor again, then the student leaves and rejoins the class: the class mentor applies.
    await post('admin', '/api/admin/academic/allocations', { students: me, mentorId: secondId });
    await post('admin', '/api/admin/academic/allocations', { students: me, removeFromClass: true });
    assert.equal(await mentorShown(), 'Dr. Second CSE Mentor');
    await post('admin', '/api/admin/academic/allocations', { students: me, classId: ids.a1 });
    assert.equal(await mentorShown(), classMentor);
  });
});
