import { Building2, ClipboardList, Crown, KeyRound, Lock, MonitorSmartphone, Ticket, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminApi } from '@/api/admin.api.js';
import StatCard from '@/components/dashboard/StatCard.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardBody, CardHeader } from '@/components/ui/Card.jsx';
import DataTable from '@/components/ui/DataTable.jsx';
import ErrorState from '@/components/ui/ErrorState.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import { COMPLAINT_STATUS } from '@/constants/complaints.js';
import { ROLE_META } from '@/constants/roles.js';
import { OUTPASS_STATUS } from '@/features/outpass/outpassMeta.js';
import { useAsync } from '@/hooks/useAsync.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { formatRelative } from '@/utils/format.js';

const sum = (counts = {}) => Object.values(counts).reduce((total, value) => total + value, 0);

/** One row per status with its count, in the order of `meta`; unknown statuses last. */
function StatusCounts({ counts = {}, meta, link }) {
  const keys = [...Object.keys(meta).filter((key) => counts[key]), ...Object.keys(counts).filter((key) => !meta[key])];
  if (!keys.length) return <p className="text-sm text-slate-500">Nothing yet.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {keys.map((key) => (
        <li key={key} className="flex items-center justify-between gap-3 py-2">
          <Badge tone={meta[key]?.tone ?? 'gray'}>{meta[key]?.label ?? key}</Badge>
          {link ? (
            <Link to={link(key)} className="font-semibold tabular-nums text-slate-900 hover:text-brand-700">{counts[key]}</Link>
          ) : (
            <span className="font-semibold tabular-nums text-slate-900">{counts[key]}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** The super admin's view of the whole application: people, sign-ins, complaints, outpasses and the estate. */
export default function SuperAdminOverviewPage() {
  useDocumentTitle('Super admin overview');
  const { data, loading, error, reload } = useAsync((signal) => adminApi.superAdmin.overview({ signal }), []);

  if (error) return <ErrorState onRetry={reload} />;
  const users = data?.users;
  const estate = data?.estate;
  const occupancy = estate?.beds ? Math.round((estate.occupied / estate.beds) * 100) : 0;
  const openComplaints = data ? sum(Object.fromEntries(Object.entries(data.complaints).filter(([key]) => !['resolved', 'verified', 'closed', 'rejected', 'cancelled'].includes(key)))) : 0;
  const pendingOutpasses = data ? sum(Object.fromEntries(Object.entries(data.outpasses).filter(([key]) => key.startsWith('PENDING')))) : 0;

  const cards = [
    { label: 'Accounts', value: users?.total, icon: UsersRound, hint: users && `${users.active} active · ${users.inactive} inactive`, to: '/admin/super/users' },
    { label: 'Locked sign-ins', value: users?.locked, icon: Lock, tone: users?.locked ? 'red' : 'gray', hint: 'Unlock them under All Users', to: '/admin/super/users?status=locked' },
    { label: 'Signed in now', value: data?.sessions.signedInUsers, icon: MonitorSmartphone, tone: 'blue', hint: data && `${data.sessions.active} active sessions` },
    { label: 'Sign-ins (24 h)', value: data?.logins24h.succeeded, icon: KeyRound, tone: 'green', hint: data && `${data.logins24h.failed} failed attempts`, to: '/admin/login-activity' },
    { label: 'Open complaints', value: openComplaints, icon: ClipboardList, tone: 'amber', hint: data && `${sum(data.complaints)} in total`, to: '/admin/complaints' },
    { label: 'Pending outpasses', value: pendingOutpasses, icon: Ticket, tone: 'violet', hint: data && `${sum(data.outpasses)} submitted in total`, to: '/admin/outpasses' },
    { label: 'Bed occupancy', value: estate && `${occupancy}%`, icon: Building2, tone: 'teal', hint: estate && `${estate.occupied}/${estate.beds} beds · ${estate.rooms} rooms · ${estate.hostels} hostels`, to: '/admin/rooms' },
  ];

  const roleColumns = [
    { key: 'role', header: 'Role', primary: true, render: (row) => <span className="font-medium text-slate-900">{ROLE_META[row.role]?.label ?? row.roleLabel}</span> },
    { key: 'total', header: 'Accounts', render: (row) => <span className="tabular-nums">{row.total}</span> },
    { key: 'active', header: 'Active', render: (row) => <span className="tabular-nums">{row.active}</span> },
    { key: 'inactive', header: 'Inactive', render: (row) => <span className="tabular-nums">{row.inactive}</span> },
    { key: 'locked', header: 'Locked', render: (row) => (row.locked ? <Badge tone="red">{row.locked}</Badge> : <span className="text-slate-400">0</span>) },
    { key: 'temp', header: 'Temp password', hideOnMobile: true, render: (row) => <span className="tabular-nums">{row.mustChangePassword}</span> },
    { key: 'open', header: '', render: (row) => <Button size="sm" variant="ghost" to={`/admin/super/users?role=${row.role}`}>View</Button> },
  ];
  const activityColumns = [
    { key: 'when', header: 'When', render: (row) => formatRelative(row.createdAt) },
    { key: 'who', header: 'By', primary: true, render: (row) => <span className="font-medium text-slate-900">{row.actor}</span> },
    { key: 'action', header: 'Action', render: (row) => <span className="font-mono text-xs">{row.action}</span> },
    { key: 'what', header: 'Record', hideOnMobile: true, render: (row) => <span className="text-sm text-slate-600">{row.entityLabel ?? row.entityType}</span> },
  ];

  return (
    <>
      <PageHeader
        title="Super admin overview"
        description="Everything in the application at a glance. As the super admin you can manage every account and override outpass decisions and complaint statuses."
        actions={<Button leftIcon={UsersRound} to="/admin/super/users">Manage all users</Button>}
      />
      {data?.superAdmin && (
        <p className="mb-4 flex items-center gap-2 text-sm text-slate-600">
          <Crown className="size-4 text-amber-500" aria-hidden="true" /> Super admin: <span className="font-medium text-slate-900">{data.superAdmin.fullName}</span> · {data.superAdmin.email}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <StatCard key={card.label} {...card} loading={loading} />)}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader title="Accounts by role" description="Every role, including students and maintenance staff." />
          <DataTable columns={roleColumns} rowKey="role" data={users?.byRole} loading={loading} empty={{ icon: UsersRound, title: 'No accounts' }} />
        </Card>
        <Card>
          <CardHeader title="Students" description="By account status." />
          <CardBody>
            <StatusCounts
              counts={data?.students}
              meta={{ active: { label: 'Active', tone: 'green' }, inactive: { label: 'Inactive', tone: 'gray' }, suspended: { label: 'Suspended', tone: 'amber' }, deactivated: { label: 'Deactivated', tone: 'red' } }}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Complaints" description="By status. Open a complaint to override its status." />
          <CardBody>
            <StatusCounts counts={data?.complaints} meta={COMPLAINT_STATUS} link={(status) => `/admin/complaints?status=${status}`} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Outpasses" description="By status. Open a pending one to override its decision." />
          <CardBody>
            <StatusCounts counts={data?.outpasses} meta={OUTPASS_STATUS} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Notification delivery" description="Emails and other channels." />
          <CardBody>
            <StatusCounts
              counts={data?.notifications}
              meta={{ sent: { label: 'Sent', tone: 'green' }, pending: { label: 'Pending', tone: 'amber' }, failed: { label: 'Failed', tone: 'red' }, skipped: { label: 'Skipped', tone: 'gray' } }}
            />
            <Button className="mt-3" size="sm" variant="secondary" to="/admin/email-outbox">Email outbox</Button>
          </CardBody>
        </Card>
        <Card className="overflow-hidden xl:col-span-3">
          <CardHeader title="Recent administrative activity" action={<Button size="sm" variant="ghost" to="/admin/audit-logs">Full audit log</Button>} />
          <DataTable columns={activityColumns} data={data?.recentActivity} loading={loading} empty={{ icon: ClipboardList, title: 'No activity yet' }} />
        </Card>
      </div>
    </>
  );
}
