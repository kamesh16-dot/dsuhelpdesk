import { withTransaction } from '../config/db.js';
import { SQL } from '../constants/complaints.js';
import * as notifications from '../modules/notifications/notifications.service.js';


/**
 * Find open complaints that have passed their target resolution time and alert
 * the admins once per complaint (overdue_notified_at marks it; changing the
 * priority to a later deadline clears it). Safe to run from several processes:
 * rows are claimed with SKIP LOCKED.
 * @returns {Promise<number>} complaints flagged in this run
 */
export async function checkOverdueComplaints() {
  return withTransaction(async (db) => {
    const { rows } = await db.query(
      `SELECT c.id, c.ticket_id, c.student_id, c.priority, c.custom_problem, c.problem_title
         FROM complaints c
        WHERE c.deleted_at IS NULL
          AND ${SQL.OPEN('c')}
          AND c.due_at < now()
          AND c.overdue_notified_at IS NULL
        ORDER BY c.due_at
        LIMIT 100
        FOR UPDATE SKIP LOCKED`,
    );
    for (const row of rows) {
      await notifications.complaintEvent(db, 'overdue', {
        complaint: {
          id: row.id,
          ticketId: row.ticket_id,
          title: row.custom_problem || row.problem_title,
          studentId: row.student_id,
          priority: row.priority,
        },
      });
      await db.query('UPDATE complaints SET overdue_notified_at = now() WHERE id = $1', [row.id]);
    }
    return rows.length;
  });
}
