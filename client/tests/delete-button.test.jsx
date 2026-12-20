// The shared delete control: confirm first, show the server's reason when it refuses.
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DeleteButton from '@/components/ui/DeleteButton.jsx';

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
vi.mock('@/hooks/useToast.js', () => ({ useToast: () => toast }));

describe('DeleteButton', () => {
  it('asks before deleting, then reports success', async () => {
    const onDelete = vi.fn().mockResolvedValue({});
    const onDeleted = vi.fn();
    render(<DeleteButton title="Delete Room 101?" success="Room deleted." onDelete={onDelete} onDeleted={onDeleted} />);

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByText('Delete Room 101?')).toBeTruthy();

    const confirm = screen.getAllByRole('button', { name: 'Delete' }).at(-1);
    await userEvent.click(confirm);
    await waitFor(() => expect(onDeleted).toHaveBeenCalled());
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith('Room deleted.');
  });

  it('keeps the dialog open with the server reason when the delete is refused', async () => {
    const refusal = Object.assign(new Error('refused'), {
      isAxiosError: true,
      response: { status: 409, data: { success: false, error: { code: 'ROOM_OCCUPIED', message: 'Room 101 still has 2 student(s) living in it.' } } },
    });
    const onDeleted = vi.fn();
    render(<DeleteButton iconOnly title="Delete Room 101?" onDelete={vi.fn().mockRejectedValue(refusal)} onDeleted={onDeleted} />);

    await userEvent.click(screen.getByRole('button', { name: 'Delete Room 101?' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText(/still has 2 student/)).toBeTruthy();
    expect(onDeleted).not.toHaveBeenCalled();
  });
});
