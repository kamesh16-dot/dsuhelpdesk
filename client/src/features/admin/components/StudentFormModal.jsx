import { useEffect, useMemo, useState } from 'react';
import { adminApi } from '@/api/admin.api.js';
import Alert from '@/components/ui/Alert.jsx';
import Button from '@/components/ui/Button.jsx';
import FormField from '@/components/ui/FormField.jsx';
import Input from '@/components/ui/Input.jsx';
import Modal from '@/components/ui/Modal.jsx';
import Select from '@/components/ui/Select.jsx';
import Switch from '@/components/ui/Switch.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useToast } from '@/hooks/useToast.js';
import { getErrorMessage, getFieldErrors } from '@/utils/errors.js';

const YEARS = [1, 2, 3, 4, 5, 6].map((y) => ({ value: y, label: `Year ${y}` }));
const FIELDS = ['fullName', 'registerNumber', 'rollNumber', 'email', 'mobile', 'alternateMobile', 'department', 'academicYear', 'section', 'admissionDate', 'expectedGraduationDate', 'bedNumber'];
/** Master-data links, sent as IDs (empty = none). */
const LINKS = ['programmeId', 'batchId', 'classId', 'academicYearId'];
const REQUIRED = ['fullName', 'registerNumber', 'email', 'mobile', 'department', 'academicYear'];

function initialForm(student) {
  const form = Object.fromEntries(FIELDS.map((f) => [f, student?.[f] ?? '']));
  form.academicYear = student?.academicYear ? String(student.academicYear) : '';
  form.programmeId = student?.programme?.id ? String(student.programme.id) : '';
  form.classId = student?.class?.id ? String(student.class.id) : '';
  form.batchId = student?.batchId ? String(student.batchId) : '';
  form.academicYearId = student?.academicYearId ? String(student.academicYearId) : '';
  form.hostelId = student?.room?.hostel.id ? String(student.room.hostel.id) : '';
  form.blockId = student?.room?.block.id ? String(student.room.block.id) : '';
  form.floorId = student?.room?.floor?.id ? String(student.room.floor.id) : '';
  form.roomId = student?.room?.id ? String(student.room.id) : '';
  form.schoolId = student?.school?.id ? String(student.school.id) : '';
  form.active = true;
  return form;
}

/**
 * Add a student to the roster, or edit one. A roster entry (manual or Excel)
 * has no account until the student registers by QR with an email OTP, so no
 * password is ever created here and the email/phone are never marked verified.
 * mode: 'create' | 'roster' | 'account'. Accounts change rooms through Transfer.
 * `defaults` (create only, keep it stable/memoized): pre-filled values in the shape of a student, e.g. a class's department and year.
 */
export default function StudentFormModal({ open, mode = 'create', student, defaults, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(() => initialForm(student ?? defaults));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState(false);
  const options = useAsync((signal) => adminApi.students.formOptions({ signal }), []);
  const rooms = useAsync(
    (signal) => (form.blockId ? adminApi.students.roomOptions({ blockId: form.blockId, floorId: form.floorId }, { signal }) : Promise.resolve([])),
    [form.blockId, form.floorId],
  );
  const account = mode === 'account';

  useEffect(() => {
    if (open) {
      setForm(initialForm(student ?? defaults));
      setErrors({});
      setFormError('');
      setConfirmEmail(false);
    }
  }, [open, student, defaults]);

  const hostels = useMemo(() => options.data?.hostels ?? [], [options.data]);
  const blocks = useMemo(() => hostels.find((h) => String(h.id) === form.hostelId)?.blocks ?? [], [hostels, form.hostelId]);
  const floors = useMemo(() => blocks.find((b) => String(b.id) === form.blockId)?.floors ?? [], [blocks, form.blockId]);
  const allDepartments = (options.data?.departments ?? []).filter((d) => d.isActive || d.name === form.department);
  const departmentId = allDepartments.find((d) => d.name === form.department)?.id;
  // The school follows the department; choosing a school first narrows the departments.
  const departmentSchool = allDepartments.find((d) => d.name === form.department)?.schoolId;
  const schoolId = form.schoolId || (departmentSchool ? String(departmentSchool) : '');
  const schools = options.data?.schools ?? [];
  const departments = allDepartments.filter((d) => !schoolId || String(d.schoolId) === schoolId || d.name === form.department);
  const chooseSchool = (value) => {
    const keep = !value || String(departmentSchool) === value;
    set({ schoolId: value, ...(!keep && { department: '', programmeId: '', classId: '' }) });
  };
  // A programme is offered by one or more departments; a class belongs to one (and narrows to the chosen programme and batch).
  const programmes = (options.data?.programmes ?? []).filter((p) => (p.departmentIds ?? []).includes(departmentId) || String(p.id) === form.programmeId);
  const classes = (options.data?.classes ?? []).filter((c) => (c.departmentId === departmentId
    && (!form.programmeId || !c.programmeId || String(c.programmeId) === form.programmeId)
    && (!form.batchId || !c.batchId || String(c.batchId) === form.batchId)) || String(c.id) === form.classId);
  const ids = (items, label = (x) => x.name) => items.map((x) => ({ value: String(x.id), label: label(x) }));
  // A class is its section (A1 …) and decides the year, programme and batch, so choosing one fills them in; no class = no section.
  const chooseClass = (classId) => {
    const c = classes.find((x) => String(x.id) === classId);
    set({ classId, section: c?.section ?? '', ...(c && { academicYear: String(c.studentYear), ...(c.programmeId && { programmeId: String(c.programmeId) }), ...(c.batchId && { batchId: String(c.batchId) }) }) });
  };
  const set = (changes) => setForm((f) => ({ ...f, ...changes }));
  const field = (name) => ({ id: `sf-${name}`, value: form[name], onChange: (e) => set({ [name]: e.target.value }), error: errors[name] });
  const emailChanged = account && student && form.email.trim().toLowerCase() !== (student.email ?? '').toLowerCase();

  async function submit(event) {
    event.preventDefault();
    const missing = Object.fromEntries(REQUIRED.filter((f) => !String(form[f] ?? '').trim()).map((f) => [f, 'Required']));
    if (Object.keys(missing).length) {
      setErrors(missing);
      return;
    }
    const body = Object.fromEntries(FIELDS.map((f) => [f, String(form[f] ?? '').trim() || null]));
    body.academicYear = Number(form.academicYear) || form.academicYear;
    for (const key of LINKS) body[key] = form[key] ? Number(form[key]) : null;
    if (!account) body.roomId = form.roomId ? Number(form.roomId) : null;
    if (account) {
      delete body.registerNumber;
      if (emailChanged) body.confirmEmailChange = confirmEmail;
    }
    if (mode === 'create') body.accountStatus = form.active ? 'active' : 'inactive';
    setSaving(true);
    setFormError('');
    try {
      const saved = mode === 'create'
        ? await adminApi.students.create(body)
        : mode === 'roster'
          ? await adminApi.students.updateRoster(student.registryId ?? student.id, body)
          : await adminApi.students.update(student.id, body);
      toast.success(mode === 'create' ? 'Student added. They activate their account by scanning the hostel QR code.' : 'Student details saved.');
      onSaved?.(saved);
      onClose();
    } catch (err) {
      setErrors(getFieldErrors(err) ?? {});
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const title = mode === 'create' ? 'Add student' : 'Edit student';
  return (
    <Modal open={open} onClose={saving ? () => {} : onClose} title={title} size="xl"
      description={mode === 'create' ? 'Adds the student to the hostel roster. No password is created and no email is sent: the student activates their account through QR registration.' : undefined}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" form="student-form" loading={saving}>{mode === 'create' ? 'Add student' : 'Save changes'}</Button>
        </>
      )}>
      <form id="student-form" onSubmit={submit} noValidate className="space-y-5">
        {formError && <Alert tone="error">{formError}</Alert>}
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-semibold text-slate-900">Personal details</legend>
          <FormField label="Full name" htmlFor="sf-fullName" required error={errors.fullName}><Input {...field('fullName')} autoComplete="off" /></FormField>
          <FormField label="Register number" htmlFor="sf-registerNumber" required error={errors.registerNumber}
            hint={account ? 'The register number cannot change after registration.' : 'The university registration number.'}>
            <Input {...field('registerNumber')} disabled={account} className="font-mono uppercase" />
          </FormField>
          <FormField label="Roll number" htmlFor="sf-rollNumber" error={errors.rollNumber} hint="Leave empty when it is the same as the register number.">
            <Input {...field('rollNumber')} className="font-mono uppercase" maxLength={30} />
          </FormField>
          <FormField label="Email" htmlFor="sf-email" required error={errors.email}><Input type="email" {...field('email')} /></FormField>
          <FormField label="Mobile" htmlFor="sf-mobile" required error={errors.mobile}><Input type="tel" {...field('mobile')} /></FormField>
          <FormField label="Alternate mobile" htmlFor="sf-alternateMobile" error={errors.alternateMobile}><Input type="tel" {...field('alternateMobile')} /></FormField>
        </fieldset>
        {emailChanged && (
          <Alert tone="warning">
            The student signs in with this email address. <label className="ml-1 inline-flex items-center gap-2 font-medium">
              <input type="checkbox" checked={confirmEmail} onChange={(e) => setConfirmEmail(e.target.checked)} /> Confirm email change
            </label>
          </Alert>
        )}

        <fieldset className="grid gap-4 sm:grid-cols-3">
          <legend className="mb-2 text-sm font-semibold text-slate-900">Academic details</legend>
          <FormField label="School" htmlFor="sf-schoolId" hint="Narrows the departments to choose from.">
            <Select id="sf-schoolId" value={schoolId} onChange={(e) => chooseSchool(e.target.value)} placeholder="All schools" options={ids(schools)} />
          </FormField>
          <FormField label="Department" htmlFor="sf-department" required error={errors.department}>
            <Select {...field('department')} onChange={(e) => set({ department: e.target.value, programmeId: '', classId: '', schoolId: String(allDepartments.find((d) => d.name === e.target.value)?.schoolId ?? '') })} placeholder="Choose department"
              options={departments.map((d) => ({ value: d.name, label: d.code ? `${d.name} (${d.code})` : d.name }))} />
          </FormField>
          <FormField label="Programme" htmlFor="sf-programmeId" error={errors.programmeId} hint={student?.course && !student?.programme ? `Recorded as “${student.course}”.` : undefined}>
            <Select {...field('programmeId')} placeholder={programmes.length ? 'Choose programme' : 'None for this department'} options={ids(programmes)} disabled={!programmes.length && !form.programmeId} />
          </FormField>
          <FormField label="Class (section)" htmlFor="sf-classId" error={errors.classId || errors.section}
            hint={form.section && !form.classId ? `Section ${form.section} is recorded without a class; choose its class.` : 'Sets the year, programme and batch.'}>
            <Select {...field('classId')} onChange={(e) => chooseClass(e.target.value)} placeholder={classes.length ? 'No class' : 'None for this department'}
              options={ids(classes, (c) => [c.section && c.section !== c.name ? `${c.name} (${c.section})` : c.name, `Year ${c.studentYear}`, c.mentor && `Mentor: ${c.mentor.name}`].filter(Boolean).join(' · '))} />
          </FormField>
          <FormField label="Year of study" htmlFor="sf-academicYear" required error={errors.academicYear}>
            <Select {...field('academicYear')} placeholder="Choose year" options={YEARS} />
          </FormField>
          <FormField label="Batch" htmlFor="sf-batchId" error={errors.batchId} hint={student?.batch && !student?.batchId ? `Recorded as “${student.batch}”.` : undefined}>
            <Select {...field('batchId')} placeholder="Choose batch" options={(options.data?.batches ?? []).map((b) => ({ value: String(b.id), label: b.label }))} />
          </FormField>
          <FormField label="Academic year (session)" htmlFor="sf-academicYearId" error={errors.academicYearId}>
            <Select {...field('academicYearId')} placeholder="Choose session" options={(options.data?.academicYears ?? []).map((y) => ({ value: String(y.id), label: y.isCurrent ? `${y.label} (current)` : y.label }))} />
          </FormField>
          <FormField label="Admission date" htmlFor="sf-admissionDate" error={errors.admissionDate}><Input type="date" {...field('admissionDate')} /></FormField>
          <FormField label="Expected graduation" htmlFor="sf-expectedGraduationDate" error={errors.expectedGraduationDate}><Input type="date" {...field('expectedGraduationDate')} /></FormField>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-3">
          <legend className="mb-2 text-sm font-semibold text-slate-900">Hostel allocation</legend>
          {account ? (
            <p className="text-sm text-slate-600 sm:col-span-3">Use <strong>Transfer room</strong> on the student's page to change a registered student's room.</p>
          ) : (
            <>
              <FormField label="Hostel" htmlFor="sf-hostel">
                <Select id="sf-hostel" value={form.hostelId} onChange={(e) => set({ hostelId: e.target.value, blockId: '', floorId: '', roomId: '' })} placeholder="No room yet" options={hostels.map((h) => ({ value: h.id, label: `${h.code} · ${h.name}` }))} />
              </FormField>
              <FormField label="Block" htmlFor="sf-block">
                <Select id="sf-block" value={form.blockId} disabled={!form.hostelId} onChange={(e) => set({ blockId: e.target.value, floorId: '', roomId: '' })} placeholder="Choose block" options={blocks.map((b) => ({ value: b.id, label: b.name }))} />
              </FormField>
              <FormField label="Floor" htmlFor="sf-floor">
                <Select id="sf-floor" value={form.floorId} disabled={!form.blockId} onChange={(e) => set({ floorId: e.target.value, roomId: '' })} placeholder="Any floor" options={floors.map((f) => ({ value: f.id, label: f.label || `Floor ${f.number}` }))} />
              </FormField>
              <FormField label="Room" htmlFor="sf-roomId" error={errors.roomId} hint={form.blockId && rooms.loading ? 'Loading rooms…' : 'Free beds exclude beds reserved for other students.'}>
                <Select id="sf-roomId" value={form.roomId} disabled={!form.blockId} onChange={(e) => set({ roomId: e.target.value })} placeholder="Choose room"
                  options={(rooms.data ?? []).map((r) => ({ value: r.id, label: `${r.roomNumber} · ${r.free} of ${r.capacity} free`, disabled: r.free === 0 && String(r.id) !== String(student?.room?.id ?? '') }))} />
              </FormField>
              <FormField label="Bed" htmlFor="sf-bedNumber" error={errors.bedNumber}><Input {...field('bedNumber')} placeholder="Optional" /></FormField>
            </>
          )}
        </fieldset>
        {mode === 'create' && <Switch checked={form.active} onChange={(active) => set({ active })} label="Allow this student to register (active)" />}
      </form>
    </Modal>
  );
}
