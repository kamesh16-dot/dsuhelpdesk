import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/useToast.js';
import { getErrorMessage } from '@/utils/errors.js';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';

/**
 * A delete button with its own confirmation step. The server decides whether
 * a record can go (e.g. "deactivate first", "still has rooms"); its reason is
 * shown inside the dialog so the admin knows what to do next.
 *
 * @param {{
 *   onDelete: () => Promise<unknown>, onDeleted?: () => void,
 *   title: string, message?: string, success?: string,
 *   label?: string, iconOnly?: boolean, size?: string, variant?: string, disabled?: boolean,
 * }} props
 */
export default function DeleteButton({
  onDelete,
  onDeleted,
  title,
  message = 'This cannot be undone.',
  success = 'Deleted.',
  label = 'Delete',
  iconOnly = false,
  size = iconOnly ? 'icon-sm' : 'md',
  variant = iconOnly ? 'ghost' : 'secondary',
  disabled = false,
  className,
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const close = () => {
    setOpen(false);
    setError('');
  };

  const run = async () => {
    setBusy(true);
    setError('');
    try {
      await onDelete();
      toast.success(success);
      setOpen(false);
      onDeleted?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        leftIcon={iconOnly ? undefined : Trash2}
        aria-label={iconOnly ? title : undefined}
        title={iconOnly ? title : undefined}
        disabled={disabled}
        className={className}
        onClick={() => setOpen(true)}
      >
        {iconOnly ? <Trash2 className="size-4 text-red-600" aria-hidden="true" /> : label}
      </Button>
      <ConfirmDialog open={open} onClose={close} onConfirm={run} loading={busy} tone="danger" title={title} message={message} confirmLabel={label}>
        {error && <Alert tone="error">{error}</Alert>}
      </ConfirmDialog>
    </>
  );
}
