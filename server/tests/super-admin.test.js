import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { closePool, pool } from '../src/config/db.js';
import { addDaysIso, todayIso } from '../src/utils/time.js';
import { bearer, loginAs } from './helpers/fixtures.js';
import { resetTestDatabase } from './helpers/testDb.js';

/** The one super admin: gating, account control for every role, overrides and hand-over. */
const app = createApp();
const tokens = {};
const ids = {};
const call = (method) => (who, url, body) => {
  const req = request(app)[method](url).set(bearer(tokens[who]));
  return body === undefined ? req : req.send(body);
};
const get = call('get');
const post = call('post');
const one = async (sql, params = []) => (await pool.query(sql, params)).rows[0];
const userId = async (where, value) =>
  (await one(`SELECT u.id FROM users u LEFT JOIN students s ON s.user_id = u.id LEFT JOIN maintenance_staff st ON st.user_id = u.id WHERE ${where} = $1`, [value])).id;
const login = (identifier, password = 'Demo@12345') => request(app).post('/api/auth/login').send({ identifier, password });

async function signInAdmin(who, email, password) {
  tokens[who] = await loginAs(app, email, 'Admin@12345');
  await post(who, '/api/auth/change-password', { currentPassword: 'Admin@12345', newPassword: password });
  tokens[who] = await loginAs(app, email, password);
}

before(async () => {
  await resetTestDatabase();
  await signInAdmin('super', 'superadmin@example.com', 'Super@2026x');
  await signInAdmin('admin', 'admin1@example.com', 'Chief@2026x');
  for (const [who, login] of Object.entries({ student: '22CSE1001', staff: 'STF-N01' })) tokens[who] = await loginAs(app, login);
  ids.super = await userId('u.email', 'superadmin@example.com');
  ids.admin1 = await userId('u.email', 'admin1@example.com');
  ids.admin3 = await userId('u.email', 'admin3@example.com');
  ids.staff = await userId('u.email', 'arjun.mehta@example.com');
  ids.lockable = await userId('u.email', 'joseph.thomas@example.com');
});
after(closePool);

describe('the super admin account', () => {
  it('is seeded once and the database allows only one', async () => {
    assert.equal((await one('SELECT count(*)::int AS n FROM admins WHERE is_super_admin')).n, 1);
    await assert.rejects(pool.query('UPDATE admins SET is_super_admin = TRUE WHERE user_id = $1', [ids.admin1]), /admins_one_super_admin/);
  });

  it('shows as "Super Admin" on its profile; other admins do not', async () => {
    const me = (await get('super', '/api/auth/me')).body.data;
    assert.equal(me.isSuperAdmin, true);
    assert.equal(me.roleLabel, 'Super Admin');
    const admin = (await get('admin', '/api/auth/me')).body.data;
    assert.equal(admin.isSuperAdmin, false);
  });

  it('owns /api/super-admin: other admins, staff and students get 403', async () => {
    for (const who of ['admin', 'staff', 'student']) {
      const res = await get(who, '/api/super-admin/overview');
      assert.equal(res.status, 403, who);
    }
    assert.equal((await get('admin', '/api/super-admin/overview')).body.error.code, 'SUPER_ADMIN_REQUIRED');
    assert.equal((await request(app).get('/api/super-admin/overview')).status, 401);
  });
});

describe('administrator accounts', () => {
  it('only the super admin creates or changes admins; admins still manage other roles', async () => {
    const newAdmin = { role: 'admin', fullName: 'New Coordinator', email: 'coordinator.new@example.com', password: 'Coord@2026x' };
    const denied = await post('admin', '/api/admin/users', newAdmin);
    assert.equal(denied.status, 403);
    assert.equal(denied.body.error.code, 'SUPER_ADMIN_REQUIRED');
    assert.equal((await post('admin', `/api/admin/users/${ids.admin3}/status`, { isActive: false })).status, 403);
    assert.equal((await post('admin', `/api/admin/users/${ids.admin3}/reset-password`, {})).status, 403);

    const created = await post('super', '/api/admin/users', newAdmin);
    assert.equal(created.status, 201, JSON.stringify(created.body));
    assert.equal((await post('super', `/api/admin/users/${ids.admin3}/status`, { isActive: false })).status, 200);
    assert.equal((await post('super', `/api/admin/users/${ids.admin3}/status`, { isActive: true })).status, 200);

    const warden = await post('admin', '/api/admin/users', { role: 'supervisor', fullName: 'Supervisor By Admin', email: 'sup.byadmin@example.com', password: 'Super@2026y', departmentIds: [] });
    assert.equal(warden.status, 201, `a regular admin can still create other roles: ${JSON.stringify(warden.body)}`);
  });

  it('cannot deactivate or delete the super admin', async () => {
    const del = await request(app).delete(`/api/admin/users/${ids.super}`).set(bearer(tokens.super));
    assert.equal(del.status, 409);
    const self = await post('super', `/api/super-admin/users/${ids.super}/status`, { isActive: false, reason: 'Testing protection' });
    assert.equal(self.status, 409);
  });
});

describe('overview and every account', () => {
  it('summarises users, sessions, complaints, outpasses and the estate', async () => {
    const res = await get('super', '/api/super-admin/overview');
    assert.equal(res.status, 200);
    const data = res.body.data;
    assert.equal(data.superAdmin.email, 'superadmin@example.com');
    assert.ok(data.users.total > 10);
    assert.ok(data.users.byRole.some((row) => row.role === 'student' && row.total > 0));
    assert.ok(data.sessions.active > 0);
    assert.ok(data.estate.hostels > 0 && data.estate.rooms > 0);
    assert.ok(Array.isArray(data.recentActivity));
  });

  it('lists accounts of every role with search, role and status filters', async () => {
    const all = await get('super', '/api/super-admin/users?pageSize=100');
    assert.equal(all.status, 200);
    const roles = new Set(all.body.data.map((u) => u.role));
    for (const role of ['admin', 'student', 'staff', 'warden', 'mentor']) assert.ok(roles.has(role), role);
    assert.equal(all.body.data[0].isSuperAdmin, true, 'the super admin is listed first');

    const search = await get('super', '/api/super-admin/users?search=22CSE1001');
    assert.equal(search.body.meta.total, 1);
    assert.equal(search.body.data[0].identifier, '22CSE1001');
    const students = await get('super', '/api/super-admin/users?role=student&pageSize=5');
    assert.ok(students.body.data.every((u) => u.role === 'student'));
  });
});

describe('account actions on any role', () => {
  it('deactivates and reactivates staff and students', async () => {
    const off = await post('super', `/api/super-admin/users/${ids.staff}/status`, { isActive: false, reason: 'On long leave' });
    assert.equal(off.status, 200, JSON.stringify(off.body));
    assert.equal(off.body.data.isActive, false);
    assert.equal((await login('STF-N01')).status, 403);
    assert.equal((await post('super', `/api/super-admin/users/${ids.staff}/status`, { isActive: true, reason: 'Back from leave' })).status, 200);
    assert.equal((await login('STF-N01')).status, 200);

    const student = await userId('s.register_number', '21ITE1007');
    const away = await post('super', `/api/super-admin/users/${student}/status`, { isActive: false, reason: 'Disciplinary hold' });
    assert.equal(away.status, 200, JSON.stringify(away.body));
    assert.equal(away.body.data.accountStatus, 'inactive');
    const back = await post('super', `/api/super-admin/users/${student}/status`, { isActive: true, reason: 'Hold lifted' });
    assert.equal(back.status, 200, JSON.stringify(back.body));
    assert.equal(back.body.data.accountStatus, 'active');
  });

  it('resets any password; the new one must be changed at sign-in', async () => {
    const student = await userId('s.register_number', '21ITE1007');
    const res = await post('super', `/api/super-admin/users/${student}/reset-password`, {});
    assert.equal(res.status, 200);
    const signIn = await login('21ITE1007', res.body.data.temporaryPassword);
    assert.equal(signIn.status, 200);
    assert.equal(signIn.body.data.user.mustChangePassword, true);
    const audit = await one("SELECT * FROM admin_audit_logs WHERE action = 'superadmin.password_reset' ORDER BY id DESC LIMIT 1");
    assert.equal(audit.entity_id, String(student));
  });

  it('unlocks an account locked by wrong passwords', async () => {
    for (let attempt = 1; attempt <= 5; attempt += 1) await login('STF-F01', `wrong-${attempt}x`);
    assert.equal((await login('STF-F01')).status, 423);
    const res = await post('super', `/api/super-admin/users/${ids.lockable}/unlock`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.lockedUntil, null);
    assert.equal((await login('STF-F01')).status, 200, 'both the account and the per-source lock are cleared');
  });

  it('signs an account out of every device', async () => {
    const token = await loginAs(app, 'STF-E01');
    assert.equal((await request(app).get('/api/auth/me').set(bearer(token))).status, 200);
    const id = await userId('st.staff_code', 'STF-E01');
    assert.equal((await post('super', `/api/super-admin/users/${id}/sign-out`)).status, 200);
    assert.equal((await request(app).get('/api/auth/me').set(bearer(token))).status, 401);
  });
});

describe('overrides', () => {
  it('decides each waiting outpass stage on the approver’s behalf, through the normal order', async () => {
    await pool.query('UPDATE outpass_policies SET max_pending_requests = 20, max_advance_days = 365 WHERE is_current');
    const typeId = (await get('student', '/api/outpasses/options')).body.data.types.find((t) => t.code === 'TEMPORARY').id;
    let date = addDaysIso(todayIso(), 14);
    while (new Date(`${date}T00:00:00Z`).getUTCDay() !== 2) date = addDaysIso(date, 1);
    const fields = { typeId, reason: 'Family function at home', destination: 'Chennai', exitAt: `${date}T10:00`, returnAt: `${date}T18:00`, emergencyContact: '9876543210', declaration: 'true', submit: 'true' };
    const req = request(app).post('/api/outpasses').set(bearer(tokens.student));
    for (const [key, value] of Object.entries(fields)) req.field(key, value);
    const submitted = await req;
    assert.equal(submitted.status, 201, JSON.stringify(submitted.body));
    const id = submitted.body.data.id;

    assert.equal((await post('admin', `/api/super-admin/outpasses/${id}/override`, { decision: 'approve', remarks: 'Not mine to do' })).status, 403);
    assert.equal((await post('super', `/api/super-admin/outpasses/${id}/override`, { decision: 'approve' })).status, 422, 'remarks are required');

    const statuses = [];
    for (let stage = 0; stage < 5; stage += 1) {
      const res = await post('super', `/api/super-admin/outpasses/${id}/override`, { decision: 'approve', remarks: 'Approved by the super admin' });
      assert.equal(res.status, 200, JSON.stringify(res.body));
      statuses.push(res.body.data.status);
    }
    assert.deepEqual(statuses, ['PENDING_HOD', 'PENDING_AD', 'PENDING_DEAN', 'PENDING_WARDEN', 'APPROVED']);
    const mentor = await one("SELECT approver_name, status FROM outpass_approvals WHERE outpass_id = $1 AND approver_role = 'MENTOR'", [id]);
    assert.equal(mentor.status, 'APPROVED');
    assert.match(mentor.approver_name, /Super Admin override/);
    assert.equal((await one("SELECT count(*)::int AS n FROM outpass_audit_logs WHERE outpass_id = $1 AND action = 'superadmin.override'", [id])).n, 5);

    const again = await post('super', `/api/super-admin/outpasses/${id}/override`, { decision: 'reject', remarks: 'Too late for this' });
    assert.equal(again.status, 409, 'a decided outpass has no stage to override');
  });

  it('sets a complaint status with a reason, keeping the timeline and reopen cycle', async () => {
    const categories = (await get('student', '/api/student/complaint-options')).body.data.categories;
    const electrical = categories.find((c) => c.name === 'Electrical');
    const problem = electrical.problems.find((p) => p.title === 'Fan not working');
    const req = request(app).post('/api/student/complaints').set(bearer(tokens.student));
    for (const [key, value] of Object.entries({ categoryId: electrical.id, problemId: problem.id, description: 'Fan stops after a minute.', priority: 'medium' })) req.field(key, String(value));
    const created = await req;
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const id = created.body.data.id;

    assert.equal((await post('admin', `/api/super-admin/complaints/${id}/override`, { status: 'resolved', reason: 'Fixed during inspection' })).status, 403);
    assert.equal((await post('super', `/api/super-admin/complaints/${id}/override`, { status: 'assigned', reason: 'Not an allowed target' })).status, 422);
    assert.equal((await post('super', `/api/super-admin/complaints/${id}/override`, { status: 'reopened', reason: 'It is still open' })).status, 409);

    const resolved = await post('super', `/api/super-admin/complaints/${id}/override`, { status: 'resolved', reason: 'Fixed during inspection' });
    assert.equal(resolved.status, 200, JSON.stringify(resolved.body));
    assert.equal(resolved.body.data.status, 'resolved');
    const event = await one("SELECT * FROM complaint_status_history WHERE complaint_id = $1 AND event = 'status_overridden' ORDER BY id DESC LIMIT 1", [id]);
    assert.equal(event.from_status, 'submitted');
    assert.equal(event.to_status, 'resolved');

    const reopened = await post('super', `/api/super-admin/complaints/${id}/override`, { status: 'reopened', reason: 'The fan failed again' });
    assert.equal(reopened.status, 200, JSON.stringify(reopened.body));
    assert.equal((await one('SELECT count(*)::int AS n FROM complaint_reopens WHERE complaint_id = $1', [id])).n, 1);
    assert.equal((await post('super', `/api/super-admin/complaints/${id}/override`, { status: 'reopened', reason: 'Again, the same' })).status, 409);
  });
});

describe('handing over the role', () => {
  it('needs the current password and moves the role to an active admin', async () => {
    const wrong = await post('super', '/api/super-admin/transfer', { userId: ids.admin1, currentPassword: 'not-my-password1' });
    assert.equal(wrong.status, 422);
    const student = await userId('s.register_number', '22CSE1001');
    assert.equal((await post('super', '/api/super-admin/transfer', { userId: student, currentPassword: 'Super@2026x' })).status, 422);

    const res = await post('super', '/api/super-admin/transfer', { userId: ids.admin1, currentPassword: 'Super@2026x' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.data.isSuperAdmin, true);
    assert.equal((await get('super', '/api/super-admin/overview')).status, 403, 'the former super admin is a regular admin now');
    assert.equal((await get('admin', '/api/super-admin/overview')).status, 200);
    assert.equal((await one('SELECT count(*)::int AS n FROM admins WHERE is_super_admin')).n, 1);
  });
});
