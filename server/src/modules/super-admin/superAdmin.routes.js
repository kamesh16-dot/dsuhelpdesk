import { Router } from 'express';
import { z } from 'zod';
import { ROLES } from '../../constants/roles.js';
import { validate } from '../../middleware/validate.js';
import { actorFrom } from '../../utils/request.js';
import { sendSuccess } from '../../utils/response.js';
import { idParamSchema, paginationSchema, passwordSchema, requiredText } from '../../utils/validators.js';
import { OVERRIDE_STATUSES, overrideStatus } from '../complaints/complaintActions.service.js';
import { overrideDecision } from '../outpass/outpass.approvals.js';
import * as superAdmin from './superAdmin.service.js';

/**
 * Super admin only, mounted at /api/super-admin behind authenticate,
 * authorize(admin) and requireSuperAdmin:
 *   GET  /overview                      the whole application at a glance
 *   GET  /users                         every account of every role
 *   GET  /users/:id
 *   POST /users/:id/status              activate / deactivate any account
 *   POST /users/:id/reset-password      new temporary password
 *   POST /users/:id/unlock              clear sign-in lock-outs
 *   POST /users/:id/sign-out            end every session
 *   POST /transfer                      hand the role to another admin
 *   POST /outpasses/:id/override        decide the waiting stage on the approver's behalf
 *   POST /complaints/:id/override       set a complaint's status
 */
const router = Router();
const byId = validate({ params: idParamSchema });
const body = (schema) => validate({ body: schema });
const id = (req) => req.validated.params.id;
const reason = requiredText('a reason', 5, 1000);

const listSchema = z.object({
  ...paginationSchema,
  role: z.enum(Object.values(ROLES)).optional(),
  status: z.enum(['active', 'inactive', 'locked']).optional(),
  search: z.string().trim().max(100).optional(),
});
const statusSchema = z.object({ isActive: z.boolean({ error: 'Choose active or inactive' }), reason });
const resetSchema = z.object({ password: passwordSchema.optional() });
const transferSchema = z.object({
  userId: z.coerce.number().int().positive(),
  currentPassword: z.string({ error: 'Enter your password' }).min(1, 'Enter your password'),
});
const outpassOverrideSchema = z.object({ decision: z.enum(['approve', 'reject']), remarks: requiredText('remarks', 5, 1000) });
const complaintOverrideSchema = z.object({ status: z.enum(OVERRIDE_STATUSES), reason });

router.get('/overview', async (_req, res) => sendSuccess(res, await superAdmin.getOverview()));

router.get('/users', validate({ query: listSchema }), async (req, res) => {
  const { items, meta } = await superAdmin.listAccounts(req.validated.query);
  sendSuccess(res, items, { meta });
});
router.get('/users/:id', byId, async (req, res) => sendSuccess(res, await superAdmin.getAccount(id(req))));
router.post('/users/:id/status', byId, body(statusSchema), async (req, res) => {
  const account = await superAdmin.setAccountStatus(actorFrom(req), id(req), req.body);
  sendSuccess(res, account, { message: account.isActive ? 'Account activated.' : 'Account deactivated.' });
});
router.post('/users/:id/reset-password', byId, body(resetSchema), async (req, res) => {
  // The temporary password is shown once to the super admin and never stored in plain text.
  sendSuccess(res, await superAdmin.resetPassword(actorFrom(req), id(req), req.body), { message: 'Password reset.' });
});
router.post('/users/:id/unlock', byId, async (req, res) => {
  sendSuccess(res, await superAdmin.unlockAccount(actorFrom(req), id(req)), { message: 'Sign-in unlocked.' });
});
router.post('/users/:id/sign-out', byId, async (req, res) => {
  sendSuccess(res, await superAdmin.signOutEverywhere(actorFrom(req), id(req)), { message: 'Signed out of every device.' });
});
router.post('/transfer', body(transferSchema), async (req, res) => {
  const account = await superAdmin.transferRole(actorFrom(req), req.body);
  sendSuccess(res, account, { message: `${account.fullName} is now the super admin.` });
});

router.post('/outpasses/:id/override', byId, body(outpassOverrideSchema), async (req, res) => {
  sendSuccess(res, await overrideDecision(actorFrom(req), id(req), req.body), { message: 'Decision recorded as a super admin override.' });
});
router.post('/complaints/:id/override', byId, body(complaintOverrideSchema), async (req, res) => {
  sendSuccess(res, await overrideStatus(actorFrom(req), id(req), req.body), { message: 'Status changed as a super admin override.' });
});

export default router;
