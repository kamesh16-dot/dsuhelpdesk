import PDFDocument from 'pdfkit';
import { pool } from '../../config/db.js';
import { env } from '../../config/env.js';
import { PRIORITY_LABELS, SQL, STATUS_LABELS } from '../../constants/complaints.js';
import { formatInstitutionDate, formatInstitutionDateTime, zonedIsoDate } from '../../utils/time.js';
import { COMPLAINT_FROM, complaintWhere, params } from './analytics.filters.js';
import { hbars, heading, SERIES, subheading, table } from './analytics.pdf.js';

/**
 * Pending work report: a snapshot of every complaint that is still open
 * (not resolved, verified, closed, rejected or cancelled) at the moment it is
 * taken, whatever month it was raised in, grouped by category with its overdue
 * complaints (still open and past the SLA due time).
 *
 * It goes with the monthly emails as a second PDF. The snapshot is stored with
 * the report when it is generated, so a retried or late email shows the same
 * figures as the first one.
 */

const MAX_ITEMS = 1500;
const AGING = [
  { key: 'upTo1d', label: 'Up to 1 day', maxHours: 24 },
  { key: 'd1to3', label: '1–3 days', maxHours: 72 },
  { key: 'd3to7', label: '3–7 days', maxHours: 168 },
  { key: 'over7d', label: 'Over 7 days', maxHours: Infinity },
];
const pct = (num, den) => (den ? Math.round((num / den) * 1000) / 10 : null);

/**
 * @param {object} [opts]
 * @param {object} [opts.scope]    analytics data scope (default: everything)
 * @param {object} [opts.filters]  analytics dimension filters (hostel, block, category, priority, staff); dates and status are ignored
 * @param {Date}   [opts.asOf]     snapshot time (default now)
 */
export async function getPendingWork({ scope = { all: true, role: 'admin' }, filters = {}, asOf = new Date() } = {}) {
  const p = params();
  const { hostelId, blockId, floorId, roomId, categoryId, priority, staffId } = filters;
  const where = complaintWhere({ hostelId, blockId, floorId, roomId, categoryId, priority, staffId }, scope, p.add);
  const now = `${p.add(asOf.toISOString())}::timestamptz`;
  const { rows } = await pool.query(
    `SELECT c.ticket_id, c.category_name, COALESCE(c.custom_problem, c.problem_title) AS problem,
            c.status::text AS status, c.priority::text AS priority, c.created_at, c.due_at,
            h.code AS hostel_code, b.name AS block_name, r.room_number, sf.full_name AS staff_name,
            CASE WHEN c.due_at < ${now} THEN round((extract(epoch FROM ${now} - c.due_at) / 3600)::numeric, 1)::float END AS overdue_hours
       FROM ${COMPLAINT_FROM}
       LEFT JOIN LATERAL (
         SELECT u.full_name FROM complaint_assignments ca JOIN users u ON u.id = ca.staff_id
          WHERE ca.complaint_id = c.id AND ca.ended_at IS NULL ORDER BY ca.assigned_at DESC LIMIT 1
       ) sf ON TRUE
      WHERE ${where} AND c.status NOT IN ${SQL.TERMINAL} AND c.created_at <= ${now}
      ORDER BY c.category_name, (c.due_at < ${now}) DESC NULLS LAST, c.due_at ASC NULLS LAST, c.id`,
    p.values,
  );

  const categories = new Map();
  for (const row of rows) {
    const name = row.category_name || 'Uncategorised';
    if (!categories.has(name)) {
      categories.set(name, { name, pending: 0, overdue: 0, notDue: 0, longestOverdueHours: null, ...Object.fromEntries(AGING.map((a) => [a.key, 0])) });
    }
    const cat = categories.get(name);
    cat.pending += 1;
    if (row.overdue_hours === null) {
      cat.notDue += 1;
      continue;
    }
    cat.overdue += 1;
    cat[AGING.find((a) => row.overdue_hours <= a.maxHours).key] += 1;
    cat.longestOverdueHours = Math.max(cat.longestOverdueHours ?? 0, row.overdue_hours);
  }
  const byCategory = [...categories.values()]
    .map((cat) => ({ ...cat, overduePct: pct(cat.overdue, cat.pending) }))
    .sort((a, b) => b.overdue - a.overdue || b.pending - a.pending || a.name.localeCompare(b.name));

  const pending = rows.length;
  const overdue = byCategory.reduce((sum, cat) => sum + cat.overdue, 0);
  return {
    asOf: asOf.toISOString(),
    timezone: env.APP_TIMEZONE,
    totals: { pending, overdue, notDue: pending - overdue, overduePct: pct(overdue, pending) },
    byCategory,
    items: rows.slice(0, MAX_ITEMS).map((row) => ({
      ticket: row.ticket_id,
      category: row.category_name || 'Uncategorised',
      problem: row.problem,
      location: [row.hostel_code, row.block_name, row.room_number].filter(Boolean).join(' · '),
      status: row.status,
      priority: row.priority,
      staff: row.staff_name,
      createdAt: row.created_at,
      dueAt: row.due_at,
      overdueHours: row.overdue_hours,
    })),
    omitted: Math.max(0, rows.length - MAX_ITEMS),
  };
}

export const pendingWorkFileName = (snapshot) => `DSU_Pending_Work_as_of_${zonedIsoDate(new Date(snapshot.asOf), snapshot.timezone)}.pdf`;

const duration = (h) => (h === null || h === undefined ? '—' : h < 24 ? `${Math.max(1, Math.round(h))} h` : `${Math.round((h / 24) * 10) / 10} d`);

// ─── PDF ────────────────────────────────────────────────────────────────────

const M = 50;
const W = 595.28 - M * 2;
const INK = '#191919';
const MUTED = '#666666';
const BRAND = '#3538cd';
const OVERDUE = '#dc3c3d';

/**
 * A4 PDF with only the pending work: summary, overdue by category (with how
 * long they have been overdue), and the open complaints of each category.
 *
 * @param {object} snapshot  from getPendingWork()
 * @param {{ scopeText?: string, periodText?: string }} [meta]
 * @returns {Promise<Buffer>}
 */
export function renderPendingWorkPdf(snapshot, { scopeText = 'All hostels and categories', periodText } = {}) {
  const title = 'Pending Work & Overdue Report';
  const asOf = formatInstitutionDateTime(snapshot.asOf, snapshot.timezone);
  const doc = new PDFDocument({ size: 'A4', margin: M, bufferPages: true, info: { Title: title, Author: 'DSU Hostel360', Subject: `Open complaints as of ${asOf}` } });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c));
  const done = new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  // Title band
  doc.rect(0, 0, doc.page.width, 92).fill(BRAND);
  doc.font('Helvetica').fontSize(9).fillColor('#e0e7ff').text('Dhanalakshmi Srinivasan University · DSU Hostel360', M, 20, { width: W });
  doc.font('Helvetica-Bold').fontSize(19).fillColor('#ffffff').text(title, M, 34, { width: W });
  doc.font('Helvetica').fontSize(9.5).fillColor('#e0e7ff').text(`Open complaints as of ${asOf} (${snapshot.timezone})`, M, 62, { width: W });
  doc.y = 108;
  doc.font('Helvetica').fontSize(9).fillColor(MUTED)
    .text(`Scope: ${scopeText}${periodText ? `   ·   Sent with the report for ${periodText}` : ''}`, M, doc.y, { width: W });
  doc.text('Only complaints still open are included, whenever they were raised. Overdue = open and past its SLA due time.', M, doc.y + 2, { width: W });
  doc.y += 12;

  // Summary tiles
  const t = snapshot.totals;
  const tiles = [
    ['Pending complaints', t.pending, INK],
    ['Overdue', t.overdue, t.overdue ? OVERDUE : INK],
    ['Overdue share', t.overduePct === null ? '—' : `${t.overduePct}%`, INK],
    ['Within SLA', t.notDue, INK],
  ];
  const tileW = W / 4;
  const top = doc.y;
  tiles.forEach(([label, value, colour], i) => {
    const x = M + i * tileW;
    doc.roundedRect(x + 2, top, tileW - 6, 44, 6).fill('#eef0fb');
    doc.font('Helvetica').fontSize(8).fillColor(MUTED).text(label, x + 10, top + 7, { width: tileW - 20, lineBreak: false });
    doc.font('Helvetica-Bold').fontSize(16).fillColor(colour).text(String(value), x + 10, top + 20, { width: tileW - 20, lineBreak: false });
  });
  doc.y = top + 56;
  doc.x = M;

  if (!t.pending) {
    heading(doc, 'No pending work');
    doc.font('Helvetica').fontSize(10).fillColor(INK).text('Every complaint in scope is resolved, closed, rejected or cancelled.', M, doc.y, { width: W });
    return finish(doc, title, asOf, done);
  }

  heading(doc, 'Overdue by category', 'Open complaints per category, and how long the overdue ones are past their due time');
  const sum = (key) => snapshot.byCategory.reduce((acc, cat) => acc + cat[key], 0);
  const totalRow = {
    name: 'Total', pending: t.pending, overdue: t.overdue, overduePct: t.overduePct,
    ...Object.fromEntries(AGING.map((a) => [a.key, sum(a.key)])),
    longestOverdueHours: snapshot.byCategory.reduce((max, cat) => Math.max(max, cat.longestOverdueHours ?? 0), 0) || null,
  };
  table(doc, [
    { label: 'Category', width: 0.22, get: (r) => r.name },
    { label: 'Pending', width: 0.09, align: 'right', get: (r) => r.pending },
    { label: 'Overdue', width: 0.09, align: 'right', get: (r) => r.overdue },
    { label: 'Overdue %', width: 0.1, align: 'right', get: (r) => (r.overduePct === null ? '—' : `${r.overduePct}%`) },
    ...AGING.map((a) => ({ label: a.label, width: 0.1, align: 'right', get: (r) => r[a.key] })),
    { label: 'Longest', width: 0.1, align: 'right', get: (r) => duration(r.longestOverdueHours) },
  ], [...snapshot.byCategory, totalRow], { fontSize: 8 });

  hbars(doc, 'Overdue complaints by category', snapshot.byCategory.filter((c) => c.overdue).map((c) => ({ label: c.name, value: c.overdue })), { color: OVERDUE, max: 12 });
  hbars(doc, 'Pending complaints by category', [...snapshot.byCategory].sort((a, b) => b.pending - a.pending).map((c) => ({ label: c.name, value: c.pending })), { color: SERIES[0], max: 12 });

  doc.addPage();
  heading(doc, 'Pending complaints by category', 'Overdue first (longest overdue at the top), then those still within their SLA');
  const items = new Map();
  for (const item of snapshot.items) {
    if (!items.has(item.category)) items.set(item.category, []);
    items.get(item.category).push(item);
  }
  for (const cat of snapshot.byCategory) {
    const list = (items.get(cat.name) ?? []).sort((a, b) => (b.overdueHours ?? -1) - (a.overdueHours ?? -1));
    if (!list.length) continue;
    subheading(doc, `${cat.name}  —  ${cat.pending} pending · ${cat.overdue} overdue`);
    table(doc, [
      { label: 'Ticket', width: 0.14, get: (r) => r.ticket },
      { label: 'Location', width: 0.16, get: (r) => r.location },
      { label: 'Problem', width: 0.14, get: (r) => r.problem },
      { label: 'Status', width: 0.15, get: (r) => STATUS_LABELS[r.status] ?? r.status },
      { label: 'Priority', width: 0.09, get: (r) => PRIORITY_LABELS[r.priority] ?? r.priority },
      { label: 'Assigned to', width: 0.11, get: (r) => r.staff ?? 'Not assigned' },
      { label: 'Due', width: 0.11, get: (r) => (r.dueAt ? formatInstitutionDate(r.dueAt, snapshot.timezone) : '—') },
      { label: 'Overdue by', width: 0.1, align: 'right', get: (r) => (r.overdueHours === null ? 'On time' : duration(r.overdueHours)) },
    ], list, { fontSize: 7 });
  }
  if (snapshot.omitted) {
    doc.font('Helvetica-Oblique').fontSize(8.5).fillColor(MUTED)
      .text(`${snapshot.omitted} more pending complaint(s) are not listed here; the category totals above include them. See the Complaints screen for the full list.`, M, doc.y, { width: W });
  }
  return finish(doc, title, asOf, done);
}

function finish(doc, title, asOf, done) {
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i += 1) {
    doc.switchToPage(i);
    const bottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.font('Helvetica').fontSize(7.5).fillColor(MUTED);
    if (i > 0) {
      doc.text(`DSU Hostel360 · ${title}`, M, 22, { width: W / 2, lineBreak: false });
      doc.text(`As of ${asOf}`, M + W / 2, 22, { width: W / 2, align: 'right', lineBreak: false });
    }
    doc.text('Confidential — for authorised university staff only', M, doc.page.height - 32, { width: W / 2, lineBreak: false });
    doc.text(`Page ${i + 1} of ${range.count}`, M + W / 2, doc.page.height - 32, { width: W / 2, align: 'right', lineBreak: false });
    doc.page.margins.bottom = bottom;
  }
  doc.end();
  return done;
}
