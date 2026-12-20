import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { closePool, pool } from '../src/config/db.js';
import { bearer, loginAs } from './helpers/fixtures.js';
import { resetTestDatabase } from './helpers/testDb.js';

/**
 * Every record the admin manages goes through the full cycle on the real API
 * and database: create → read back → update → read back (the change is
 * stored) → delete → gone from the API (and from the table, or soft-deleted).
 */
const app = createApp();
let admin;
let student;

const call = (method, url, body, token = admin) => {
  const req = request(app)[method](url).set(bearer(token));
  return body === undefined ? req : req.send(body);
};
const api = {
  get: (url, token) => call('get', url, undefined, token),
  post: (url, body = {}, token) => call('post', url, body, token),
  put: (url, body = {}) => call('put', url, body),
  patch: (url, body = {}) => call('patch', url, body),
  del: (url, token) => call('delete', url, undefined, token),
};
const ok = (res, status = 200) => {
  assert.equal(res.status, status, `${res.req?.method} ${res.req?.path} → ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.data;
};
const row = async (sql, params) => (await pool.query(sql, params)).rows[0];

before(async () => {
  await resetTestDatabase();
  admin = await loginAs(app, 'admin2@example.com', 'Admin@12345');
  await request(app).post('/api/auth/change-password').set(bearer(admin)).send({ currentPassword: 'Admin@12345', newPassword: 'Deputy@2026' });
  student = await loginAs(app, '22CSE1001');
});
after(closePool);

describe('CRUD: hostels, blocks, floors and rooms', () => {
  it('creates, edits and deletes the whole structure', async () => {
    const hostel = ok(await api.post('/api/admin/hostels', { name: 'Crud Hostel', code: 'crh', hostelType: 'boys' }), 201);
    const hostelId = hostel.id;
    ok(await api.put(`/api/admin/hostels/${hostelId}`, { name: 'Crud Hostel Renamed', code: 'CRH', hostelType: 'girls', address: 'North campus' }));
    const read = ok(await api.get(`/api/admin/hostels/${hostelId}`));
    assert.equal(read.name, 'Crud Hostel Renamed');
    assert.equal(read.hostelType, 'girls');
    assert.equal((await row('SELECT address FROM hostels WHERE id = $1', [hostelId])).address, 'North campus');

    ok(await api.post(`/api/admin/hostels/${hostelId}/blocks`, { name: 'Block Z', code: 'z' }), 201);
    const blockId = ok(await api.get(`/api/admin/hostels/${hostelId}`)).blocks[0].id;
    ok(await api.patch(`/api/admin/blocks/${blockId}`, { name: 'Block Zed' }));
    assert.equal(ok(await api.get(`/api/admin/blocks/${blockId}`)).name, 'Block Zed');

    ok(await api.post(`/api/admin/blocks/${blockId}/floors`, { floorNumber: 1, label: 'Ground' }), 201);
    const floorId = ok(await api.get(`/api/admin/hostels/${hostelId}`)).blocks[0].floors[0].id;
    ok(await api.patch(`/api/admin/floors/${floorId}`, { label: 'First Floor' }));
    assert.equal((await row('SELECT label FROM floors WHERE id = $1', [floorId])).label, 'First Floor');

    const room = ok(await api.post('/api/admin/rooms', { floorId, roomNumber: '901', capacity: 2 }), 201);
    ok(await api.patch(`/api/admin/rooms/${room.id}`, { capacity: 3, notes: 'Corner room' }));
    const roomRead = ok(await api.get(`/api/admin/rooms/${room.id}`));
    assert.equal(roomRead.capacity, 3);
    assert.equal(roomRead.notes, 'Corner room');

    // A hostel with rooms can't be deleted; the room goes first.
    assert.equal((await api.del(`/api/admin/hostels/${hostelId}`)).body.error.code, 'HOSTEL_NOT_EMPTY');
    ok(await api.del(`/api/admin/rooms/${room.id}`));
    assert.equal((await api.get(`/api/admin/rooms/${room.id}`)).status, 404);
    assert.ok((await row('SELECT deleted_at FROM rooms WHERE id = $1', [room.id])).deleted_at, 'room soft-deleted');
    assert.equal((await row("SELECT count(*)::int AS n FROM room_qr_codes WHERE room_id = $1 AND status <> 'revoked'", [room.id])).n, 0, 'its QR code is revoked');

    ok(await api.del(`/api/admin/floors/${floorId}`));
    ok(await api.del(`/api/admin/blocks/${blockId}`));
    ok(await api.del(`/api/admin/hostels/${hostelId}`));
    assert.equal((await api.get(`/api/admin/hostels/${hostelId}`)).status, 404);
    assert.ok(!ok(await api.get('/api/admin/hostels')).some((h) => h.id === hostelId), 'no longer listed');
    // The code is free again.
    ok(await api.post('/api/admin/hostels', { name: 'Crud Hostel', code: 'CRH', hostelType: 'boys' }), 201);
  });

  it('refuses to delete an occupied room or a hostel someone is assigned to', async () => {
    const occupied = await row('SELECT room_id FROM room_assignments WHERE vacated_at IS NULL LIMIT 1');
    assert.equal((await api.del(`/api/admin/rooms/${occupied.room_id}`)).body.error.code, 'ROOM_OCCUPIED');
    const scoped = await row('SELECT hostel_id FROM management_hostel_scopes LIMIT 1');
    assert.equal((await api.del(`/api/admin/hostels/${scoped.hostel_id}`)).status, 409);
  });
});

describe('CRUD: categories and problems', () => {
  it('creates, edits and deletes', async () => {
    const category = ok(await api.post('/api/admin/categories', { name: 'Crud Category', icon: 'bug' }), 201).find((c) => c.name === 'Crud Category');
    ok(await api.patch(`/api/admin/categories/${category.id}`, { name: 'Crud Category 2', description: 'Edited' }));
    const problem = ok(await api.post(`/api/admin/categories/${category.id}/problems`, { title: 'Crud problem' }), 201)
      .find((c) => c.id === category.id).problems.find((p) => p.title === 'Crud problem');
    ok(await api.patch(`/api/admin/problems/${problem.id}`, { title: 'Crud problem edited' }));
    const listed = ok(await api.get('/api/admin/categories')).find((c) => c.id === category.id);
    assert.equal(listed.name, 'Crud Category 2');
    assert.equal(listed.description, 'Edited');
    assert.ok(listed.problems.some((p) => p.title === 'Crud problem edited'));
    ok(await api.del(`/api/admin/problems/${problem.id}`));
    ok(await api.del(`/api/admin/categories/${category.id}`));
    assert.ok(!ok(await api.get('/api/admin/categories')).some((c) => c.id === category.id));
  });
});

describe('CRUD: maintenance departments and state classifications', () => {
  it('creates, edits and deletes a department', async () => {
    const dept = ok(await api.post('/api/admin/departments', { name: 'Crud Dept', code: 'CRD', kind: 'general' }), 201);
    ok(await api.patch(`/api/admin/departments/${dept.id}`, { description: 'Grounds' }));
    assert.equal(ok(await api.get('/api/admin/departments')).find((d) => d.id === dept.id).description, 'Grounds');
    ok(await api.del(`/api/admin/departments/${dept.id}`));
    assert.ok(!ok(await api.get('/api/admin/departments')).some((d) => d.id === dept.id));
  });

  it('creates, edits and deletes a state classification', async () => {
    const state = ok(await api.post('/api/admin/state-classifications', { code: 'XQ', name: 'Crud State' }), 201);
    ok(await api.patch(`/api/admin/state-classifications/${state.id}`, { name: 'Crud State 2' }));
    assert.equal(ok(await api.get('/api/admin/state-classifications')).find((s) => s.id === state.id).name, 'Crud State 2');
    ok(await api.del(`/api/admin/state-classifications/${state.id}`));
    assert.ok(!ok(await api.get('/api/admin/state-classifications')).some((s) => s.id === state.id));
    ok(await api.post('/api/admin/state-classifications', { code: 'XQ', name: 'Code reused' }), 201);
  });
});

describe('CRUD: people', () => {
  it('maintenance staff: create, edit, refuse while active, deactivate, delete', async () => {
    const created = ok(await api.post('/api/admin/staff', { fullName: 'Crud Staff', staffCode: 'stf-crud', email: 'crud.staff@example.com', mobile: '9876501234' }), 201);
    const id = created.staff.id;
    const current = ok(await api.get(`/api/admin/staff/${id}`));
    ok(await api.put(`/api/admin/staff/${id}`, { fullName: 'Crud Staff Edited', staffCode: current.staffCode, email: current.email, mobile: '9876501235' }));
    assert.equal(ok(await api.get(`/api/admin/staff/${id}`)).fullName, 'Crud Staff Edited');
    assert.equal((await api.del(`/api/admin/staff/${id}`)).body.error.code, 'DEACTIVATE_FIRST');
    ok(await api.post(`/api/admin/staff/${id}/status`, { isActive: false }));
    ok(await api.del(`/api/admin/staff/${id}`));
    assert.equal((await api.get(`/api/admin/staff/${id}`)).status, 404);
    assert.equal((await request(app).post('/api/auth/login').send({ identifier: 'STF-CRUD', password: created.temporaryPassword })).status, 401, 'cannot sign in');
    // The email is free for a new account.
    ok(await api.post('/api/admin/staff', { fullName: 'Second Staff', staffCode: 'stf-crud2', email: 'crud.staff@example.com', mobile: '9876501236' }), 201);
  });

  it('management users: create, edit, deactivate, delete; never yourself', async () => {
    const created = ok(await api.post('/api/admin/users', {
      role: 'supervisor', fullName: 'Crud Supervisor', email: 'crud.sup@example.com', employeeCode: 'SUP-CRUD', departmentIds: [],
    }), 201);
    const id = created.user.id;
    ok(await api.patch(`/api/admin/users/${id}`, { fullName: 'Crud Supervisor Edited', designation: 'Night shift' }));
    const read = ok(await api.get(`/api/admin/users/${id}`));
    assert.equal(read.fullName, 'Crud Supervisor Edited');
    assert.equal(read.designation, 'Night shift');
    assert.equal((await api.del(`/api/admin/users/${id}`)).body.error.code, 'DEACTIVATE_FIRST');
    ok(await api.post(`/api/admin/users/${id}/status`, { isActive: false }));
    ok(await api.del(`/api/admin/users/${id}`));
    assert.equal((await api.get(`/api/admin/users/${id}`)).status, 404);
    const me = ok(await api.get('/api/auth/me'));
    assert.equal((await api.del(`/api/admin/users/${me.id}`)).body.error.code, 'SELF_DELETION');
  });

  it('refuses to delete someone who still has open work, and says what', async () => {
    const created = ok(await api.post('/api/admin/users', {
      role: 'supervisor', fullName: 'Busy Supervisor', email: 'busy.sup@example.com', employeeCode: 'SUP-BUSY', departmentIds: [],
    }), 201);
    const id = created.user.id;
    const dept = await row('SELECT id, default_supervisor_id FROM departments WHERE deleted_at IS NULL ORDER BY id LIMIT 1');
    await pool.query('UPDATE departments SET default_supervisor_id = $2 WHERE id = $1', [dept.id, id]);
    ok(await api.post(`/api/admin/users/${id}/status`, { isActive: false }));
    const refused = await api.del(`/api/admin/users/${id}`);
    assert.equal(refused.status, 409);
    assert.equal(refused.body.error.code, 'USER_HAS_OPEN_WORK');
    assert.match(refused.body.error.message, /default supervisor/);
    await pool.query('UPDATE departments SET default_supervisor_id = $2 WHERE id = $1', [dept.id, dept.default_supervisor_id]);
    ok(await api.del(`/api/admin/users/${id}`));
  });

  it('estate managers need a deliberate scope', async () => {
    const body = { role: 'estate_manager', fullName: 'Crud Estate', email: 'crud.estate@example.com', employeeCode: 'EST-CRUD' };
    assert.equal((await api.post('/api/admin/users', body)).status, 422);
    ok(await api.post('/api/admin/users', { ...body, coversAllAreas: true }), 201);
  });

  it('students: roster entry create, edit, delete; account deactivate and delete', async () => {
    const roster = ok(await api.post('/api/admin/students', {
      fullName: 'Crud Roster', registerNumber: '26crud001', email: 'crud.roster@dsu.test', mobile: '9000000101', department: 'IT', academicYear: 'First Year', roomId: null,
    }), 201);
    ok(await api.patch(`/api/admin/students/roster/${roster.id}`, { fullName: 'Crud Roster Edited' }));
    assert.equal(ok(await api.get(`/api/admin/students/roster/${roster.id}`)).fullName, 'Crud Roster Edited');
    ok(await api.del(`/api/admin/students/roster/${roster.id}`));
    assert.equal((await api.get(`/api/admin/students/roster/${roster.id}`)).status, 404);
    assert.equal(await row('SELECT id FROM student_registry WHERE id = $1', [roster.id]), undefined, 'removed from the table');

    const account = await row("SELECT s.user_id FROM students s JOIN users u ON u.id = s.user_id WHERE s.register_number = '21ITE1007'");
    ok(await api.patch(`/api/admin/students/${account.user_id}`, { mobile: '9000000102' }));
    assert.equal((await row('SELECT mobile FROM users WHERE id = $1', [account.user_id])).mobile, '9000000102');
    assert.equal((await api.del(`/api/admin/students/${account.user_id}`)).body.error.code, 'DEACTIVATE_FIRST');
    await pool.query("UPDATE outpass_requests SET status = 'CANCELLED' WHERE student_id = $1 AND status LIKE 'PENDING%'", [account.user_id]);
    ok(await api.post(`/api/admin/students/${account.user_id}/deactivate`, { reason: 'Left the hostel for good' }));
    ok(await api.del(`/api/admin/students/${account.user_id}`));
    assert.equal((await api.get(`/api/admin/students/${account.user_id}`)).status, 404);
    assert.ok((await row('SELECT deleted_at FROM users WHERE id = $1', [account.user_id])).deleted_at);
  });
});

describe('CRUD: academic records', () => {
  it('academic department: create, edit, delete when unused; refused while used', async () => {
    const school = await row('SELECT id FROM schools WHERE deleted_at IS NULL LIMIT 1');
    const dept = ok(await api.post('/api/admin/academic-departments', { name: 'Crud Studies', code: 'CRS', schoolId: school.id }), 201);
    ok(await api.patch(`/api/admin/academic-departments/${dept.id}`, { aliases: ['Crud'] }));
    assert.deepEqual(ok(await api.get('/api/admin/academic-departments')).find((d) => d.id === dept.id).aliases, ['Crud']);
    ok(await api.del(`/api/admin/academic-departments/${dept.id}`));
    assert.ok(!ok(await api.get('/api/admin/academic-departments')).some((d) => d.id === dept.id));
    const used = await row("SELECT id FROM academic_departments WHERE name = 'Computer Science and Engineering'") ?? await row('SELECT department_id AS id FROM students WHERE department_id IS NOT NULL LIMIT 1');
    assert.equal((await api.del(`/api/admin/academic-departments/${used.id}`)).body.error.code, 'DEPARTMENT_IN_USE');
  });

  it('schools, batches and academic sessions: create, edit, delete', async () => {
    const school = ok(await api.post('/api/admin/schools', { name: 'Crud School', code: 'CRUDS' }), 201);
    ok(await api.patch(`/api/admin/schools/${school.id}`, { name: 'Crud School 2' }));
    assert.equal(ok(await api.get('/api/admin/schools')).schools.find((s) => s.id === school.id).name, 'Crud School 2');
    ok(await api.del(`/api/admin/schools/${school.id}`));
    assert.ok(!ok(await api.get('/api/admin/schools')).schools.some((s) => s.id === school.id));

    const batch = ok(await api.post('/api/admin/academic/batches', { startYear: 2040, endYear: 2044 }), 201);
    ok(await api.patch(`/api/admin/academic/batches/${batch.id}`, { isActive: false }));
    assert.equal(ok(await api.get('/api/admin/academic/batches?q=2040')).find((b) => b.id === batch.id).isActive, false);
    ok(await api.del(`/api/admin/academic/batches/${batch.id}`));
    assert.ok(!ok(await api.get('/api/admin/academic/batches?q=2040')).some((b) => b.id === batch.id));

    const year = ok(await api.post('/api/admin/academic/academic-years', { label: '2041-42', startDate: '2041-06-01', endDate: '2042-05-31' }), 201);
    ok(await api.patch(`/api/admin/academic/academic-years/${year.id}`, { label: '2041-42', startDate: '2041-07-01', endDate: '2042-05-31' }));
    assert.equal(ok(await api.get('/api/admin/academic/academic-years?q=2041')).find((y) => y.id === year.id).startDate, '2041-07-01');
    ok(await api.del(`/api/admin/academic/academic-years/${year.id}`));
  });

  it('a non-numeric id is a 400, not a server error', async () => {
    assert.equal((await api.del('/api/admin/academic/programmes/abc')).status, 400);
    assert.equal((await api.patch('/api/admin/academic/programmes/abc', { isActive: false })).status, 400);
  });
});

describe('CRUD: outpass configuration', () => {
  it('outpass types: create, edit, delete when unused; refused once used', async () => {
    const type = ok(await api.post('/api/admin/outpass-types', { name: 'Crud Visit', code: 'CRUD_VISIT' }), 201);
    ok(await api.patch(`/api/admin/outpass-types/${type.id}`, { description: 'Edited', maxDurationHours: 12 }));
    const read = ok(await api.get('/api/admin/outpass-types')).find((t) => t.id === type.id);
    assert.equal(read.description, 'Edited');
    assert.equal(read.maxDurationHours, 12);
    ok(await api.del(`/api/admin/outpass-types/${type.id}`));
    assert.ok(!ok(await api.get('/api/admin/outpass-types')).some((t) => t.id === type.id));
    const used = await row('SELECT outpass_type_id AS id FROM outpass_requests LIMIT 1');
    if (used) assert.equal((await api.del(`/api/admin/outpass-types/${used.id}`)).body.error.code, 'TYPE_IN_USE');
  });

  it('university calendar: create, edit, delete', async () => {
    const entry = ok(await api.post('/api/admin/calendar', {
      name: 'Crud Holiday', ruleType: 'DATE_RANGE', startDate: '2040-01-02', endDate: '2040-01-03', dayType: 'HOLIDAY', category: 'UNIVERSITY_HOLIDAY',
    }), 201);
    ok(await api.put(`/api/admin/calendar/${entry.id}`, {
      name: 'Crud Holiday 2', ruleType: 'DATE_RANGE', startDate: '2040-01-02', endDate: '2040-01-04', dayType: 'HOLIDAY', category: 'UNIVERSITY_HOLIDAY',
    }));
    const read = ok(await api.get('/api/admin/calendar')).find((r) => r.id === entry.id);
    assert.equal(read.name, 'Crud Holiday 2');
    assert.equal(read.endDate, '2040-01-04');
    ok(await api.del(`/api/admin/calendar/${entry.id}`));
    assert.ok(!ok(await api.get('/api/admin/calendar')).some((r) => r.id === entry.id));
  });

  it('outpass report schedules: create, edit, delete', async () => {
    const schedule = ok(await api.post('/api/admin/outpasses/report-schedules', { name: 'Crud Daily', frequency: 'daily', reportType: 'daily', recipients: ['admin2@example.com'] }), 201);
    ok(await api.patch(`/api/admin/outpasses/report-schedules/${schedule.id}`, { name: 'Crud Daily 2', enabled: false }));
    const read = ok(await api.get('/api/admin/outpasses/report-schedules')).schedules.find((s) => s.id === schedule.id);
    assert.equal(read.name, 'Crud Daily 2');
    ok(await api.del(`/api/admin/outpasses/report-schedules/${schedule.id}`));
    assert.ok(!ok(await api.get('/api/admin/outpasses/report-schedules')).schedules.some((s) => s.id === schedule.id));
  });
});

describe('CRUD: reports, recipients and notifications', () => {
  it('monthly report recipients: create, edit, delete', async () => {
    const recipient = ok(await api.post('/api/admin/monthly-reports/recipients', { email: 'crud.principal@example.com', fullName: 'Crud Principal' }), 201);
    ok(await api.patch(`/api/admin/monthly-reports/recipients/${recipient.id}`, { designation: 'Principal' }));
    assert.equal(ok(await api.get('/api/admin/monthly-reports/recipients')).find((r) => r.id === recipient.id).designation, 'Principal');
    ok(await api.del(`/api/admin/monthly-reports/recipients/${recipient.id}`));
    assert.ok(!ok(await api.get('/api/admin/monthly-reports/recipients')).some((r) => r.id === recipient.id));
  });

  it('monthly reports: generate, read, delete', async () => {
    const report = ok(await api.post('/api/admin/monthly-reports', { from: '2026-01-01', to: '2026-01-31' }), 201);
    assert.ok(ok(await api.get(`/api/admin/monthly-reports/${report.id}`)));
    ok(await api.del(`/api/admin/monthly-reports/${report.id}`));
    assert.equal((await api.get(`/api/admin/monthly-reports/${report.id}`)).status, 404);
  });

  it('analytics report schedules: create, edit, delete', async () => {
    const schedule = ok(await api.post('/api/reports/schedules', { name: 'Crud Weekly', frequency: 'weekly', config: { dayOfWeek: 1, hour: 9 } }), 201);
    ok(await api.patch(`/api/reports/schedules/${schedule.id}`, { name: 'Crud Weekly 2' }));
    assert.equal(ok(await api.get('/api/reports/schedules')).find((s) => s.id === schedule.id).name, 'Crud Weekly 2');
    assert.equal((await api.del(`/api/reports/schedules/${schedule.id}`)).status, 204);
    assert.ok(!ok(await api.get('/api/reports/schedules')).some((s) => s.id === schedule.id));
  });

  it('notifications: a user deletes only their own', async () => {
    const mine = ok(await api.get('/api/notifications', student));
    const someone = await row('SELECT n.id FROM notifications n JOIN users u ON u.id = n.user_id WHERE u.role <> $1 LIMIT 1', ['student']);
    if (someone) assert.equal((await api.del(`/api/notifications/${someone.id}`, student)).status, 404);
    if (mine.length) {
      ok(await api.del(`/api/notifications/${mine[0].id}`, student));
      assert.ok(!ok(await api.get('/api/notifications', student)).some((n) => n.id === mine[0].id));
    }
  });

  it('settings: save and read back', async () => {
    const before = ok(await api.get('/api/admin/settings'));
    assert.ok(before);
    const policy = ok(await api.get('/api/admin/outpass-policy'));
    ok(await api.patch('/api/admin/outpass-policy', { maxPendingRequests: (policy.maxPendingRequests % 5) + 1 }));
    assert.equal(ok(await api.get('/api/admin/outpass-policy')).maxPendingRequests, (policy.maxPendingRequests % 5) + 1);
  });
});
