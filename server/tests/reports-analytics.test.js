import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { closePool, pool } from '../src/config/db.js';
import { testOutbox } from '../src/integrations/email/index.js';
import { fileExists } from '../src/integrations/storage/index.js';
import { resolvePeriod } from '../src/modules/analytics/analytics.filters.js';
import {
  computeNextRun, periodFor, processDeliveryQueue, processReportQueue, purgeExpiredReports, runDueSchedules,
} from '../src/modules/analytics/analytics.jobs.js';
import { reportFileName } from '../src/modules/analytics/analytics.pdf.js';
import { getPendingWork, renderPendingWorkPdf } from '../src/modules/analytics/analytics.pending.js';
import { clearAnalyticsCache, pctChange } from '../src/modules/analytics/analytics.service.js';
import { bearer, loginAs } from './helpers/fixtures.js';
import { resetTestDatabase } from './helpers/testDb.js';

const app = createApp();
const api = {
  get: (token, url) => request(app).get(url).set(bearer(token)),
  post: (token, url, body = {}) => request(app).post(url).set(bearer(token)).send(body),
  patch: (token, url, body = {}) => request(app).patch(url).set(bearer(token)).send(body),
  del: (token, url) => request(app).delete(url).set(bearer(token)),
};
let admin, student, staff, wardenNgh, wardenAbh;
let resolvedId, openId, categories;

before(async () => {
  await resetTestDatabase();
  admin = await loginAs(app, 'admin1@example.com', 'Admin@12345');
  await api.post(admin, '/api/auth/change-password', { currentPassword: 'Admin@12345', newPassword: 'Reports@2026' });
  admin = await loginAs(app, 'admin1@example.com', 'Reports@2026');
  student = await loginAs(app, '22CSE1001');
  staff = await loginAs(app, 'STF-E01');
  wardenNgh = await loginAs(app, 'WRD-NGH');
  wardenAbh = await loginAs(app, 'WRD-ABH');

  categories = (await api.get(student, '/api/student/complaint-options')).body.data.categories;
  const electrical = categories.find((c) => c.name === 'Electrical');
  const plumbing = categories.find((c) => c.name === 'Plumbing');
  const raise = (cat, priority) =>
    request(app).post('/api/student/complaints').set(bearer(student))
      .field('categoryId', String(cat.id)).field('problemId', String(cat.problems[0].id)).field('priority', priority).field('description', 'Analytics test');
  resolvedId = (await raise(electrical, 'high')).body.data.id;
  openId = (await raise(plumbing, 'low')).body.data.id;

  const staffId = (await pool.query(`SELECT user_id FROM maintenance_staff WHERE staff_code = 'STF-E01'`)).rows[0].user_id;
  const assigned = await api.post(admin, `/api/admin/complaints/${resolvedId}/assign`, { staffId });
  assert.equal(assigned.status, 200, JSON.stringify(assigned.body));
  await api.post(staff, `/api/staff/complaints/${resolvedId}/accept`);
  await api.post(staff, `/api/staff/complaints/${resolvedId}/start`);
  await request(app).post(`/api/staff/complaints/${resolvedId}/complete`).set(bearer(staff)).field('note', 'Done');
  assert.equal((await api.post(admin, `/api/admin/complaints/${resolvedId}/approve`)).body.data.status, 'resolved');
  await api.post(student, `/api/student/complaints/${resolvedId}/feedback`, { rating: 4, comments: 'Good work.' });
  clearAnalyticsCache();
});
after(closePool);

describe('Analytics calculations', () => {
  it('dashboard KPIs come from real records with documented formulas', async () => {
    const res = await api.get(admin, '/api/reports/dashboard?preset=today');
    assert.equal(res.status, 200);
    const k = Object.fromEntries(res.body.data.kpis.map((x) => [x.key, x]));
    assert.equal(res.body.data.kpis.length, 15);
    assert.equal(k.total.value, 2);
    assert.equal(k.resolved.value, 1);
    assert.equal(k.resolution_rate.value, 50); // 1 resolved ÷ 2 eligible
    assert.equal(k.satisfaction.value, 4);
    assert.ok(k.avg_resolution_hours.value >= 0);
    assert.ok(k.avg_response_hours.value >= 0);
    assert.equal(k.total.previous, 0);
    assert.equal(k.total.change, null, 'no misleading % when the previous period is empty');
    assert.equal(k.students.previous, null);
    assert.equal(res.body.data.trend.granularity, 'day');
    assert.equal(res.body.data.status.reduce((s, r) => s + r.value, 0), 2);
    assert.equal(res.body.data.ratings.find((r) => r.rating === 4).value, 1);
  });

  it('filters apply consistently (category, priority, hostel)', async () => {
    const electrical = categories.find((c) => c.name === 'Electrical');
    const byCat = (await api.get(admin, `/api/reports/dashboard?preset=today&categoryId=${electrical.id}`)).body.data;
    assert.equal(byCat.summary.total, 1);
    const low = (await api.get(admin, '/api/reports/complaints?preset=today&priority=low')).body;
    assert.equal(low.meta.total, 1);
    assert.equal(low.data.items[0].id, openId);
    const otherHostel = (await pool.query(`SELECT id FROM hostels WHERE code = 'ABH'`)).rows[0].id;
    assert.equal((await api.get(admin, `/api/reports/dashboard?preset=today&hostelId=${otherHostel}&fresh=1`)).body.data.summary.total, 0);
  });

  it('percentage change handles zero and missing values', () => {
    assert.equal(pctChange(10, 0), null);
    assert.equal(pctChange(null, 5), null);
    assert.equal(pctChange(15, 10), 50);
    assert.equal(pctChange(5, 10), -50);
  });

  it('complaint report pages, sorts and searches on the server', async () => {
    const ticket = (await pool.query('SELECT ticket_id FROM complaints WHERE id = $1', [resolvedId])).rows[0].ticket_id;
    const res = await api.get(admin, `/api/reports/complaints?preset=today&search=${ticket}&sort=priority&pageSize=1`);
    assert.equal(res.body.meta.total, 1);
    assert.equal(res.body.data.items[0].staff_name, 'Ravi Kumar');
    assert.equal(res.body.data.items[0].rating, 4);
    assert.ok(res.body.data.summary);
    const csv = await api.get(admin, '/api/reports/complaints/export?preset=today');
    assert.match(csv.headers['content-type'], /text\/csv/);
    assert.match(csv.text, /Ticket,Student/);
  });

  it('hostel report drills down from hostel to room', async () => {
    const hostels = (await api.get(admin, '/api/reports/hostels?preset=today')).body.data;
    assert.equal(hostels.items.length, 1);
    assert.equal(hostels.items[0].total, 2);
    assert.ok('per_100_residents' in hostels.items[0]);
    const rooms = (await api.get(admin, `/api/reports/hostels?preset=today&level=room&hostelId=${hostels.items[0].id}`)).body.data;
    assert.equal(rooms.level, 'room');
    assert.equal(rooms.items.reduce((s, r) => s + r.total, 0), 2);
  });

  it('maintenance, staff and feedback reports', async () => {
    const m = (await api.get(admin, '/api/reports/maintenance?preset=today')).body.data;
    assert.equal(m.totals.total, 2);
    assert.equal(m.monthly.length, 12);
    const s = (await api.get(admin, '/api/reports/staff?preset=today')).body.data;
    assert.equal(s.items.length, 1);
    assert.equal(s.items[0].completed, 1);
    assert.equal(s.items[0].completion_rate, 100);
    assert.equal(s.items[0].satisfaction, 4);
    const f = (await api.get(admin, '/api/reports/feedback?preset=today')).body.data;
    assert.equal(f.summary.total, 1);
    assert.equal(f.summary.response_rate, 100);
    assert.ok(!JSON.stringify(f).includes('Priya'), 'feedback never exposes the student name');
  });
});

describe('Access control', () => {
  it('students and anonymous users are refused', async () => {
    assert.equal((await api.get(student, '/api/reports/dashboard')).status, 403);
    assert.equal((await request(app).get('/api/reports/dashboard')).status, 401);
  });

  it('maintenance staff see only their own performance', async () => {
    assert.equal((await api.get(staff, '/api/reports/dashboard')).status, 403);
    const own = (await api.get(staff, '/api/reports/staff?preset=today')).body.data;
    assert.equal(own.items.length, 1);
    assert.equal(own.items[0].staff_code, 'STF-E01');
  });

  it('wardens see only their hostels', async () => {
    assert.equal((await api.get(wardenNgh, '/api/reports/dashboard?preset=today')).body.data.summary.total, 2);
    assert.equal((await api.get(wardenAbh, '/api/reports/dashboard?preset=today')).body.data.summary.total, 0);
  });

  it('admin-only endpoints refuse other roles', async () => {
    assert.equal((await api.get(wardenNgh, '/api/reports/schedules')).status, 403);
    assert.equal((await api.get(wardenNgh, '/api/reports/delivery-logs')).status, 403);
    assert.equal((await api.post(wardenNgh, '/api/reports/email/test', { to: 'admin1@example.com' })).status, 403);
  });
});

describe('PDF generation, history and email', () => {
  let reportId;

  it('generates a management PDF in the background and records it', async () => {
    const res = await api.post(admin, '/api/reports/generate', { reportType: 'management', filters: { preset: 'today' } });
    assert.equal(res.status, 201);
    reportId = res.body.data.id;
    assert.deepEqual(await processReportQueue(), { generated: 1, failed: 0 });
    const row = (await pool.query('SELECT * FROM generated_reports WHERE id = $1', [reportId])).rows[0];
    assert.equal(row.status, 'generated');
    assert.ok(await fileExists(row.file_path));
    assert.match(row.file_name, /^DSU_Management_Report_\d{4}-\d{2}-\d{2}_to_\d{4}-\d{2}-\d{2}\.pdf$/);
    assert.equal(row.summary_data.total, 2);
    const pdf = await api.get(admin, `/api/reports/${reportId}/download`).buffer(true).parse((r, cb) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => cb(null, Buffer.concat(chunks)));
    });
    assert.equal(pdf.status, 200);
    assert.equal(pdf.body.subarray(0, 5).toString(), '%PDF-');
    assert.ok(pdf.body.length > 10_000, 'cover, charts and tables are rendered');
  });

  it('every report type renders, including an empty period', async () => {
    // Every type the API accepts (REPORT_TYPES) must also be allowed by the database (migration 015 added 'students').
    for (const reportType of ['dashboard', 'complaints', 'hostels', 'maintenance', 'staff', 'feedback', 'students']) {
      const res = await api.post(admin, '/api/reports/generate', { reportType, filters: { preset: 'custom', from: '2020-02-01', to: '2020-02-29' } });
      assert.ok(res.status < 300, `${reportType}: ${res.status} ${JSON.stringify(res.body?.error)}`);
    }
    const result = await processReportQueue({ limit: 10 });
    assert.deepEqual(result, { generated: 7, failed: 0 });
  });

  it('a student summary report can be scheduled', async () => {
    const res = await api.post(admin, '/api/reports/schedules', { name: 'Student summary weekly', frequency: 'weekly', reportType: 'students' });
    assert.equal(res.status, 201, JSON.stringify(res.body?.error));
    await api.del(admin, `/api/reports/schedules/${res.body.data.id}`);
  });

  it('other users cannot see or download someone else’s report', async () => {
    assert.equal((await api.get(wardenNgh, `/api/reports/${reportId}/download`)).status, 404);
    const own = await api.post(wardenNgh, '/api/reports/generate', { reportType: 'hostels', filters: { preset: 'today' }, recipients: { to: ['admin2@example.com'] } });
    assert.equal(own.status, 201);
    const history = (await api.get(wardenNgh, '/api/reports/history')).body.data;
    assert.deepEqual(history.map((r) => r.id), [own.body.data.id]);
    assert.deepEqual(history[0].recipients.to, [], 'only admins can email reports');
  });

  it('rejects unauthorised recipients and emails authorised ones once', async () => {
    const bad = await api.post(admin, `/api/reports/${reportId}/send`, { recipients: { to: ['stranger@gmail.com'] } });
    assert.equal(bad.status, 422);
    const ok = await api.post(admin, `/api/reports/${reportId}/send`, { recipients: { to: ['admin2@example.com'], cc: ['admin3@example.com'], bcc: ['admin2@example.com'] } });
    assert.equal(ok.body.data.queued, 2, 'a duplicate address is sent once');
    const before = testOutbox.length;
    const sent = await processDeliveryQueue();
    assert.equal(sent.accepted, 2);
    const mail = testOutbox.slice(before)[0];
    assert.match(mail.subject, /^DSU Hostel360 \| Complete Management Report \| /);
    assert.match(mail.text, /^Dear Management Team,/);
    assert.match(mail.text, /- Total complaints: 2/);
    assert.match(mail.html, /<table/);
    assert.equal(mail.attachments[0].contentType, 'application/pdf');
    assert.equal((await processDeliveryQueue()).accepted, 0, 'nothing is sent twice');

    // A test email carries the full PDF report too (it used to arrive without it).
    const schedule = (await api.get(admin, '/api/reports/schedules')).body.data[0];
    const beforeTest = testOutbox.length;
    const test = await api.post(admin, '/api/reports/email/test', { to: 'admin2@example.com', scheduleId: schedule.id });
    assert.equal(test.status, 200, JSON.stringify(test.body));
    const testMail = testOutbox.slice(beforeTest)[0];
    assert.match(testMail.subject, /^\[TEST\] /);
    assert.equal(testMail.attachments.length, 1);
    assert.equal(testMail.attachments[0].contentType, 'application/pdf');
    assert.match(testMail.attachments[0].filename, /_TEST\.pdf$/);
    assert.equal(testMail.attachments[0].content.subarray(0, 5).toString(), '%PDF-');

    // "This month so far": the current month from the 1st up to today, named as such.
    const beforeCurrent = testOutbox.length;
    const current = await api.post(admin, '/api/reports/email/test', { to: 'admin2@example.com', scheduleId: schedule.id, period: 'current' });
    assert.equal(current.status, 200, JSON.stringify(current.body));
    const currentMail = testOutbox.slice(beforeCurrent)[0];
    assert.match(currentMail.attachments[0].filename, /_to_date_TEST\.pdf$/);
    assert.equal((await api.post(admin, '/api/reports/email/test', { to: 'admin2@example.com', scheduleId: schedule.id, period: 'next' })).status, 422);
    const preview = await api.get(admin, `/api/reports/schedules/${schedule.id}/preview?period=current&download=1`);
    assert.equal(preview.status, 200);
    assert.match(preview.headers['content-disposition'], /_to_date_PREVIEW\.pdf/);
    assert.equal((await pool.query('SELECT status FROM generated_reports WHERE id = $1', [reportId])).rows[0].status, 'sent');
  });

  it('failed emails back off, end as failed, and can be retried safely', async () => {
    await api.post(admin, `/api/reports/${reportId}/send`, { recipients: { to: ['admin2@example.com'] } });
    // Simulate a failure: the stored PDF is temporarily unreadable.
    const { file_path: filePath } = (await pool.query('SELECT file_path FROM generated_reports WHERE id = $1', [reportId])).rows[0];
    await pool.query(`UPDATE generated_reports SET file_path = 'reports/missing/file.pdf' WHERE id = $1`, [reportId]);
    try {
      for (let i = 0; i < 5; i += 1) {
        await pool.query(`UPDATE report_delivery_logs SET next_attempt_at = now() WHERE delivery_status = 'pending'`);
        await processDeliveryQueue();
      }
    } finally {
      await pool.query('UPDATE generated_reports SET file_path = $2 WHERE id = $1', [reportId, filePath]);
    }
    const log = (await pool.query(`SELECT * FROM report_delivery_logs WHERE report_id = $1 ORDER BY batch DESC LIMIT 1`, [reportId])).rows[0];
    assert.equal(log.delivery_status, 'failed');
    assert.equal(log.attempt_count, 5);
    assert.match(log.error_message, /ENOENT|no such file/);
    assert.equal((await pool.query('SELECT status FROM generated_reports WHERE id = $1', [reportId])).rows[0].status, 'failed');
    const retry = await api.post(admin, `/api/reports/${reportId}/retry`);
    assert.equal(retry.body.data.retried, 'delivery');
    assert.equal((await processDeliveryQueue()).accepted, 1);
    assert.equal((await pool.query('SELECT status FROM generated_reports WHERE id = $1', [reportId])).rows[0].status, 'sent');
    const logs = (await api.get(admin, `/api/reports/delivery-logs?reportId=${reportId}`)).body;
    assert.ok(logs.meta.total >= 3);
  });

  it('recovers a generation that crashed mid-way', async () => {
    const { rows } = await pool.query(
      `INSERT INTO generated_reports (report_type, trigger, title, period_start, period_end, filters, status, locked_at)
       VALUES ('dashboard', 'manual', 'Crashed', current_date, current_date, '{"preset":"today"}', 'generating', now() - interval '1 hour') RETURNING id`,
    );
    await processReportQueue();
    assert.equal((await pool.query('SELECT status FROM generated_reports WHERE id = $1', [rows[0].id])).rows[0].status, 'generated');
  });

  it('report audit log is append-only', async () => {
    const { rows } = await pool.query(`SELECT action FROM report_audit_logs WHERE report_id = $1`, [reportId]);
    assert.ok(rows.some((r) => r.action === 'report.downloaded'));
    await assert.rejects(pool.query('UPDATE report_audit_logs SET action = $1', ['x.y']), /append-only/);
  });

  it('expired reports are purged with their files', async () => {
    const row = (await pool.query('SELECT file_path FROM generated_reports WHERE id = $1', [reportId])).rows[0];
    await pool.query(`UPDATE generated_reports SET expires_at = now() - interval '1 day' WHERE id = $1`, [reportId]);
    assert.ok((await purgeExpiredReports()).purged >= 1);
    assert.equal(await fileExists(row.file_path), false);
  });
});

describe('Schedules', () => {
  let weekly;

  it('ships three disabled default schedules', async () => {
    const list = (await api.get(admin, '/api/reports/schedules')).body.data;
    assert.deepEqual(list.map((s) => [s.frequency, s.enabled]), [['weekly', false], ['monthly', false], ['yearly', false]]);
    weekly = list[0];
  });

  it('cannot be enabled without recipients, then computes the next run', async () => {
    assert.equal((await api.patch(admin, `/api/reports/schedules/${weekly.id}`, { enabled: true })).status, 422);
    const res = await api.patch(admin, `/api/reports/schedules/${weekly.id}`, { enabled: true, recipients: { to: ['admin2@example.com'] } });
    assert.equal(res.status, 200);
    assert.ok(new Date(res.body.data.nextRunAt) > new Date());
  });

  it('never enqueues the same period twice, and catches up after downtime', async () => {
    await pool.query(`UPDATE report_schedules SET next_run_at = now() - interval '15 days' WHERE id = $1`, [weekly.id]);
    const first = await runDueSchedules();
    assert.equal(first.queued, 3, 'missed occurrences are caught up');
    await pool.query(`UPDATE report_schedules SET next_run_at = now() - interval '15 days' WHERE id = $1`, [weekly.id]);
    const again = await runDueSchedules();
    assert.equal(again.queued, 0);
    assert.equal(again.duplicates, 3);
    const next = (await pool.query('SELECT next_run_at FROM report_schedules WHERE id = $1', [weekly.id])).rows[0].next_run_at;
    assert.ok(next > new Date());
    const result = await processReportQueue({ limit: 10 });
    assert.equal(result.failed, 0);
  });

  it('monthly emails attach a second PDF with only the pending work, overdue by category', async () => {
    // The open plumbing complaint is two days past its due time; the electrical one is resolved.
    await pool.query(`UPDATE complaints SET due_at = now() - interval '2 days' WHERE id = $1`, [openId]);
    const snapshot = await getPendingWork();
    assert.deepEqual(snapshot.totals, { pending: 1, overdue: 1, notDue: 0, overduePct: 100 });
    assert.deepEqual(snapshot.byCategory.map((c) => [c.name, c.pending, c.overdue, c.d1to3]), [['Plumbing', 1, 1, 1]]);
    assert.deepEqual(snapshot.items.map((i) => i.category), ['Plumbing'], 'resolved complaints are left out');
    assert.equal((await renderPendingWorkPdf(snapshot)).subarray(0, 5).toString(), '%PDF-');
    assert.equal((await renderPendingWorkPdf(await getPendingWork({ filters: { categoryId: categories.find((c) => c.name === 'Electrical').id } }))).subarray(0, 5).toString(), '%PDF-', 'an empty snapshot renders too');

    const monthly = (await api.get(admin, '/api/reports/schedules')).body.data.find((s) => s.frequency === 'monthly');
    await api.patch(admin, `/api/reports/schedules/${monthly.id}`, { enabled: true, recipients: { to: ['admin2@example.com'] } });
    await pool.query(`UPDATE report_schedules SET next_run_at = now() - interval '1 minute' WHERE id = $1`, [monthly.id]);
    assert.equal((await runDueSchedules()).queued, 1);
    assert.equal((await processReportQueue()).failed, 0);
    const before = testOutbox.length;
    await processDeliveryQueue({ limit: 50 }); // also sends the weekly reports queued by the previous test
    const sent = testOutbox.slice(before);
    const mail = sent.find((m) => /^DSU_Monthly_Report_/.test(m.attachments[0].filename));
    assert.ok(mail, 'the monthly report was emailed');
    assert.ok(sent.filter((m) => m !== mail).every((m) => m.attachments.length === 1), 'weekly emails have no pending-work PDF');
    assert.match(mail.attachments[1].filename, /^DSU_Pending_Work_as_of_\d{4}-\d{2}-\d{2}\.pdf$/);
    assert.equal(mail.attachments[1].content.subarray(0, 5).toString(), '%PDF-');
    assert.match(mail.text, /pending work only: 1 open complaint\(s\), 1 of them overdue/);

    const history = (await api.get(admin, '/api/reports/history')).body.data.find((r) => r.frequency === 'monthly');
    assert.equal(history.summary.pendingWork.totals.overdue, 1);
    assert.equal(history.summary.pendingWork.items, undefined, 'the complaint list is not sent to the browser');

    // Weekly emails stay as they were; a monthly test email carries both PDFs.
    const weeklyRow = (await pool.query(`SELECT summary_data FROM generated_reports WHERE frequency = 'weekly' LIMIT 1`)).rows[0];
    assert.equal(weeklyRow.summary_data.pendingWork, undefined);
    const beforeTest = testOutbox.length;
    assert.equal((await api.post(admin, '/api/reports/email/test', { to: 'admin2@example.com', scheduleId: monthly.id })).status, 200);
    assert.deepEqual(testOutbox.slice(beforeTest)[0].attachments.map((a) => /Pending_Work/.test(a.filename)), [false, true]);
  });
});

describe('Calendar rules (Asia/Kolkata)', () => {
  const ist = (iso) => new Date(`${iso}+05:30`);

  it('weekly reports cover the previous Monday–Sunday week', () => {
    assert.deepEqual(periodFor('weekly', ist('2026-11-30T08:00:00')), { start: '2026-11-23', end: '2026-11-29' });
    assert.deepEqual(periodFor('weekly', ist('2027-01-04T08:00:00')), { start: '2026-12-28', end: '2027-01-03' });
    assert.deepEqual(periodFor('monthly', ist('2026-12-10T08:00:00'), 'Asia/Kolkata', 'current'), { start: '2026-12-01', end: '2026-12-10' });
    assert.deepEqual(periodFor('weekly', ist('2026-12-10T08:00:00'), 'Asia/Kolkata', 'current'), { start: '2026-12-07', end: '2026-12-10' });
    assert.deepEqual(periodFor('yearly', ist('2026-12-10T08:00:00'), 'Asia/Kolkata', 'current'), { start: '2026-01-01', end: '2026-12-10' });
  });

  it('monthly and yearly reports cover the previous calendar month / year, including leap years', () => {
    assert.deepEqual(periodFor('monthly', ist('2027-01-01T08:00:00')), { start: '2026-12-01', end: '2026-12-31' });
    assert.deepEqual(periodFor('monthly', ist('2028-03-01T08:00:00')), { start: '2028-02-01', end: '2028-02-29' });
    assert.deepEqual(periodFor('yearly', ist('2027-01-01T08:00:00')), { start: '2026-01-01', end: '2026-12-31' });
  });

  it('next run is the configured local time', () => {
    const weekly = { frequency: 'weekly', schedule_config: { dayOfWeek: 1, hour: 8, minute: 0 }, timezone: 'Asia/Kolkata' };
    assert.equal(computeNextRun(weekly, ist('2026-12-06T12:00:00')).toISOString(), '2026-12-07T02:30:00.000Z');
    const monthly = { frequency: 'monthly', schedule_config: { dayOfMonth: 1, hour: 8 }, timezone: 'Asia/Kolkata' };
    assert.equal(computeNextRun(monthly, ist('2026-12-15T00:00:00')).toISOString(), '2027-01-01T02:30:00.000Z');
    const yearly = { frequency: 'yearly', schedule_config: { month: 1, dayOfMonth: 1, hour: 8 }, timezone: 'Asia/Kolkata' };
    assert.equal(computeNextRun(yearly, ist('2027-01-01T08:00:00')).toISOString(), '2028-01-01T02:30:00.000Z');
  });

  it('presets resolve across year boundaries', () => {
    assert.deepEqual(resolvePeriod({ preset: 'last_month' }, '2027-01-05'), { start: '2026-12-01', end: '2026-12-31' });
    assert.deepEqual(resolvePeriod({ preset: 'last_week' }, '2027-01-01'), { start: '2026-12-21', end: '2026-12-27' });
    assert.deepEqual(resolvePeriod({ preset: 'last_year' }, '2028-02-29'), { start: '2027-01-01', end: '2027-12-31' });
  });

  it('file names follow the agreed pattern', () => {
    assert.equal(reportFileName('weekly', 'management', { start: '2026-11-23', end: '2026-11-29' }), 'DSU_Weekly_Report_2026-11-23_to_2026-11-29.pdf');
    assert.equal(reportFileName('monthly', 'management', { start: '2026-11-01', end: '2026-11-30' }), 'DSU_Monthly_Report_November_2026.pdf');
    assert.equal(reportFileName('yearly', 'management', { start: '2026-01-01', end: '2026-12-31' }), 'DSU_Yearly_Report_2026.pdf');
  });
});
