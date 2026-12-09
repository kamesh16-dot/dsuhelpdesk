import { Link } from 'react-router-dom';
import { ArrowUpRight, GraduationCap, Layers, Network, School, UserCheck, UserCog, UserRound, UsersRound } from 'lucide-react';
import { adminApi } from '@/api/admin.api.js';
import { Card } from '@/components/ui/Card.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { getErrorMessage } from '@/utils/errors.js';

function Stat({ label, value, to, icon: Icon, warn = false }) {
  return (
    <Link to={to} className="group block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
      <Card className={`flex items-center gap-4 p-4 transition group-hover:shadow-md ${warn && value ? 'ring-1 ring-amber-300' : ''}`}>
        <span className={`rounded-lg p-2 ${warn && value ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'}`}><Icon className="size-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-semibold text-slate-900">{value ?? '—'}</p>
          <p className="text-sm text-slate-600">{label}</p>
        </div>
        <ArrowUpRight className="size-4 text-slate-400" aria-hidden />
      </Card>
    </Link>
  );
}

/** Admin › Academic Management dashboard: hierarchy counts and what still needs allocating. */
export default function AcademicDashboardPage() {
  useDocumentTitle('Academic Management');
  const { data: s, error } = useAsync((signal) => adminApi.academic.summary({ signal }), []);
  return (
    <>
      <PageHeader title="Academic Management" description={`School → Degree programme → Department → Batch → Year → Class → Mentor → Students.${s?.currentSession ? ` Current session: ${s.currentSession}.` : ''}`} />
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{getErrorMessage(error)}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Schools" value={s?.schools} to="/admin/academic/schools" icon={School} />
        <Stat label="Degree programmes" value={s?.programmes} to="/admin/academic/programmes" icon={GraduationCap} />
        <Stat label="Departments" value={s?.departments} to="/admin/academic/departments" icon={Network} />
        <Stat label="Active batches" value={s?.activeBatches} to="/admin/academic/batches" icon={Layers} />
        <Stat label="Classes" value={s?.classes} to="/admin/academic/classes" icon={UsersRound} />
        <Stat label="Assigned mentors" value={s?.assignedMentors} to="/admin/academic/staff" icon={UserCheck} />
        <Stat label="Active students" value={s?.students} to="/admin/students" icon={UserRound} />
      </div>
      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-slate-500">Needs attention</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat warn label="Students without a class" value={s?.studentsWithoutClass} to="/admin/academic/students?classStatus=none" icon={UserRound} />
        <Stat warn label="Students without a mentor" value={s?.studentsWithoutMentor} to="/admin/outpass-students" icon={UserCog} />
        <Stat warn label="Classes without a mentor" value={s?.classesWithoutMentor} to="/admin/academic/classes" icon={UsersRound} />
        <Stat warn label="Departments without a school" value={s?.departmentsWithoutSchool} to="/admin/academic/departments" icon={Network} />
      </div>
    </>
  );
}
