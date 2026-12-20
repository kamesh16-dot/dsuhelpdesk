import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { actorFrom } from '../../utils/request.js';
import { sendCreated, sendSuccess } from '../../utils/response.js';
import { pool } from '../../config/db.js';
import { ApiError } from '../../utils/ApiError.js';
import { academicHistory, allocateStudents, listRuns, previewPromotion, runPromotion } from './academic.allocation.js';
import { classDetail, createClassRange, removeClassMentor, setClassMentor } from './academic.classes.js';
import { hierarchyFor } from './academic.hierarchy.js';
import { academicOptions, academicSummary, ENTITIES, listEntries, removeEntry, saveEntry } from './academic.service.js';

const id = z.coerce.number().int().positive();
const nullableId = z.preprocess((v) => (v === '' ? null : v), id.nullable().optional());
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const sectionCode = z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{1,10}$/, 'Use 1–10 letters, digits or -');
const name = (max) => z.string({ error: 'Enter a name' }).trim().min(2, 'Enter a name').max(max);

const SCHEMAS = {
  programmes: z.object({
    schoolId: id, departmentIds: z.array(id).max(100).default([]), name: name(120),
    code: z.preprocess((v) => (v === '' ? null : v), z.string().trim().toUpperCase().regex(/^[A-Z0-9.&-]{1,20}$/, 'Use letters, digits, ., & or -').nullable().optional()),
    level: z.enum(['UG', 'PG', 'DIPLOMA', 'DOCTORAL', 'OTHER']).default('UG'), durationYears: z.coerce.number().int().min(1).max(6).default(4), isActive: z.boolean().default(true),
  }),
  'academic-years': z.object({
    label: z.string().trim().regex(/^\d{4}-\d{2}$/, 'Use the form 2026-27'), startDate: isoDate, endDate: isoDate, isCurrent: z.boolean().default(false), isActive: z.boolean().default(true),
  }).refine((v) => v.endDate > v.startDate, { path: ['endDate'], message: 'The end must be after the start' })
    .refine((v) => v.label.slice(0, 4) === v.startDate.slice(0, 4), { path: ['label'], message: 'The label must start with the start year' }),
  batches: z.object({ startYear: z.coerce.number().int().min(2000).max(2100), endYear: z.coerce.number().int().min(2001).max(2106), isActive: z.boolean().default(true) })
    .refine((v) => v.endYear > v.startYear && v.endYear - v.startYear <= 6, { path: ['endYear'], message: 'The end year must be 1–6 years after the start' }),
  sections: z.object({ code: sectionCode, isActive: z.boolean().default(true) }),
  // A class is its section (A1 … A7): the section code is required, the name defaults to it.
  classes: z.object({
    name: z.preprocess((v) => (v === '' || v === null ? undefined : v), name(120).optional()), departmentId: id, programmeId: nullableId, batchId: nullableId, academicYearId: nullableId,
    studentYear: z.coerce.number().int().min(1).max(6), section: z.string({ error: 'Enter the class (section) code' }).pipe(sectionCode), isActive: z.boolean().default(true),
  }),
};
// An edit sends the whole form; the list's on/off switch sends only isActive.
const toggle = z.object({ isActive: z.boolean() }).strict();

const entityParams = z.object({ entity: z.enum(Object.keys(ENTITIES)) });
// Schools and departments are listed here but saved through their own endpoints.
const writableParams = z.object({ entity: z.enum(Object.keys(ENTITIES).filter((key) => !ENTITIES[key].readOnly)) });
const keyParams = writableParams.extend({ key: z.string().min(1).max(20) });
const listQuery = z.object({
  q: z.string().trim().max(100).optional(), active: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).optional(), pageSize: z.coerce.number().int().min(1).max(100).optional(),
  schoolId: id.optional(), departmentId: id.optional(), programmeId: id.optional(), batchId: id.optional(), academicYearId: id.optional(),
  studentYear: z.coerce.number().int().min(1).max(6).optional(),
});
const studentRefs = z.array(z.object({ kind: z.enum(['account', 'roster']), id })).min(1, 'Choose at least one student').max(500, 'At most 500 students at a time');
const allocationSchema = z.object({ students: studentRefs, classId: id.optional(), mentorId: id.optional(), departmentId: id.optional(), removeFromClass: z.literal(true).optional() })
  .refine((v) => [v.classId, v.mentorId, v.departmentId, v.removeFromClass].filter(Boolean).length === 1, { message: 'Choose one change: a class, a mentor, a department or removal from the class', path: ['classId'] });
const promotionCriteria = z.object({
  fromYear: z.coerce.number().int().min(1).max(6), toSessionId: id,
  schoolId: id.optional(), departmentId: id.optional(), programmeId: id.optional(), batchId: id.optional(), classId: id.optional(),
});
const keyOf = (req) => {
  const { entity, key } = req.validated.params;
  if (entity === 'sections') return key.toUpperCase();
  const parsed = id.safeParse(key);
  if (!parsed.success) throw ApiError.badRequest('This record id is not valid.', 'INVALID_INPUT');
  return parsed.data;
};
const isToggle = (body) => body && typeof body === 'object' && Object.keys(body).length === 1 && 'isActive' in body;
const bodyFor = (edit) => (req, res, next) => validate({ body: edit && isToggle(req.body) ? toggle : SCHEMAS[req.validated.params.entity] })(req, res, next);

/** /api/admin/academic/… — admin only (mounted under the admin router). */
export const academicAdminRouter = Router();
academicAdminRouter.get('/academic-hierarchy', async (req, res) => sendSuccess(res, await hierarchyFor({ id: req.user.id, role: req.user.role })));
academicAdminRouter.get('/academic/options', async (_req, res) => sendSuccess(res, await academicOptions({ all: true })));
academicAdminRouter.get('/academic/summary', async (_req, res) => sendSuccess(res, await academicSummary()));
academicAdminRouter.get('/academic/runs', async (_req, res) => sendSuccess(res, await listRuns(pool)));
academicAdminRouter.get('/academic/history', validate({ query: z.object({ studentId: id.optional(), registryId: id.optional() }).refine((v) => v.studentId || v.registryId, 'Choose a student') }),
  async (req, res) => sendSuccess(res, await academicHistory(pool, req.validated.query)));
academicAdminRouter.post('/academic/allocations', validate({ body: allocationSchema }), async (req, res) => {
  sendSuccess(res, await allocateStudents(actorFrom(req), req.validated.body), { message: 'Students allocated.' });
});
academicAdminRouter.post('/academic/promotions/preview', validate({ body: promotionCriteria }), async (req, res) => sendSuccess(res, await previewPromotion(req.validated.body)));
academicAdminRouter.post('/academic/promotions', validate({ body: promotionCriteria.extend({ students: studentRefs }) }), async (req, res) => {
  sendCreated(res, await runPromotion(actorFrom(req), req.validated.body), { message: 'Promotion applied.' });
});
const classParams = z.object({ id });
const classRange = z.object({
  departmentId: id, programmeId: nullableId, batchId: nullableId, academicYearId: nullableId, studentYear: z.coerce.number().int().min(1).max(6),
  prefix: z.string().trim().toUpperCase().regex(/^[A-Z][A-Z-]{0,5}$/, 'Use 1–6 letters, e.g. A'),
  from: z.coerce.number().int().min(0).max(99), to: z.coerce.number().int().min(0).max(99),
  namePrefix: z.string().trim().max(60).optional().transform((v) => (v ? `${v} ` : '')),
}).refine((v) => v.to >= v.from && v.to - v.from < 30, { path: ['to'], message: 'Up to 30 classes, ending at or after the start' })
  .refine((v) => `${v.prefix}${v.to}`.length <= 10, { path: ['prefix'], message: 'Section codes are at most 10 characters' });
academicAdminRouter.post('/academic/classes/range', validate({ body: classRange }), async (req, res) => {
  sendCreated(res, await createClassRange(actorFrom(req), req.validated.body), { message: 'Classes created.' });
});
academicAdminRouter.get('/academic/classes/:id', validate({ params: classParams }), async (req, res) => sendSuccess(res, await classDetail(req.validated.params.id)));
academicAdminRouter.put('/academic/classes/:id/mentor', validate({ params: classParams, body: z.object({ mentorId: id }) }), async (req, res) => {
  sendSuccess(res, await setClassMentor(actorFrom(req), req.validated.params.id, req.validated.body.mentorId), { message: 'Class mentor saved.' });
});
academicAdminRouter.delete('/academic/classes/:id/mentor', validate({ params: classParams }), async (req, res) => {
  sendSuccess(res, await removeClassMentor(actorFrom(req), req.validated.params.id), { message: 'Class mentor removed.' });
});
academicAdminRouter.get('/academic/:entity', validate({ params: entityParams, query: listQuery }), async (req, res) => {
  const { items, meta } = await listEntries(req.validated.params.entity, req.validated.query);
  sendSuccess(res, items, { meta });
});
academicAdminRouter.post('/academic/:entity', validate({ params: writableParams }), bodyFor(false), async (req, res) => {
  sendCreated(res, await saveEntry(actorFrom(req), req.validated.params.entity, null, req.validated.body), { message: 'Saved.' });
});
academicAdminRouter.patch('/academic/:entity/:key', validate({ params: keyParams }), bodyFor(true), async (req, res) => {
  sendSuccess(res, await saveEntry(actorFrom(req), req.validated.params.entity, keyOf(req), req.validated.body), { message: 'Saved.' });
});
academicAdminRouter.delete('/academic/:entity/:key', validate({ params: keyParams }), async (req, res) => {
  await removeEntry(actorFrom(req), req.validated.params.entity, keyOf(req));
  sendSuccess(res, null, { message: 'Removed.' });
});

/** Active master data for the filters and forms of any signed-in staff member (no personal data). */
export const academicOptionsHandler = async (_req, res) => sendSuccess(res, await academicOptions());
