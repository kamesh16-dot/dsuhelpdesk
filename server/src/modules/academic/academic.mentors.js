import { recordAdminAction } from '../audit/audit.service.js';
import { transferPending } from '../outpass/outpass.approvals.js';
import { levelForRole } from '../outpass/outpass.constants.js';

/**
 * Students in a class follow the class mentor: end the personal mentor assignments of these students (accounts by
 * user id, roster entries by registry id) and move applications waiting at the mentor stage to whoever is in charge
 * now. Called when a class mentor is assigned and when students are placed in a class.
 */
export async function followClassMentor(db, actor, { accountIds = [], registryIds = [] }) {
  const accounts = accountIds.filter(Boolean);
  const registries = registryIds.filter(Boolean);
  if (!accounts.length && !registries.length) return { ended: 0, moved: 0 };
  const { rows } = await db.query(
    `UPDATE mentor_assignments SET ended_at = now(), ended_by = $3
      WHERE ended_at IS NULL AND (student_id = ANY($1::int[]) OR registry_id = ANY($2::int[]))
      RETURNING id, mentor_id`,
    [accounts, registries, actor.id],
  );
  if (!rows.length) return { ended: 0, moved: 0 };
  const moved = await transferPending(db, actor, levelForRole('mentor'));
  await recordAdminAction(db, actor, {
    action: 'mentor_assignment.class_followed', entityType: 'mentor_assignment', entityId: null,
    entityLabel: `${rows.length} personal mentor assignment(s) ended: the class mentor applies`,
    previous: { assignments: rows.map((r) => r.id), mentors: [...new Set(rows.map((r) => r.mentor_id))] }, next: { moved },
  });
  return { ended: rows.length, moved };
}

/** The students of a class, as ids for followClassMentor. */
export async function classMembers(db, classId) {
  const { rows } = await db.query('SELECT kind, id, registry_id FROM academic_student_records WHERE class_id = $1', [classId]);
  return {
    accountIds: rows.filter((r) => r.kind === 'account').map((r) => r.id),
    registryIds: rows.map((r) => r.registry_id),
  };
}
