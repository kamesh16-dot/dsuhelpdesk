import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { GraduationCap, Layers, PencilLine, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '@/api/admin.api.js';
import { outpassAdminApi } from '@/api/outpass.api.js';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import ConfirmDialog from '@/components/ui/ConfirmDialog.jsx';
import DataTable from '@/components/ui/DataTable.jsx';
import FormField from '@/components/ui/FormField.jsx';
import Input from '@/components/ui/Input.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import Pagination from '@/components/ui/Pagination.jsx';
import SearchBar from '@/components/ui/SearchBar.jsx';
import Select from '@/components/ui/Select.jsx';
import Switch from '@/components/ui/Switch.jsx';
import Tabs from '@/components/ui/Tabs.jsx';
import EntityFormModal from '@/features/admin/components/EntityFormModal.jsx';
import { SwitchRow } from '@/features/reports/components/ReportUI.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { useFilters } from '@/hooks/useFilters.js';
import { useToast } from '@/hooks/useToast.js';
import { getErrorMessage } from '@/utils/errors.js';
import { formatDate } from '@/utils/format.js';
import { ENTITY_FILTERS, ENTITY_TABS, LEVELS, YEAR_OPTIONS, cascade, entityBody } from './academicMeta.js';

const PAGE_SIZE = 25;
const opt = (items, label = (x) => (x.code ? `${x.name} (${x.code})` : x.name)) => items.map((x) => ({ value: String(x.id), label: label(x) }));
const str = (v) => (v === null || v === undefined ? '' : String(v));

/** Schools and departments are saved through their own endpoints; the rest through /admin/academic. */
const SAVE = {
  schools: { create: (b) => outpassAdminApi.schools.create(b), update: (id, b) => outpassAdminApi.schools.update(id, b), remove: (id) => outpassAdminApi.schools.remove(id) },
  departments: { create: (b) => adminApi.academicDepartments.create(b), update: (id, b) => adminApi.academicDepartments.update(id, b), remove: null },
};
const saver = (entity) => SAVE[entity] ?? {
  create: (b) => adminApi.academic.create(entity, b), update: (id, b) => adminApi.academic.update(entity, id, b), remove: (id) => adminApi.academic.remove(entity, id),
};

function initialValues(entity, e) {
  return {
    schools: { name: e?.name ?? '', code: e?.code ?? '' },
    departments: { name: e?.name ?? '', code: e?.code ?? '', schoolId: str(e?.schoolId), aliases: (e?.aliases ?? []).join(', ') },
    programmes: { schoolId: str(e?.schoolId), departmentIds: (e?.departmentIds ?? []).map(String), name: e?.name ?? '', code: e?.code ?? '', level: e?.level ?? 'UG', durationYears: str(e?.durationYears ?? 4) },
    'academic-years': { label: e?.label ?? '', startDate: e?.startDate ?? '', endDate: e?.endDate ?? '', isCurrent: e?.isCurrent ?? false },
    batches: { startYear: str(e?.startYear), endYear: str(e?.endYear) },
    sections: { code: e?.code ?? '' },
    classes: {
      // Only a name that differs from the class code is shown as a separate display name.
      name: e?.name && e.name !== e.section ? e.name : '', schoolId: str(e?.schoolId), departmentId: str(e?.departmentId), programmeId: str(e?.programmeId), batchId: str(e?.batchId),
      academicYearId: str(e?.academicYearId), studentYear: str(e?.studentYear), section: e?.section ?? '',
    },
  }[entity];
}

/** The form fields of one list; `o` holds the academic options. Choosing a parent clears the choices it no longer allows. */
function Fields({ entity, values, set, errors, o, editing }) {
  const f = (name, label, input, props = {}) => <FormField key={name} label={label} htmlFor={`am-${name}`} error={errors[name]} {...props}>{input}</FormField>;
  const select = (name, options, placeholder, onChange = set(name)) => <Select id={`am-${name}`} value={values[name]} onChange={onChange} options={options} placeholder={placeholder} />;
  const text = (name, props = {}) => <Input id={`am-${name}`} value={values[name]} onChange={set(name)} {...props} />;
  const pick = (name, clears) => (e) => { set(name)(e.target.value); clears.forEach((c) => set(c)(c === 'departmentIds' ? [] : '')); };
  const schools = opt(o.schools);
  switch (entity) {
    case 'schools':
      return [
        f('name', 'Name', text('name', { maxLength: 120, placeholder: 'School of Engineering' }), { required: true }),
        f('code', 'Code', text('code', { maxLength: 20, className: 'uppercase', placeholder: 'SOE' }), { required: true }),
      ];
    case 'departments':
      return [
        f('name', 'Name', text('name', { maxLength: 80, placeholder: 'Computer Science and Engineering' }), { required: true }),
        f('code', 'Code', text('code', { maxLength: 20, className: 'uppercase', placeholder: 'CSE' })),
        f('schoolId', 'School', select('schoolId', schools, 'Choose a school'), { required: true }),
        f('aliases', 'Other names', text('aliases', { placeholder: 'CS, Comp Sci' }), { hint: 'Comma-separated; used to match imported spreadsheets.' }),
      ];
    case 'programmes': {
      const departments = o.departments.filter((d) => String(d.schoolId) === values.schoolId);
      const toggle = (id) => set('departmentIds')(values.departmentIds.includes(id) ? values.departmentIds.filter((x) => x !== id) : [...values.departmentIds, id]);
      return [
        f('schoolId', 'School', select('schoolId', schools, 'Choose a school', pick('schoolId', ['departmentIds'])), { required: true }),
        f('name', 'Name', text('name', { maxLength: 120, placeholder: 'B.Tech' }), { required: true }),
        f('code', 'Code', text('code', { maxLength: 20, className: 'uppercase' })),
        f('level', 'Level', select('level', LEVELS)),
        f('durationYears', 'Duration (years)', select('durationYears', YEAR_OPTIONS)),
        <fieldset key="departmentIds" className="sm:col-span-2">
          <legend className="mb-2 text-sm font-medium text-slate-700">Offered by departments</legend>
          {!values.schoolId ? <p className="text-sm text-slate-500">Choose a school first.</p> : !departments.length ? <p className="text-sm text-slate-500">This school has no departments yet.</p> : (
            <div className="grid gap-2 sm:grid-cols-2">
              {departments.map((d) => (
                <label key={d.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={values.departmentIds.includes(String(d.id))} onChange={() => toggle(String(d.id))} /> {d.name}
                </label>
              ))}
            </div>
          )}
          {errors.departmentIds && <p className="mt-1 text-sm text-red-600">{errors.departmentIds}</p>}
        </fieldset>,
      ];
    }
    case 'academic-years':
      return [
        f('label', 'Academic session', text('label', { placeholder: '2026-27', maxLength: 7 }), { required: true }),
        f('startDate', 'Starts', text('startDate', { type: 'date' }), { required: true }),
        f('endDate', 'Ends', text('endDate', { type: 'date' }), { required: true }),
        <SwitchRow key="isCurrent" label="Current academic session" checked={values.isCurrent} onChange={set('isCurrent')} />,
      ];
    case 'batches':
      return [
        f('startYear', 'Start year', text('startYear', { type: 'number', min: 2000, max: 2100 }), { required: true }),
        f('endYear', 'End year', text('endYear', { type: 'number', min: 2001, max: 2106 }), { required: true }),
      ];
    case 'sections':
      return [f('code', 'Section', text('code', { maxLength: 10, className: 'uppercase', disabled: editing, placeholder: 'A' }), { required: true, hint: editing ? 'A section code cannot be renamed; add a new one instead.' : undefined })];
    case 'classes': {
      const c = cascade(o, values);
      return [
        f('section', 'Class (section)', text('section', { maxLength: 10, className: 'uppercase', placeholder: 'A1' }), { required: true, hint: 'The class code, e.g. A1. A class is its section.' }),
        f('name', 'Display name', text('name', { maxLength: 120, placeholder: 'Same as the code' }), { hint: 'Optional, e.g. “AIDS A1”.' }),
        f('schoolId', 'School', select('schoolId', schools, 'Any school', pick('schoolId', ['programmeId', 'departmentId']))),
        f('programmeId', 'Degree programme', select('programmeId', opt(c.programmes), 'Any programme', pick('programmeId', ['departmentId']))),
        f('departmentId', 'Department', select('departmentId', opt(c.departments), 'Choose a department'), { required: true }),
        f('batchId', 'Batch', select('batchId', o.batches.map((b) => ({ value: String(b.id), label: b.label })), 'Any batch')),
        f('academicYearId', 'Academic session', select('academicYearId', o.academicYears.map((y) => ({ value: String(y.id), label: y.isCurrent ? `${y.label} (current)` : y.label })), 'Any session')),
        f('studentYear', 'Year of study', select('studentYear', c.years.map((y) => ({ value: String(y.year), label: y.label })), 'Choose a year'), { required: true }),
      ];
    }
    default:
      return null;
  }
}

function EntryDialog({ entity, entry, options, onClose, onSaved }) {
  const toast = useToast();
  const tab = ENTITY_TABS.find((t) => t.value === entity);
  return (
    <EntityFormModal open onClose={onClose} title={entry ? `Edit ${tab.singular}` : `Add ${tab.singular}`} description={tab.help}
      initialValues={{ ...initialValues(entity, entry), isActive: entry?.isActive ?? true }}
      onSubmit={async (values) => {
        const body = entityBody(entity, values);
        if (entry) await saver(entity).update(entry.id, body);
        else await saver(entity).create(body);
        toast.success(`${tab.singular[0].toUpperCase()}${tab.singular.slice(1)} saved.`);
        onSaved();
      }}>
      {({ values, set, errors }) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <Fields entity={entity} values={values} set={set} errors={errors} o={options} editing={Boolean(entry)} />
          <div className="sm:col-span-2"><SwitchRow label="Active (offered in forms and filters; inactive = archived)" checked={values.isActive} onChange={set('isActive')} /></div>
        </div>
      )}
    </EntityFormModal>
  );
}

const title = (r, sub) => <div><p className="font-semibold text-slate-900">{r.name ?? r.label ?? r.code}</p>{sub && <p className="text-xs text-slate-500">{sub}</p>}</div>;

const COLUMNS = {
  schools: [{ key: 'name', header: 'School', primary: true, render: (r) => title(r, r.code) }],
  departments: [
    { key: 'name', header: 'Department', primary: true, render: (r) => title(r, r.code) },
    { key: 'schoolName', header: 'School', render: (r) => r.schoolName ?? <Badge tone="amber">No school</Badge> },
  ],
  programmes: [
    { key: 'name', header: 'Degree programme', primary: true, render: (r) => title(r, [r.code, `${r.level} · ${r.durationYears} yr`].filter(Boolean).join(' · ')) },
    { key: 'schoolName', header: 'School' },
    { key: 'departments', header: 'Offered by', render: (r) => (r.departments.length ? r.departments.map((d) => d.code ?? d.name).join(', ') : <Badge tone="amber">No department</Badge>) },
  ],
  'academic-years': [
    { key: 'label', header: 'Session', primary: true, render: (r) => <span className="font-semibold">{r.label} {r.isCurrent && <Badge tone="green">Current</Badge>}</span> },
    { key: 'dates', header: 'Dates', render: (r) => `${formatDate(r.startDate)} – ${formatDate(r.endDate)}` },
  ],
  batches: [{ key: 'label', header: 'Batch', primary: true, render: (r) => title(r) }],
  sections: [{ key: 'code', header: 'Section', primary: true, render: (r) => title(r) }],
  classes: [
    { key: 'name', header: 'Class (section)', primary: true, render: (r) => <Link to={`/admin/academic/classes/${r.id}`} className="hover:underline">{title(r, [r.section && r.section !== r.name && r.section, r.departmentName].filter(Boolean).join(' · '))}</Link> },
    { key: 'detail', header: 'Programme · batch · session', render: (r) => [r.programmeName ?? 'Any programme', r.batchLabel ?? 'any batch', r.sessionLabel ?? 'any session'].join(' · ') },
    { key: 'studentYear', header: 'Year', render: (r) => `Year ${r.studentYear}` },
    { key: 'mentor', header: 'Mentor', render: (r) => r.mentor?.name ?? <Badge tone="amber">No mentor</Badge> },
  ],
};

/** The filter selects of one list, cascading School → Programme → Department. */
function ListFilters({ entity, o, filters, update }) {
  const keys = ENTITY_FILTERS[entity] ?? [];
  const c = cascade(o, filters);
  const all = {
    schoolId: { label: 'School', options: opt(o.schools), placeholder: 'All schools', clears: ['programmeId', 'departmentId'] },
    programmeId: { label: 'Programme', options: opt(c.programmes), placeholder: 'All programmes', clears: ['departmentId'] },
    departmentId: { label: 'Department', options: opt(c.departments), placeholder: 'All departments', clears: [] },
    batchId: { label: 'Batch', options: o.batches.map((b) => ({ value: String(b.id), label: b.label })), placeholder: 'All batches', clears: [] },
    academicYearId: { label: 'Session', options: o.academicYears.map((y) => ({ value: String(y.id), label: y.label })), placeholder: 'All sessions', clears: [] },
    studentYear: { label: 'Year of study', options: c.years.map((y) => ({ value: String(y.year), label: y.label })), placeholder: 'All years', clears: [] },
  };
  // The department filter only lists a programme's departments when the list has a programme filter.
  if (!keys.includes('programmeId')) all.departmentId.options = opt(cascade(o, { schoolId: filters.schoolId }).departments);
  return keys.map((key) => (
    <Select key={key} aria-label={all[key].label} value={filters[key]} placeholder={all[key].placeholder} options={all[key].options}
      onChange={(e) => update({ [key]: e.target.value, ...Object.fromEntries(all[key].clears.filter((k) => keys.includes(k)).map((k) => [k, ''])) })} />
  ));
}

/**
 * Create a run of classes in one step, e.g. A1–A7 of B.Tech AI & DS year 1. A class is its section code.
 * Existing classes are skipped.
 */
function RangeDialog({ options: o, onClose, onSaved }) {
  const toast = useToast();
  return (
    <EntityFormModal open onClose={onClose} title="Add classes in a range" submitLabel="Create classes"
      description="For example prefix A from 1 to 7 makes classes A1, A2 … A7. Each class gets the same department, programme, batch, session and year."
      initialValues={{ schoolId: '', programmeId: '', departmentId: '', batchId: '', academicYearId: '', studentYear: '', prefix: 'A', from: '1', to: '7', namePrefix: '' }}
      validate={(v) => ({ ...(!v.departmentId && { departmentId: 'Choose a department' }), ...(!v.studentYear && { studentYear: 'Choose a year' }) })}
      onSubmit={async (v) => {
        const result = await adminApi.academic.createClassRange({
          departmentId: Number(v.departmentId), programmeId: v.programmeId ? Number(v.programmeId) : null, batchId: v.batchId ? Number(v.batchId) : null,
          academicYearId: v.academicYearId ? Number(v.academicYearId) : null, studentYear: Number(v.studentYear), prefix: v.prefix, from: Number(v.from), to: Number(v.to),
          namePrefix: v.namePrefix,
        });
        toast.success(`${result.created.length} class(es) created${result.skipped.length ? `, ${result.skipped.length} already existed` : ''}.`);
        onSaved();
      }}>
      {({ values, set, errors }) => {
        const c = cascade(o, values);
        const pick = (name, clears) => (e) => { set(name)(e.target.value); clears.forEach((k) => set(k)('')); };
        const codes = /^[A-Za-z]{1,6}$/.test(values.prefix) && Number(values.to) >= Number(values.from)
          ? Array.from({ length: Math.min(Number(values.to) - Number(values.from) + 1, 30) }, (_, i) => `${values.prefix.toUpperCase()}${Number(values.from) + i}`) : [];
        const sel = (name, label, items, placeholder, onChange = set(name), props = {}) => (
          <FormField label={label} htmlFor={`rg-${name}`} error={errors[name]} {...props}>
            <Select id={`rg-${name}`} value={values[name]} onChange={onChange} options={items} placeholder={placeholder} />
          </FormField>
        );
        return (
          <div className="grid gap-4 sm:grid-cols-2">
            {sel('schoolId', 'School', opt(o.schools), 'Any school', pick('schoolId', ['programmeId', 'departmentId']))}
            {sel('programmeId', 'Degree programme', opt(c.programmes), 'Any programme', pick('programmeId', ['departmentId']))}
            {sel('departmentId', 'Department', opt(c.departments), 'Choose a department', set('departmentId'), { required: true })}
            {sel('studentYear', 'Year of study', c.years.map((y) => ({ value: String(y.year), label: y.label })), 'Choose a year', set('studentYear'), { required: true })}
            {sel('batchId', 'Batch', o.batches.map((b) => ({ value: String(b.id), label: b.label })), 'Any batch')}
            {sel('academicYearId', 'Academic session', o.academicYears.map((y) => ({ value: String(y.id), label: y.isCurrent ? `${y.label} (current)` : y.label })), 'Any session')}
            <FormField label="Class prefix" htmlFor="rg-prefix" error={errors.prefix} required><Input id="rg-prefix" value={values.prefix} onChange={set('prefix')} maxLength={6} className="uppercase" /></FormField>
            <div className="grid grid-cols-2 gap-2">
              <FormField label="From" htmlFor="rg-from" error={errors.from} required><Input id="rg-from" type="number" min={0} max={99} value={values.from} onChange={set('from')} /></FormField>
              <FormField label="To" htmlFor="rg-to" error={errors.to} required><Input id="rg-to" type="number" min={0} max={99} value={values.to} onChange={set('to')} /></FormField>
            </div>
            <FormField label="Name prefix" htmlFor="rg-namePrefix" error={errors.namePrefix} hint="Optional, e.g. AIDS → “AIDS A1”."><Input id="rg-namePrefix" value={values.namePrefix} onChange={set('namePrefix')} maxLength={60} /></FormField>
            <div className="sm:col-span-2 space-y-2 text-sm">
              <p className="text-slate-700">Classes: <strong>{codes.length ? codes.map((code) => `${values.namePrefix.trim() ? `${values.namePrefix.trim()} ` : ''}${code}`).join(', ') : '—'}</strong></p>
            </div>
          </div>
        );
      }}
    </EntityFormModal>
  );
}

const FILTER_KEYS = ['q', 'status', 'schoolId', 'departmentId', 'programmeId', 'batchId', 'academicYearId', 'studentYear'];

function EntityList({ entity, options, onChanged }) {
  const toast = useToast();
  const tab = ENTITY_TABS.find((t) => t.value === entity);
  const { filters, page, update, setPage, clear, queryKey } = useFilters(FILTER_KEYS);
  const params = {
    q: filters.q, active: filters.status === 'active' ? 'true' : filters.status === 'archived' ? 'false' : undefined, page, pageSize: PAGE_SIZE,
    ...Object.fromEntries((ENTITY_FILTERS[entity] ?? []).map((k) => [k, filters[k]])),
  };
  const { data, loading, error, reload } = useAsync((signal) => adminApi.academic.list(entity, params, { signal }), [entity, queryKey]);
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(null);
  const done = () => { setDialog(null); reload(); onChanged(); };
  const run = async (key, action, message) => {
    setBusy(key);
    try {
      await action();
      toast.success(message);
      done();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };
  const label = (r) => r.name ?? r.label ?? r.code;
  const save = saver(entity);
  const columns = [
    ...COLUMNS[entity],
    { key: 'counts', header: 'Records', render: (r) => <span className="text-sm text-slate-600">{Object.entries(r.counts ?? {}).map(([k, n]) => `${n} ${k}`).join(' · ')}</span> },
    { key: 'updatedAt', header: 'Updated', render: (r) => (r.updatedAt || r.createdAt ? formatDate(r.updatedAt ?? r.createdAt) : '—') },
    { key: 'isActive', header: 'Active', render: (r) => <Switch checked={r.isActive} label={`${r.isActive ? 'Archive' : 'Restore'} ${label(r)}`} disabled={busy === `t${r.id}`}
      onChange={() => setDialog({ type: 'toggle', entry: r })} /> },
    { key: 'actions', header: '', render: (r) => (
      <div className="flex justify-end gap-1">
        {entity !== 'sections' && <Button size="sm" variant="ghost" leftIcon={PencilLine} aria-label={`Edit ${label(r)}`} onClick={() => setDialog({ type: 'form', entry: r })} />}
        {save.remove && <Button size="sm" variant="ghost" leftIcon={Trash2} aria-label={`Remove ${label(r)}`} onClick={() => setDialog({ type: 'delete', entry: r })} />}
      </div>
    ) },
  ];
  const entry = dialog?.entry;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <p className="max-w-2xl text-sm text-slate-600">{tab.help}</p>
        <div className="flex flex-wrap gap-2">
          {entity === 'classes' && <Button variant="secondary" leftIcon={Layers} onClick={() => setDialog({ type: 'range' })}>Add classes A1–A7…</Button>}
          <Button leftIcon={Plus} onClick={() => setDialog({ type: 'form' })}>Add {tab.singular}</Button>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBar className="w-full sm:w-64" value={filters.q} onSearch={(q) => update({ q })} placeholder={`Search ${tab.label.toLowerCase()}…`} label={`Search ${tab.label.toLowerCase()}`} />
        <Select aria-label="Status" value={filters.status} onChange={(e) => update({ status: e.target.value })} placeholder="Active and archived"
          options={[{ value: 'active', label: 'Active' }, { value: 'archived', label: 'Archived' }]} />
        <ListFilters entity={entity} o={options} filters={filters} update={update} />
        {FILTER_KEYS.some((k) => filters[k]) && <Button size="sm" variant="ghost" onClick={clear}>Clear filters</Button>}
      </div>
      <Card className="overflow-hidden">
        <DataTable columns={columns} data={data?.items} loading={loading && !data} error={error} onRetry={reload} empty={{ icon: GraduationCap, title: `No ${tab.label.toLowerCase()} found` }} />
      </Card>
      {data?.meta && <Pagination className="mt-4" page={page} pageSize={PAGE_SIZE} total={data.meta.total} onPageChange={setPage} />}
      {dialog?.type === 'range' && <RangeDialog options={options} onClose={() => setDialog(null)} onSaved={done} />}
      {dialog?.type === 'form' && <EntryDialog entity={entity} entry={entry} options={options} onClose={() => setDialog(null)} onSaved={done} />}
      <ConfirmDialog open={dialog?.type === 'toggle'} onClose={() => setDialog(null)} loading={busy === 'toggle'} confirmLabel={entry?.isActive ? 'Archive' : 'Restore'}
        title={`${entry?.isActive ? 'Archive' : 'Restore'} ${entry ? label(entry) : ''}?`}
        message={entry?.isActive ? 'It stays on existing records but is no longer offered in forms, filters and imports.' : 'It will be offered in forms, filters and imports again.'}
        onConfirm={() => run('toggle', () => save.update(entry.id, { isActive: !entry.isActive }), entry.isActive ? 'Archived.' : 'Restored.')} />
      <ConfirmDialog open={dialog?.type === 'delete'} onClose={() => setDialog(null)} loading={busy === 'delete'} confirmLabel="Remove"
        title={`Remove ${entry ? label(entry) : ''}?`} message="Only unused entries can be removed. One that students, classes or departments use must be archived instead, so their records keep it."
        onConfirm={() => run('delete', () => save.remove(entry.id), 'Removed.')} />
    </>
  );
}

/** Admin › Academic Management › one master list (/admin/academic/:entity). */
export default function AcademicListPage() {
  const { entity } = useParams();
  const navigate = useNavigate();
  const tab = ENTITY_TABS.find((t) => t.value === entity);
  useDocumentTitle(tab?.label ?? 'Academic Management');
  const options = useAsync((signal) => adminApi.academic.options({ signal }), []);
  if (!tab) return <Navigate to="/admin/academic" replace />;
  return (
    <>
      <PageHeader title={tab.label} description="Academic Management: the master data every student record, faculty assignment, approval, import and report uses by ID." />
      <Tabs className="mb-6" tabs={ENTITY_TABS} value={entity} onChange={(value) => navigate(`/admin/academic/${value}`)} ariaLabel="Academic lists" />
      {!options.data ? (
        <Card className="p-6 text-sm text-slate-500">{options.error ? getErrorMessage(options.error) : 'Loading…'}</Card>
      ) : <EntityList key={entity} entity={entity} options={options.data} onChanged={options.reload} />}
    </>
  );
}
