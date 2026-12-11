import { Link } from 'react-router-dom';
import { Building2, Network } from 'lucide-react';
import Badge from '@/components/ui/Badge.jsx';
import { Card, CardHeader } from '@/components/ui/Card.jsx';
import EmptyState from '@/components/ui/EmptyState.jsx';
import ErrorState from '@/components/ui/ErrorState.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { useOutpassPortal } from '@/features/outpass/outpassMeta.js';
import { studentsLink } from './academicMeta.js';

const missing = <span className="font-medium text-red-600">Not assigned</span>;

function Person({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="truncate text-sm text-slate-800">{value?.name ?? missing}</dd>
    </div>
  );
}

function Department({ department: d, link }) {
  return (
    <li className="space-y-3 px-5 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link to={link({ departmentId: d.id })} className="font-medium text-slate-900 hover:text-brand-700">{d.name}</Link>
        {d.code && <Badge size="sm">{d.code}</Badge>}
        {!d.isActive && <Badge size="sm" tone="amber">Inactive</Badge>}
        <span className="ml-auto text-sm tabular-nums text-slate-600">{d.students} students</span>
        {d.withoutMentor > 0 && <Badge size="sm" tone="red">{d.withoutMentor} without mentor</Badge>}
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Person label="Head of Department" value={d.hod} />
        <Person label="Associate Dean" value={d.ad} />
      </dl>
      {d.mentors.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {d.mentors.map((m) => (
            <Link key={m.id} to={link({ departmentId: d.id, mentorId: m.id })}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 hover:bg-brand-50 hover:text-brand-700">
              {m.name} · {m.students}
            </Link>
          ))}
        </div>
      )}
    </li>
  );
}

/** School → Dean → departments (HOD, AD) → mentors → students, limited by the server to what the viewer is responsible for. */
export default function AcademicHierarchyPage() {
  useDocumentTitle('Academic Hierarchy');
  const { api, role, base } = useOutpassPortal();
  const { data, loading, error, reload } = useAsync((signal) => api.hierarchy({ signal }), [api]);
  const link = (params) => studentsLink(role, base, params);

  return (
    <>
      <PageHeader title="Academic Hierarchy" description="Schools, their departments and the people responsible for each student. Choose a department or mentor to see the students." />
      {loading && !data ? (
        <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
      ) : error ? (
        <Card><ErrorState message={error.message} onRetry={reload} /></Card>
      ) : !data?.schools?.length ? (
        <Card><EmptyState icon={Network} title="Nothing is assigned to you yet" description="Departments appear here once an administrator assigns you to them." /></Card>
      ) : (
        <div className="space-y-4">
          {data.schools.map((school) => (
            <Card key={school.id ?? 'none'} className="overflow-hidden">
              <CardHeader icon={Building2} title={school.name ?? 'Departments without a school'}
                description={school.id ? <>Dean: {school.dean?.name ?? missing}</> : 'Ask an administrator to move these departments into a school.'} />
              {school.departments.length ? (
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {school.departments.map((d) => <Department key={d.id} department={d} link={link} />)}
                </ul>
              ) : (
                <p className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">No departments in this school yet.</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
