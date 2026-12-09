import { useState } from 'react';
import { Users } from 'lucide-react';
import { adminApi } from '@/api/admin.api.js';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import ConfirmDialog from '@/components/ui/ConfirmDialog.jsx';
import DataTable from '@/components/ui/DataTable.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import Pagination from '@/components/ui/Pagination.jsx';
import SearchBar from '@/components/ui/SearchBar.jsx';
import Select from '@/components/ui/Select.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { useFilters } from '@/hooks/useFilters.js';
import { useToast } from '@/hooks/useToast.js';
import { getErrorMessage } from '@/utils/errors.js';
import { hostelRoomText } from '@/features/admin/students/studentMeta.js';
import AcademicCascade from './AcademicCascade.jsx';

const PAGE_SIZE = 50;
const KEYS = ['search', 'schoolId', 'programmeId', 'departmentId', 'batchId', 'academicYear', 'classId', 'classStatus'];
const ACTIONS = {
  classId: { label: 'Assign class', verb: 'Move', field: 'class', note: 'They take the class’s department, programme, batch, year, section and session.' },
  mentorId: { label: 'Assign mentor', verb: 'Assign', field: 'mentor', note: 'A personal mentor for these students only; it overrides their class mentor until a class mentor is assigned again or they change class. The mentor must belong to the students’ department.' },
  departmentId: { label: 'Transfer department', verb: 'Transfer', field: 'department', note: 'Their class and personal mentor are cleared; the programme is kept only if the new department offers it.' },
};
const keyOf = (r) => `${r.kind}-${r.id}`;

/** Admin › Academic Management › Student Allocation: place students into classes, mentors and departments in bulk. */
export default function StudentAllocationPage() {
  useDocumentTitle('Student allocation');
  const toast = useToast();
  const { filters, page, update, setPage, clear, queryKey } = useFilters(KEYS);
  const options = useAsync((signal) => adminApi.academic.options({ signal }), []);
  const mentors = useAsync((signal) => adminApi.users.list({ role: 'mentor', status: 'active', pageSize: 100 }, { signal }), []);
  const students = useAsync((signal) => adminApi.students.list({ ...filters, registration: 'all', academicStatus: 'active', page, pageSize: PAGE_SIZE }, { signal }), [queryKey]);
  const [selected, setSelected] = useState(() => new Map());
  const [action, setAction] = useState({ type: 'classId', value: '' });
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const rows = students.data?.items ?? [];
  const toggle = (r) => setSelected((m) => { const next = new Map(m); if (next.has(keyOf(r))) next.delete(keyOf(r)); else next.set(keyOf(r), r); return next; });
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(keyOf(r)));
  const togglePage = () => setSelected((m) => { const next = new Map(m); rows.forEach((r) => (allOnPage ? next.delete(keyOf(r)) : next.set(keyOf(r), r))); return next; });

  const o = options.data;
  const targets = !o ? [] : action.type === 'classId'
    ? o.classes.map((c) => ({ value: String(c.id), label: `${c.name} · ${o.departments.find((d) => d.id === c.departmentId)?.name ?? ''}${c.mentor ? ` · ${c.mentor.name}` : ''}` }))
    : action.type === 'departmentId' ? o.departments.map((d) => ({ value: String(d.id), label: d.name }))
      : (mentors.data?.items ?? []).map((u) => ({ value: String(u.id), label: `${u.fullName}${u.employeeCode ? ` (${u.employeeCode})` : ''}` }));
  const targetLabel = targets.find((t) => t.value === action.value)?.label;

  const apply = async () => {
    setBusy(true);
    try {
      const result = await adminApi.academic.allocate({ students: [...selected.values()].map((r) => ({ kind: r.kind, id: r.id })), [action.type]: Number(action.value) });
      toast.success(`${result?.changed ?? selected.size} student(s) updated.`);
      setSelected(new Map());
      setConfirming(false);
      students.reload();
      options.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: 'select', header: <input type="checkbox" aria-label="Select all on this page" checked={allOnPage} onChange={togglePage} />,
      render: (r) => <input type="checkbox" aria-label={`Select ${r.fullName}`} checked={selected.has(keyOf(r))} onChange={() => toggle(r)} /> },
    { key: 'fullName', header: 'Student', primary: true, render: (r) => <div><p className="font-semibold text-slate-900">{r.fullName}</p><p className="font-mono text-xs text-slate-500">{r.registerNumber ?? '—'}{r.kind === 'roster' && ' · not registered'}</p></div> },
    { key: 'department', header: 'Department · programme', render: (r) => [r.department ?? '—', r.programme?.name].filter(Boolean).join(' · ') },
    { key: 'year', header: 'Year · section', render: (r) => [r.academicYear ? `Year ${r.academicYear}` : '—', r.section].filter(Boolean).join(' · ') },
    { key: 'class', header: 'Class', render: (r) => r.class?.name ?? <Badge tone="amber">No class</Badge> },
    { key: 'room', header: 'Hostel · floor · room', render: (r) => hostelRoomText(r.room) ?? <Badge tone="amber">No room — can’t apply for outpass</Badge> },
    { key: 'mentor', header: 'Mentor', render: (r) => r.mentor?.name ?? <Badge tone="amber">No mentor</Badge> },
  ];

  return (
    <>
      <PageHeader title="Student Allocation" description="Filter students, select them, and assign a class, a mentor or a department. Every change is confirmed, recorded in the student’s academic history and audited." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBar className="w-full sm:w-64" value={filters.search} onSearch={(search) => update({ search })} placeholder="Name or register number…" label="Search students" />
        {o && <AcademicCascade options={o} value={filters} yearKey="academicYear" onChange={update} />}
        <Select aria-label="Class status" value={filters.classStatus} onChange={(e) => update({ classStatus: e.target.value })} placeholder="With or without class" options={[{ value: 'none', label: 'No class yet' }]} />
        {KEYS.some((k) => filters[k]) && <Button size="sm" variant="ghost" onClick={clear}>Clear filters</Button>}
      </div>
      <Card className="mb-4 flex flex-wrap items-center gap-2 p-3">
        <span className="text-sm font-medium text-slate-700">{selected.size} selected</span>
        <Select aria-label="Change" value={action.type} onChange={(e) => setAction({ type: e.target.value, value: '' })} options={Object.entries(ACTIONS).map(([value, a]) => ({ value, label: a.label }))} />
        <Select aria-label={`New ${ACTIONS[action.type].field}`} value={action.value} onChange={(e) => setAction((a) => ({ ...a, value: e.target.value }))} placeholder={`Choose a ${ACTIONS[action.type].field}`} options={targets} />
        <Button disabled={!selected.size || !action.value} onClick={() => setConfirming(true)}>Apply</Button>
        {selected.size > 0 && <Button variant="ghost" size="sm" onClick={() => setSelected(new Map())}>Clear selection</Button>}
      </Card>
      <Card className="overflow-hidden">
        <DataTable columns={columns} data={students.data?.items} loading={students.loading && !students.data} error={students.error} onRetry={students.reload}
          empty={{ icon: Users, title: 'No students match these filters' }} />
      </Card>
      {students.data?.meta && <Pagination className="mt-4" page={page} pageSize={PAGE_SIZE} total={students.data.meta.total} onPageChange={setPage} />}
      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} loading={busy} confirmLabel={ACTIONS[action.type].verb}
        title={`${ACTIONS[action.type].label} for ${selected.size} student(s)?`}
        message={`New ${ACTIONS[action.type].field}: ${targetLabel ?? ''}. ${ACTIONS[action.type].note}`} onConfirm={apply} />
    </>
  );
}
