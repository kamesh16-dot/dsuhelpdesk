import { useState } from 'react';
import { Crown, KeyRound, LockOpen, LogOut, Power, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '@/api/admin.api.js';
import Alert from '@/components/ui/Alert.jsx';
import Avatar from '@/components/ui/Avatar.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import ConfirmDialog from '@/components/ui/ConfirmDialog.jsx';
import DataTable from '@/components/ui/DataTable.jsx';
import { FilterBar, FilterSelect } from '@/components/ui/FilterBar.jsx';
import FormField from '@/components/ui/FormField.jsx';
import Modal from '@/components/ui/Modal.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import Pagination from '@/components/ui/Pagination.jsx';
import PasswordInput from '@/components/ui/PasswordInput.jsx';
import ReasonDialog from '@/components/ui/ReasonDialog.jsx';
import SearchBar from '@/components/ui/SearchBar.jsx';
import { DEFAULT_PAGE_SIZE } from '@/constants/pagination.js';
import { ROLE_META } from '@/constants/roles.js';
import { useAsync } from '@/hooks/useAsync.js';
import { useAuth } from '@/hooks/useAuth.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { useFilters } from '@/hooks/useFilters.js';
import { useToast } from '@/hooks/useToast.js';
import { getErrorMessage, getFieldErrors } from '@/utils/errors.js';
import { formatRelative } from '@/utils/format.js';
import TempPasswordDialog from '@/features/admin/components/TempPasswordDialog.jsx';

const PAGE_SIZE = DEFAULT_PAGE_SIZE;
const ROLES = ['admin', 'warden', 'estate_manager', 'supervisor', 'staff', 'student', 'mentor', 'hod', 'ad', 'dean'];
const STUDENT_STATUS = { active: 'Active', inactive: 'Inactive', suspended: 'Suspended', deactivated: 'Deactivated', awaiting_registration: 'Awaiting registration' };

/** Hand the super admin role to another administrator, confirmed with the current password. */
function TransferDialog({ target, onClose, onDone }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await adminApi.superAdmin.transfer({ userId: target.id, currentPassword: password });
      await onDone();
    } catch (err) {
      setError(getFieldErrors(err).currentPassword ?? getErrorMessage(err));
      setSubmitting(false);
    }
  };
  return (
    <Modal
      open
      onClose={submitting ? () => {} : onClose}
      size="sm"
      title={`Make ${target.fullName} the super admin?`}
      description="There is only one super admin. After the hand-over you become a regular admin and lose access to these pages."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" form="transfer-form" variant="danger" loading={submitting} disabled={!password}>Hand over</Button>
        </>
      }
    >
      <form id="transfer-form" onSubmit={submit} className="space-y-3 pb-2">
        <FormField label="Your password" htmlFor="transfer-password" required error={error}>
          <PasswordInput id="transfer-password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </FormField>
      </form>
    </Modal>
  );
}

/** Every account of every role, with the super admin's account controls. */
export default function SuperAdminUsersPage() {
  useDocumentTitle('All users');
  const toast = useToast();
  const navigate = useNavigate();
  const { user: me, refreshUser } = useAuth();
  const { filters, page, update, setPage, clear, activeCount, queryKey } = useFilters(['search', 'role', 'status']);
  const { data, loading, error, reload } = useAsync((signal) => adminApi.superAdmin.users({ ...filters, page, pageSize: PAGE_SIZE }, { signal }), [queryKey]);
  const [dialog, setDialog] = useState(null);
  const [password, setPassword] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (action, message) => {
    setBusy(true);
    try {
      const result = await action();
      toast.success(message);
      setDialog(null);
      reload();
      return result;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return null;
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Account',
      primary: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.fullName} />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 truncate font-semibold text-slate-900">
              {row.fullName}
              {row.isSuperAdmin && <Crown className="size-4 shrink-0 text-amber-500" aria-label="Super admin" />}
            </p>
            <p className="truncate text-xs text-slate-500">
              <span className="font-mono">{row.identifier ?? '—'}</span> · {row.email}
            </p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', render: (row) => <Badge tone={row.isSuperAdmin ? 'amber' : 'gray'}>{row.isSuperAdmin ? 'Super Admin' : (ROLE_META[row.role]?.short ?? row.roleLabel)}</Badge> },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          <Badge tone={row.isActive ? 'green' : 'gray'}>{row.role === 'student' ? (STUDENT_STATUS[row.accountStatus] ?? row.accountStatus) : row.isActive ? 'Active' : 'Inactive'}</Badge>
          {row.lockedUntil && <Badge tone="red">Locked</Badge>}
          {row.mustChangePassword && <Badge tone="amber">Temp password</Badge>}
        </div>
      ),
    },
    { key: 'sessions', header: 'Sessions', hideOnMobile: true, render: (row) => <span className="tabular-nums">{row.activeSessions}</span> },
    { key: 'lastLogin', header: 'Last sign-in', hideOnMobile: true, render: (row) => (row.lastLoginAt ? formatRelative(row.lastLoginAt) : <span className="text-slate-400">Never</span>) },
    {
      key: 'actions',
      header: '',
      render: (row) =>
        row.id === me.id ? (
          <span className="block text-right text-xs text-slate-400">You</span>
        ) : (
          <div className="flex justify-end gap-1">
            <Button size="sm" variant="ghost" leftIcon={KeyRound} aria-label={`Reset password for ${row.fullName}`} onClick={() => setDialog({ type: 'reset', user: row })} />
            {(row.lockedUntil || row.failedLoginAttempts > 0) && (
              <Button size="sm" variant="ghost" leftIcon={LockOpen} aria-label={`Unlock sign-in for ${row.fullName}`} onClick={() => setDialog({ type: 'unlock', user: row })} />
            )}
            {row.activeSessions > 0 && (
              <Button size="sm" variant="ghost" leftIcon={LogOut} aria-label={`Sign ${row.fullName} out everywhere`} onClick={() => setDialog({ type: 'signOut', user: row })} />
            )}
            {!row.isSuperAdmin && (
              <Button size="sm" variant="ghost" leftIcon={Power} aria-label={row.isActive ? `Deactivate ${row.fullName}` : `Activate ${row.fullName}`} onClick={() => setDialog({ type: 'status', user: row })} />
            )}
            {row.role === 'admin' && row.isActive && !row.isSuperAdmin && (
              <Button size="sm" variant="ghost" leftIcon={Crown} aria-label={`Make ${row.fullName} the super admin`} onClick={() => setDialog({ type: 'transfer', user: row })} />
            )}
          </div>
        ),
    },
  ];

  const target = dialog?.user;
  return (
    <>
      <PageHeader title="All users" description="Every account in the application: students, staff, management, faculty and administrators. Each action is recorded in the audit log." />
      <Alert tone="info" className="mb-4">
        As the super admin you are the only one who can create, change or deactivate administrator accounts (under Management Users). The super admin account itself cannot be deactivated; hand the role over first.
      </Alert>
      <FilterBar className="mb-4" onClear={clear} activeCount={activeCount}>
        <SearchBar className="lg:w-72" value={filters.search} onSearch={(search) => update({ search })} placeholder="Name, email, mobile, ID…" />
        <FilterSelect label="Role" allLabel="All roles" value={filters.role} onChange={(role) => update({ role })} options={ROLES.map((value) => ({ value, label: ROLE_META[value]?.label ?? value }))} />
        <FilterSelect
          label="Status"
          allLabel="Any status"
          value={filters.status}
          onChange={(status) => update({ status })}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
            { value: 'locked', label: 'Locked sign-in' },
          ]}
        />
      </FilterBar>
      <Card className="overflow-hidden">
        <DataTable columns={columns} data={data?.items} loading={loading} error={error} onRetry={reload} empty={{ icon: UsersRound, title: activeCount ? 'No accounts match these filters' : 'No accounts' }} />
      </Card>
      {data?.meta && <Pagination className="mt-4" page={page} pageSize={PAGE_SIZE} total={data.meta.total} onPageChange={setPage} />}

      {dialog?.type === 'reset' && (
        <ConfirmDialog
          open
          tone="primary"
          title={`Reset ${target.fullName}'s password?`}
          message="A new temporary password is generated and shown once. They must choose a new one at next sign-in, and every session of theirs is signed out."
          confirmLabel="Reset password"
          loading={busy}
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            const result = await run(() => adminApi.superAdmin.resetPassword(target.id), 'Password reset.');
            if (result) setPassword({ name: target.fullName, loginId: target.identifier ?? target.email, password: result.temporaryPassword });
          }}
        />
      )}
      {dialog?.type === 'unlock' && (
        <ConfirmDialog
          open
          tone="primary"
          title={`Unlock ${target.fullName}'s sign-in?`}
          message="Clears the lock and the count of wrong passwords, on every device, so they can sign in straight away."
          confirmLabel="Unlock"
          loading={busy}
          onClose={() => setDialog(null)}
          onConfirm={() => run(() => adminApi.superAdmin.unlock(target.id), 'Sign-in unlocked.')}
        />
      )}
      {dialog?.type === 'signOut' && (
        <ConfirmDialog
          open
          tone="danger"
          title={`Sign ${target.fullName} out everywhere?`}
          message={`Ends ${target.activeSessions} active session(s). They can sign in again with their password.`}
          confirmLabel="Sign out"
          loading={busy}
          onClose={() => setDialog(null)}
          onConfirm={() => run(() => adminApi.superAdmin.signOut(target.id), 'Signed out of every device.')}
        />
      )}
      {dialog?.type === 'status' && (
        <ReasonDialog
          open
          tone={target.isActive ? 'danger' : 'primary'}
          title={target.isActive ? `Deactivate ${target.fullName}?` : `Activate ${target.fullName}?`}
          description={
            target.isActive
              ? `They are signed out and can no longer sign in. Their history is kept.${target.role === 'student' ? ' A student keeps their room; to vacate it, deactivate them from the student page.' : ''}`
              : 'They can sign in again.'
          }
          confirmLabel={target.isActive ? 'Deactivate' : 'Activate'}
          onClose={() => setDialog(null)}
          onSubmit={async (reason) => {
            await adminApi.superAdmin.setStatus(target.id, { isActive: !target.isActive, reason });
            toast.success(target.isActive ? 'Account deactivated.' : 'Account activated.');
            reload();
          }}
        />
      )}
      {dialog?.type === 'transfer' && (
        <TransferDialog
          target={target}
          onClose={() => setDialog(null)}
          onDone={async () => {
            toast.success(`${target.fullName} is now the super admin.`);
            await refreshUser();
            navigate('/admin', { replace: true });
          }}
        />
      )}
      {password && <TempPasswordDialog open name={password.name} loginId={password.loginId} password={password.password} onClose={() => setPassword(null)} />}
    </>
  );
}
