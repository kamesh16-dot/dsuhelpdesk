import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileSpreadsheet, PencilLine, Plus, UserMinus, UserPlus, Users } from 'lucide-react';
import { adminApi } from '@/api/admin.api.js';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardBody, CardHeader } from '@/components/ui/Card.jsx';
import ConfirmDialog from '@/components/ui/ConfirmDialog.jsx';
import DataTable from '@/components/ui/DataTable.jsx';
import DescriptionList from '@/components/ui/DescriptionList.jsx';
import Modal from '@/components/ui/Modal.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import Pagination from '@/components/ui/Pagination.jsx';
import SearchBar from '@/components/ui/SearchBar.jsx';
import Select from '@/components/ui/Select.jsx';
import StudentFormModal from '@/features/admin/components/StudentFormModal.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { useToast } from '@/hooks/useToast.js';
import { hostelRoomText } from '@/features/admin/students/studentMeta.js';
import { getErrorMessage } from '@/utils/errors.js';

const PAGE_SIZE = 50;
const keyOf = (r) => `${r.kind}-${r.id}`;
const ref = (r) => ({ kind: r.kind, id: r.id });

/** The class mentor: assign, change or remove. Only mentors of the class's department (or with no home department) are offered. */
function MentorCard({ cls, onChanged }) {
  const toast = useToast();
  const mentors = useAsync((signal) => adminApi.users.list({ role: 'mentor', status: 'active', pageSize: 100 }, { signal }), []);
  const [mentorId, setMentorId] = useState('');
  const [busy, setBusy] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const options = (mentors.data?.items ?? [])
    .filter((u) => !u.academicDepartment || u.academicDepartment.id === cls.department.id)
    .map((u) => ({ value: String(u.id), label: u.employeeCode ? `${u.fullName} (${u.employeeCode})` : u.fullName }));
  const run = async (key, action, message) => {
    setBusy(key);
    try {
      const result = await action();
      const ended = result?.followed?.ended ?? 0;
      toast.success(ended ? `${message} ${ended} student(s) moved from a personal mentor to the class mentor.` : message);
      setMentorId('');
      setConfirmRemove(false);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };
  const m = cls.mentor;
  return (
    <Card>
      <CardHeader title="Class mentor" description={`The mentor of every student in ${cls.name}: their outpasses go to them first. Assigning a class mentor replaces any personal mentor of these students.`} />
      <CardBody className="space-y-3">
        {m ? (
          <p className="text-sm text-slate-700">
            <span className="font-semibold text-slate-900">{m.name}</span>{m.employeeCode && <span className="font-mono text-xs text-slate-500"> {m.employeeCode}</span>}
            {m.inherited && <Badge tone="amber" className="ml-2">From the year-wide assignment</Badge>}
          </p>
        ) : <Badge tone="amber">No mentor yet</Badge>}
        <div className="flex flex-wrap items-center gap-2">
          <Select aria-label="Mentor" value={mentorId} onChange={(e) => setMentorId(e.target.value)} placeholder={options.length ? 'Choose a mentor' : 'No mentors in this department'} options={options} />
          <Button disabled={!mentorId} loading={busy === 'set'} onClick={() => run('set', () => adminApi.academic.setClassMentor(cls.id, Number(mentorId)), 'Class mentor saved.')}>
            {m && !m.inherited ? 'Change mentor' : 'Assign mentor'}
          </Button>
          {m && !m.inherited && <Button variant="ghost" onClick={() => setConfirmRemove(true)}>Remove mentor</Button>}
        </div>
      </CardBody>
      <ConfirmDialog open={confirmRemove} onClose={() => setConfirmRemove(false)} loading={busy === 'remove'} confirmLabel="Remove mentor"
        title={`Remove ${m?.name ?? ''} as mentor of ${cls.name}?`} message="Pending outpasses of these students move to the next mentor in charge (a year-wide one), or wait until a new mentor is assigned."
        onConfirm={() => run('remove', () => adminApi.academic.removeClassMentor(cls.id), 'Class mentor removed.')} />
    </Card>
  );
}

/** Pick students of the class's department who are not in it yet, and move them in. */
function AddExistingDialog({ cls, onClose, onAdded }) {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(() => new Map());
  const [busy, setBusy] = useState(false);
  const found = useAsync((signal) => adminApi.students.list({ registration: 'all', academicStatus: 'active', departmentId: cls.department.id, search, pageSize: 50 }, { signal }), [search]);
  const rows = (found.data?.items ?? []).filter((r) => r.class?.id !== cls.id);
  const toggle = (r) => setSelected((m) => { const next = new Map(m); if (next.has(keyOf(r))) next.delete(keyOf(r)); else next.set(keyOf(r), r); return next; });
  const add = async () => {
    setBusy(true);
    try {
      const result = await adminApi.academic.allocate({ students: [...selected.values()].map(ref), classId: cls.id });
      toast.success(`${result?.changed ?? selected.size} student(s) added to ${cls.name}.`);
      onAdded();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal open onClose={onClose} size="lg" title={`Add students to ${cls.name}`}
      description={`Students of ${cls.department.name}. Adding them sets their year to ${cls.studentYear}${cls.section ? `, section ${cls.section}` : ''}${cls.programme ? ` and programme ${cls.programme.name}` : ''}; it is recorded in their academic history.`}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button disabled={!selected.size} loading={busy} onClick={add}>Add {selected.size || ''} to class</Button>
        </>
      )}>
      <SearchBar className="mb-3" value={search} onSearch={setSearch} placeholder="Name or register number…" label="Search students to add" />
      <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
        {found.loading && !found.data && <li className="p-3 text-sm text-slate-500">Loading…</li>}
        {found.data && !rows.length && <li className="p-3 text-sm text-slate-500">No other students of this department match.</li>}
        {rows.map((r) => (
          <li key={keyOf(r)}>
            <label className="flex cursor-pointer items-center gap-3 p-3 text-sm">
              <input type="checkbox" checked={selected.has(keyOf(r))} onChange={() => toggle(r)} aria-label={`Add ${r.fullName}`} />
              <span className="min-w-0 flex-1"><span className="font-medium text-slate-900">{r.fullName}</span> <span className="font-mono text-xs text-slate-500">{r.registerNumber}</span></span>
              <span className="text-xs text-slate-500">{[r.academicYear && `Year ${r.academicYear}`, r.class?.name ?? 'no class', hostelRoomText(r.room) ?? 'no room'].filter(Boolean).join(' · ')}</span>
            </label>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

/** Admin › Academic Management › one class: its place in the hierarchy, its mentor and its students. */
export default function ClassDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const detail = useAsync((signal) => adminApi.academic.classDetail(id, { signal }), [id]);
  const cls = detail.data;
  useDocumentTitle(cls ? `Class ${cls.name}` : 'Class');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const students = useAsync((signal) => adminApi.students.list({ registration: 'all', classId: id, search, page, pageSize: PAGE_SIZE }, { signal }), [id, search, page]);
  const [selected, setSelected] = useState(() => new Map());
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  // New students start in this class, with its department, programme, batch, session, year and section.
  const defaults = useMemo(() => cls && {
    department: cls.department.name, academicYear: cls.studentYear, section: cls.section ?? '', school: cls.school, programme: cls.programme,
    class: { id: cls.id }, batchId: cls.batch?.id, academicYearId: cls.session?.id,
  }, [cls]);

  const refresh = () => { setSelected(new Map()); setDialog(null); students.reload(); detail.reload(); };
  const rows = students.data?.items ?? [];
  const toggle = (r) => setSelected((m) => { const next = new Map(m); if (next.has(keyOf(r))) next.delete(keyOf(r)); else next.set(keyOf(r), r); return next; });
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(keyOf(r)));
  const togglePage = () => setSelected((m) => { const next = new Map(m); rows.forEach((r) => (allOnPage ? next.delete(keyOf(r)) : next.set(keyOf(r), r))); return next; });
  const removing = dialog?.type === 'remove' ? dialog.rows : [];
  const removeFromClass = async () => {
    setBusy(true);
    try {
      const result = await adminApi.academic.allocate({ students: removing.map(ref), removeFromClass: true });
      toast.success(`${result?.changed ?? removing.length} student(s) taken out of ${cls.name}.`);
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (detail.error) return <Card className="p-6 text-sm text-red-700">{getErrorMessage(detail.error)}</Card>;
  if (!cls) return <Card className="p-6 text-sm text-slate-500">Loading…</Card>;
  const columns = [
    { key: 'select', header: <input type="checkbox" aria-label="Select all on this page" checked={allOnPage} onChange={togglePage} />,
      render: (r) => <input type="checkbox" aria-label={`Select ${r.fullName}`} checked={selected.has(keyOf(r))} onChange={() => toggle(r)} /> },
    { key: 'fullName', header: 'Student', primary: true, render: (r) => (
      <Link to={r.kind === 'account' ? `/admin/students/${r.id}` : `/admin/students/roster/${r.id}`} className="block hover:underline">
        <span className="font-semibold text-slate-900">{r.fullName}</span>
        <span className="block font-mono text-xs text-slate-500">{r.registerNumber}{r.rollNumber && ` · roll ${r.rollNumber}`}</span>
      </Link>
    ) },
    { key: 'room', header: 'Hostel · floor · room', render: (r) => hostelRoomText(r.room) ?? <Badge tone="amber">No room — can’t apply for outpass</Badge> },
    { key: 'contact', header: 'Contact', render: (r) => <span className="text-sm text-slate-600">{[r.email, r.mobile].filter(Boolean).join(' · ')}</span> },
    { key: 'status', header: 'Status', render: (r) => (r.kind === 'roster' ? <Badge tone="amber">Not registered</Badge> : <Badge tone={r.accountStatus === 'active' ? 'green' : 'gray'}>{r.accountStatus}</Badge>) },
    { key: 'mentor', header: 'Mentor', render: (r) => r.mentor?.name ?? '—' },
    { key: 'actions', header: '', render: (r) => (
      <div className="flex justify-end gap-1">
        <Button size="sm" variant="ghost" leftIcon={PencilLine} aria-label={`Edit ${r.fullName}`} onClick={() => setDialog({ type: 'edit', row: r })} />
        <Button size="sm" variant="ghost" leftIcon={UserMinus} aria-label={`Remove ${r.fullName} from the class`} onClick={() => setDialog({ type: 'remove', rows: [r] })} />
      </div>
    ) },
  ];

  return (
    <>
      <Button variant="ghost" size="sm" leftIcon={ArrowLeft} className="mb-2" onClick={() => navigate('/admin/academic/classes')}>Classes</Button>
      <PageHeader title={`Class ${cls.name}`} description={[cls.school?.name, cls.programme?.name, cls.department.name, cls.batch?.label, cls.session?.label].filter(Boolean).join(' → ')}
        actions={!cls.isActive && <Badge tone="gray">Archived</Badge>} />
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Class details" />
          <CardBody>
            <DescriptionList items={[
              { label: 'School', value: cls.school?.name ?? '—' },
              { label: 'Degree programme', value: cls.programme?.name ?? 'Any programme' },
              { label: 'Department', value: cls.department.name },
              { label: 'Batch', value: cls.batch?.label ?? 'Any batch' },
              { label: 'Academic session', value: cls.session?.label ?? 'Any session' },
              { label: 'Class (section) code', value: cls.section ?? '—' },
              { label: 'Year of study', value: `Year ${cls.studentYear}` },
              { label: 'Students', value: cls.counts.students },
            ]} />
          </CardBody>
        </Card>
        <MentorCard cls={cls} onChanged={detail.reload} />
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <SearchBar className="w-full sm:w-64" value={search} onSearch={(q) => { setSearch(q); setPage(1); }} placeholder="Search this class…" label="Search students in this class" />
        <div className="flex flex-wrap gap-2">
          {selected.size > 0 && <Button variant="secondary" leftIcon={UserMinus} onClick={() => setDialog({ type: 'remove', rows: [...selected.values()] })}>Remove {selected.size} from class</Button>}
          <Button variant="secondary" leftIcon={UserPlus} disabled={!cls.isActive} onClick={() => setDialog({ type: 'existing' })}>Add existing students</Button>
          <Button variant="secondary" leftIcon={FileSpreadsheet} disabled={!cls.isActive} onClick={() => navigate(`/admin/students/import?classId=${cls.id}`)}>Import Excel</Button>
          <Button leftIcon={Plus} disabled={!cls.isActive} onClick={() => setDialog({ type: 'create' })}>Add new student</Button>
        </div>
      </div>
      <Card className="overflow-hidden">
        <DataTable columns={columns} data={students.data?.items} loading={students.loading && !students.data} error={students.error} onRetry={students.reload}
          empty={{ icon: Users, title: 'No students in this class yet', description: 'Add new students, add existing ones of the department, or import a spreadsheet.' }} />
      </Card>
      {students.data?.meta && <Pagination className="mt-4" page={page} pageSize={PAGE_SIZE} total={students.data.meta.total} onPageChange={setPage} />}

      {dialog?.type === 'create' && <StudentFormModal open mode="create" defaults={defaults} onClose={() => setDialog(null)} onSaved={refresh} />}
      {dialog?.type === 'edit' && <StudentFormModal open mode={dialog.row.kind === 'account' ? 'account' : 'roster'} student={dialog.row} onClose={() => setDialog(null)} onSaved={refresh} />}
      {dialog?.type === 'existing' && <AddExistingDialog cls={cls} onClose={() => setDialog(null)} onAdded={refresh} />}
      <ConfirmDialog open={dialog?.type === 'remove'} onClose={() => setDialog(null)} loading={busy} confirmLabel="Remove from class"
        title={`Remove ${removing.length === 1 ? removing[0].fullName : `${removing.length} students`} from ${cls.name}?`}
        message="They stay in the department with their year and section, without a class. Nothing else about the student changes; it is recorded in their academic history. To deactivate a student, open their record."
        onConfirm={removeFromClass} />
    </>
  );
}
