import { useState } from 'react';
import { adminApi } from '@/api/admin.api.js';
import FormField from '@/components/ui/FormField.jsx';
import ReasonDialog from '@/components/ui/ReasonDialog.jsx';
import Select from '@/components/ui/Select.jsx';
import { COMPLAINT_STATUS } from '@/constants/complaints.js';

/** Statuses the super admin can set directly (the server accepts the same list). */
const COMPLAINT_OVERRIDE_STATUSES = ['reviewed', 'resolved', 'closed', 'rejected', 'cancelled', 'reopened'];
const FINISHED = ['resolved', 'verified', 'closed', 'rejected', 'cancelled'];

/** Super admin: set a complaint's status outside the normal workflow, with a reason. */
export function ComplaintOverrideDialog({ complaint, onClose, onDone }) {
  const options = COMPLAINT_OVERRIDE_STATUSES.filter((status) => status !== complaint.status && (status !== 'reopened' || FINISHED.includes(complaint.status)));
  const [status, setStatus] = useState(options[0]);
  return (
    <ReasonDialog
      open
      tone="danger"
      title="Override complaint status"
      description={`Currently "${COMPLAINT_STATUS[complaint.status]?.label ?? complaint.status}". The change skips the normal workflow, ends any open staff assignment, and is recorded in the timeline and audit log.`}
      label="Reason for the override"
      confirmLabel="Override status"
      onClose={onClose}
      onSubmit={async (reason) => onDone(await adminApi.superAdmin.overrideComplaint(complaint.id, { status, reason }))}
    >
      <FormField label="New status" htmlFor="override-status" required>
        <Select id="override-status" value={status} onChange={(event) => setStatus(event.target.value)} options={options.map((value) => ({ value, label: COMPLAINT_STATUS[value]?.label ?? value }))} />
      </FormField>
    </ReasonDialog>
  );
}

/** Super admin: decide the stage an outpass is waiting on, on the approver's behalf. */
export function OutpassOverrideDialog({ outpass, stageLabel, onClose, onDone }) {
  const [decision, setDecision] = useState('approve');
  return (
    <ReasonDialog
      open
      tone={decision === 'reject' ? 'danger' : 'primary'}
      title="Override outpass decision"
      description={`Decides the ${stageLabel ?? 'current'} stage on the approver's behalf. The application then moves on as usual, and the stage records your name as a super admin override.`}
      label="Remarks"
      fieldName="remarks"
      confirmLabel={decision === 'approve' ? 'Approve stage' : 'Reject application'}
      onClose={onClose}
      onSubmit={async (remarks) => onDone(await adminApi.superAdmin.overrideOutpass(outpass.id, { decision, remarks }))}
    >
      <FormField label="Decision" htmlFor="override-decision" required>
        <Select
          id="override-decision"
          value={decision}
          onChange={(event) => setDecision(event.target.value)}
          options={[
            { value: 'approve', label: 'Approve this stage' },
            { value: 'reject', label: 'Reject the application' },
          ]}
        />
      </FormField>
    </ReasonDialog>
  );
}
