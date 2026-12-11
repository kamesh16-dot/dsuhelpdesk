import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ConfirmDialog from '@/components/ui/ConfirmDialog.jsx';
import Modal from '@/components/ui/Modal.jsx';
import ReasonDialog from '@/components/ui/ReasonDialog.jsx';

/** A button that opens the dialog returned by `children(open, close)`. */
function Opener({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      {children(open, () => setOpen(false))}
    </>
  );
}

async function openDialog(children) {
  const user = userEvent.setup();
  render(<Opener>{children}</Opener>);
  await user.click(screen.getByRole('button', { name: 'Open' }));
  return user;
}

describe('Dialog focus', () => {
  it('a reason typed straight after opening goes into the text box, spaces included', async () => {
    const onSubmit = vi.fn().mockResolvedValue();
    const user = await openDialog((open, close) => <ReasonDialog open={open} onClose={close} onSubmit={onSubmit} title="Reject?" confirmLabel="Reject" />);
    await user.keyboard('Not a hostel problem');
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('textbox').value).toBe('Not a hostel problem');
    await user.click(screen.getByRole('button', { name: 'Reject' }));
    expect(onSubmit).toHaveBeenCalledWith('Not a hostel problem');
  });

  it('starts on the first field when none has autoFocus', async () => {
    await openDialog((open, close) => (
      <Modal open={open} onClose={close} title="Edit">
        <input aria-label="Name" />
        <input aria-label="Code" />
      </Modal>
    ));
    expect(document.activeElement).toBe(screen.getByLabelText('Name'));
  });

  it('confirmations still start on Cancel', async () => {
    await openDialog((open, close) => <ConfirmDialog open={open} onClose={close} onConfirm={() => {}} title="Delete?" confirmLabel="Delete" />);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
  });

  it.each([
    ['with an autofocus field', (open, close) => <ReasonDialog open={open} onClose={close} onSubmit={() => {}} title="Reject?" />],
    ['without fields', (open, close) => <Modal open={open} onClose={close} title="Info" />],
    ['mounted only while open', (open, close) => open && <ReasonDialog open onClose={close} onSubmit={() => {}} title="Reject?" />],
  ])('returns focus to the button that opened it: %s', async (_name, dialog) => {
    const user = await openDialog(dialog);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' }));
  });
});

vi.mock('@/hooks/useConsole.js', () => ({ useConsole: () => ({ api: { complaints: {} } }) }));

describe('Hostel-scoped complaint dialogs', () => {
  const complaint = {
    id: 1,
    ticketId: 'HHD-1',
    category: { id: 1, name: 'Electrical' },
    department: { id: 5, name: 'Electrical Maintenance' },
    location: { hostel: { id: 2, name: 'Girls Hostel' }, block: { id: 3, name: 'A' } },
  };

  it('the assign dialog leaves out staff attached to another hostel', async () => {
    const { default: AssignDialog } = await import('@/features/admin/components/AssignDialog.jsx');
    const staff = [
      { id: 10, fullName: 'Boys Electrician', availability: 'available', openAssignments: 0, department: { id: 5 }, hostel: { id: 1, name: 'Boys Hostel' } },
      { id: 11, fullName: 'Girls Electrician', availability: 'available', openAssignments: 0, department: { id: 5 }, hostel: { id: 2, name: 'Girls Hostel' } },
      { id: 12, fullName: 'Any Hostel Electrician', availability: 'available', openAssignments: 0, department: { id: 5 }, hostel: null },
    ];
    render(<AssignDialog open complaint={complaint} staff={staff} onClose={() => {}} onAssigned={() => {}} />);
    expect(screen.queryByText('Boys Electrician')).toBeNull();
    expect(screen.getByText('Girls Electrician')).toBeTruthy();
    expect(screen.getByText('Any Hostel Electrician')).toBeTruthy();
    await userEvent.setup().click(screen.getByRole('button', { name: /Show all staff/ }));
    expect(screen.queryByText('Boys Electrician')).toBeNull();
  });

  it('the forward dialog only offers supervisors covering the complaint’s hostel', async () => {
    const { default: ForwardDialog } = await import('@/features/admin/components/ForwardDialog.jsx');
    const supervisors = [
      { id: 20, fullName: 'Boys Supervisor', departments: [], hostelScopes: [{ hostelId: 1, blockId: null }] },
      { id: 21, fullName: 'Girls Supervisor', departments: [], hostelScopes: [{ hostelId: 2, blockId: null }] },
      { id: 22, fullName: 'All Hostels Supervisor', departments: [], hostelScopes: [] },
    ];
    render(<ForwardDialog open complaint={complaint} departments={[]} supervisors={supervisors} onClose={() => {}} onForwarded={() => {}} />);
    const options = Array.from(document.querySelectorAll('#forward-supervisor option')).map((o) => o.textContent);
    expect(options.some((o) => o.includes('Boys Supervisor'))).toBe(false);
    expect(options.some((o) => o.includes('Girls Supervisor'))).toBe(true);
    expect(options.some((o) => o.includes('All Hostels Supervisor'))).toBe(true);
  });
});

describe('Report recipient picker', () => {
  it('adds a typed address when the box loses focus, without pressing Add', async () => {
    const { default: RecipientPicker } = await import('@/features/reports/components/RecipientPicker.jsx');
    function Harness() {
      const [value, setValue] = useState({ to: [], cc: [], bcc: [] });
      return (
        <>
          <RecipientPicker value={value} onChange={setValue} allowed={[{ email: 'supervisor.food@example.com', name: 'A. Nirmala', kind: 'supervisor' }]} />
          <button type="button">Save settings</button>
          <output data-testid="to">{value.to.join(',')}</output>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(screen.getByLabelText('Add Primary recipients (To)'), 'supervisor.food@example.com');
    await user.click(screen.getByRole('button', { name: 'Save settings' }));
    expect(screen.getByTestId('to').textContent).toBe('supervisor.food@example.com');
    expect(screen.getByLabelText('Add Primary recipients (To)').value).toBe('');
  });
});
