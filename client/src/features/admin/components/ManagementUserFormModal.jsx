import { useEffect, useRef, useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import { adminApi } from '@/api/admin.api.js';
import Button from '@/components/ui/Button.jsx';
import FormField from '@/components/ui/FormField.jsx';
import Input from '@/components/ui/Input.jsx';
import Select from '@/components/ui/Select.jsx';
import { MANAGED_ROLES, ROLE_META } from '@/constants/roles.js';
import { useAsync } from '@/hooks/useAsync.js';
import EntityFormModal from './EntityFormModal.jsx';

const SCOPE_HINT = {
  admin: 'Admins see everything; no scope needed.',
  warden: 'Wardens see complaints and students only in these hostels (or blocks). With no hostel they see nothing.',
  estate_manager: 'Choose the departments and/or hostels this estate manager oversees, or tick “Covers all hostels and departments”.',
  supervisor: 'Supervisors receive complaints routed to these departments, and assign those departments’ staff. Add hostels to limit them to complaints from those hostels (e.g. Boys Hostel only); leave hostels empty for every hostel.',
  mentor: 'Choose the classes or students of this mentor under Faculty Assignments afterwards. With a home department, they can only mentor students of that department.',
  hod: 'Saving makes this person the HOD of their home department (if that department already has an HOD, they are replaced and waiting applications move to this person). They can only head their home department.',
  ad: 'Choose the school of this AD here, or single departments under Faculty Assignments afterwards.',
  dean: 'Choose the school of this dean here. Other schools can be added under Faculty Assignments.',
};

/**
 * Employee ID: a new account gets the next free ID of its role (e.g. MEN-004), which can be typed over.
 * Changing the role replaces the generated ID, never one that was typed. "Generate" fetches a fresh one.
 */
function EmployeeCodeField({ role, value, onChange, error, editing }) {
  const generated = useRef('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const generate = async (force) => {
    setBusy(true);
    setFailed(false);
    try {
      const { employeeCode } = await adminApi.users.nextEmployeeCode(role);
      if (force || !value || value === generated.current) onChange(employeeCode);
      generated.current = employeeCode;
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    if (!editing) generate(false);
    // Only a role change regenerates; typing must not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, editing]);
  const hint = failed ? 'Couldn’t generate an ID; type one, or leave it empty to have one assigned.' : editing ? 'Used to sign in, along with the email.' : 'Generated automatically; you can change it. Used to sign in, along with the email.';
  return (
    <FormField label="Employee ID" htmlFor="mu-code" required={editing} error={error} hint={hint}>
      <div className="flex gap-2">
        <Input id="mu-code" value={value} onChange={(event) => onChange(event.target.value)} placeholder="e.g. MEN-001" className="uppercase" />
        <Button variant="secondary" leftIcon={RefreshCw} loading={busy} onClick={() => generate(true)} aria-label="Generate employee ID">Generate</Button>
      </div>
    </FormField>
  );
}

/**
 * Create or edit a management account (including mentors, HODs and deans).
 * Hostel scopes apply to wardens (and optionally estate managers);
 * department scopes to supervisors and estate managers.
 */
export default function ManagementUserFormModal({ open, user, defaultRole = 'warden', fixedRole = false, hostels = [], departments = [], onClose, onSubmit }) {
  const editing = Boolean(user);
  const academic = useAsync((signal) => adminApi.academic.options({ signal }), []);
  const homeRole = (role) => role === 'mentor' || role === 'hod';
  const schoolRole = (role) => homeRole(role) || role === 'ad' || role === 'dean';
  // A dean's or AD's schools are assignments: set here when creating, changed under Faculty Assignments.
  const assignedSchool = (role) => role === 'ad' || role === 'dean';
  const schoolName = (id) => academic.data?.schools?.find((school) => school.id === id)?.name ?? 'School';
  const initialValues = {
    role: user?.role ?? defaultRole,
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    mobile: user?.mobile ?? '',
    employeeCode: user?.employeeCode ?? '',
    designation: user?.designation ?? '',
    hostelScopes: (user?.hostelScopes ?? []).map((scope) => ({ hostelId: String(scope.hostelId), blockId: scope.blockId ? String(scope.blockId) : '' })),
    departmentIds: (user?.departments ?? []).map((department) => department.id),
    academicDepartmentId: user?.academicDepartment?.id ? String(user.academicDepartment.id) : '',
    schoolId: user?.schools?.[0]?.id ? String(user.schools[0].id) : '',
    adDepartmentId: '',
    // An existing estate manager without scopes already covers everything.
    coversAllAreas: Boolean(user && user.role === 'estate_manager' && !user.hostelScopes?.length && !user.departments?.length),
  };

  const validate = (values) => {
    const errors = {};
    if (values.fullName.trim().length < 2) errors.fullName = 'Enter the full name';
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = 'Enter a valid email address';
    const code = values.employeeCode.trim();
    if ((editing || code) && !/^[A-Za-z0-9-]{3,30}$/.test(code)) errors.employeeCode = 'Use 3–30 letters, digits or dashes';
    if (values.hostelScopes.some((scope) => !scope.hostelId)) errors.hostelScopes = 'Choose a hostel for every row, or remove the empty row';
    if (values.role === 'estate_manager' && !values.hostelScopes.length && !values.departmentIds.length && !values.coversAllAreas) {
      errors.departmentIds = 'Choose at least one department or hostel, or tick “Covers all hostels and departments”';
    }
    return errors;
  };

  const submit = (values) => {
    const usesHostels = ['warden', 'estate_manager', 'supervisor'].includes(values.role);
    const usesDepartments = values.role === 'supervisor' || values.role === 'estate_manager';
    const body = {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      mobile: values.mobile.trim() || null,
      employeeCode: values.employeeCode.trim() || undefined,
      designation: values.designation.trim() || (editing ? null : undefined),
      hostelScopes: usesHostels ? values.hostelScopes.map((scope) => ({ hostelId: Number(scope.hostelId), blockId: scope.blockId ? Number(scope.blockId) : null })) : [],
      departmentIds: usesDepartments ? values.departmentIds : [],
      ...(values.role === 'estate_manager' && { coversAllAreas: values.coversAllAreas }),
      ...(homeRole(values.role) && { academicDepartmentId: values.academicDepartmentId ? Number(values.academicDepartmentId) : null }),
      ...(schoolRole(values.role) && !(editing && assignedSchool(values.role)) && values.schoolId && { schoolId: Number(values.schoolId) }),
      ...(!editing && values.role === 'ad' && values.adDepartmentId && { adDepartmentId: Number(values.adDepartmentId) }),
    };
    if (!editing) body.role = values.role;
    return onSubmit(body);
  };

  return (
    <EntityFormModal
      open={open}
      onClose={onClose}
      size="lg"
      title={editing ? `Edit ${user.fullName}` : fixedRole ? `Add ${ROLE_META[defaultRole]?.label ?? 'user'}` : 'Add management user'}
      description={editing ? `${ROLE_META[user.role]?.label}. The role cannot be changed; create a new account instead.` : 'A temporary password is generated and shown once.'}
      initialValues={initialValues}
      validate={validate}
      submitLabel={editing ? 'Save changes' : 'Create account'}
      onSubmit={submit}
    >
      {({ values, set, errors }) => {
        const role = values.role;
        const setScopes = (next) => set('hostelScopes')(next);
        return (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {/* A role page (Mentors, HODs…) already decides the role, and an account's role never changes. */}
              {!editing && !fixedRole && (
                <FormField label="Role" htmlFor="mu-role" required error={errors.role}>
                  <Select
                    id="mu-role"
                    value={role}
                    onChange={set('role')}
                    options={MANAGED_ROLES.map((value) => ({ value, label: ROLE_META[value].label }))}
                  />
                </FormField>
              )}
              <EmployeeCodeField role={role} value={values.employeeCode} onChange={set('employeeCode')} error={errors.employeeCode} editing={editing} />
              <FormField label="Full name" htmlFor="mu-name" required error={errors.fullName}>
                <Input id="mu-name" value={values.fullName} onChange={set('fullName')} />
              </FormField>
              <FormField label="Designation" htmlFor="mu-designation" error={errors.designation}>
                <Input id="mu-designation" value={values.designation} onChange={set('designation')} placeholder="e.g. Deputy Warden" />
              </FormField>
              <FormField label="Email" htmlFor="mu-email" required error={errors.email}>
                <Input id="mu-email" type="email" value={values.email} onChange={set('email')} />
              </FormField>
              <FormField label="Mobile" htmlFor="mu-mobile" error={errors.mobile}>
                <Input id="mu-mobile" value={values.mobile} onChange={set('mobile')} placeholder="10-digit mobile" />
              </FormField>
            </div>

            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">{SCOPE_HINT[role]}</p>

            {schoolRole(role) && (
              <div className="grid gap-4 sm:grid-cols-2">
                {editing && assignedSchool(role) ? (
                  <FormField label="School" hint="Change it under Faculty Assignments.">
                    <p className="py-2 text-sm text-slate-800">{user.universityWide ? 'All schools' : user.schools?.map((school) => school.name).join(', ') || 'Not assigned'}</p>
                  </FormField>
                ) : (
                  <FormField label="School" htmlFor="mu-schoolId" error={errors.schoolId}
                    hint={role === 'dean' ? 'Replaces the school’s current Dean, if any.' : role === 'ad' ? 'With no department, replaces the school’s current AD, if any.' : 'Narrows the departments to choose from.'}>
                    <Select id="mu-schoolId" value={values.schoolId} placeholder={assignedSchool(role) ? 'Assign later' : 'Any school'}
                      onChange={(event) => {
                        const schoolId = event.target.value;
                        set('schoolId')(schoolId);
                        const departmentsOf = (id) => academic.data?.departments?.find((d) => String(d.id) === id);
                        const home = departmentsOf(values.academicDepartmentId);
                        if (schoolId && home && String(home.schoolId) !== schoolId) set('academicDepartmentId')('');
                        const adDepartment = departmentsOf(values.adDepartmentId);
                        if (schoolId && adDepartment && String(adDepartment.schoolId) !== schoolId) set('adDepartmentId')('');
                      }}
                      options={(academic.data?.schools ?? []).filter((school) => school.isActive !== false).map((school) => ({ value: String(school.id), label: school.name }))} />
                  </FormField>
                )}
                {role === 'ad' && !editing && (
                  <FormField label="Department" htmlFor="mu-adDepartmentId" error={errors.adDepartmentId} hint="Optional. Leave empty to cover the whole school.">
                    <Select id="mu-adDepartmentId" value={values.adDepartmentId} placeholder="Whole school"
                      onChange={(event) => {
                        set('adDepartmentId')(event.target.value);
                        const department = academic.data?.departments?.find((d) => String(d.id) === event.target.value);
                        if (department) set('schoolId')(String(department.schoolId));
                      }}
                      options={(academic.data?.departments ?? []).filter((d) => d.schoolId && (!values.schoolId || String(d.schoolId) === values.schoolId))
                        .map((d) => ({ value: String(d.id), label: values.schoolId ? d.name : `${d.name} · ${schoolName(d.schoolId)}` }))} />
                  </FormField>
                )}
                {homeRole(role) && (
                  <FormField label="Home department" htmlFor="mu-academicDepartmentId" error={errors.academicDepartmentId} hint="The academic department this person belongs to.">
                    <Select id="mu-academicDepartmentId" value={values.academicDepartmentId} placeholder="Not set"
                      onChange={(event) => {
                        set('academicDepartmentId')(event.target.value);
                        const home = academic.data?.departments?.find((d) => String(d.id) === event.target.value);
                        if (home) set('schoolId')(String(home.schoolId));
                      }}
                      options={(academic.data?.departments ?? []).filter((d) => d.schoolId && (!values.schoolId || String(d.schoolId) === values.schoolId))
                        .map((d) => ({ value: String(d.id), label: values.schoolId ? d.name : `${d.name} · ${schoolName(d.schoolId)}` }))} />
                  </FormField>
                )}
              </div>
            )}

            {['warden', 'estate_manager', 'supervisor'].includes(role) && (
              <FormField label="Hostel scope" error={errors.hostelScopes}>
                <div className="space-y-2">
                  {values.hostelScopes.map((scope, index) => {
                    const blocks = hostels.find((hostel) => String(hostel.id) === scope.hostelId)?.blocks ?? [];
                    const update = (patch) => setScopes(values.hostelScopes.map((item, i) => (i === index ? { ...item, ...patch } : item)));
                    return (
                      <div key={index} className="flex gap-2">
                        <div className="flex-1">
                          <Select
                            aria-label="Hostel"
                            value={scope.hostelId}
                            onChange={(event) => update({ hostelId: event.target.value, blockId: '' })}
                            placeholder="Choose hostel"
                            options={hostels.map((hostel) => ({ value: String(hostel.id), label: hostel.name }))}
                          />
                        </div>
                        <div className="flex-1">
                          <Select
                            aria-label="Block"
                            value={scope.blockId}
                            onChange={(event) => update({ blockId: event.target.value })}
                            placeholder="Whole hostel"
                            disabled={!scope.hostelId}
                            options={blocks.map((block) => ({ value: String(block.id), label: block.name }))}
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Remove hostel"
                          leftIcon={Trash2}
                          onClick={() => setScopes(values.hostelScopes.filter((_, i) => i !== index))}
                        />
                      </div>
                    );
                  })}
                  <Button variant="secondary" size="sm" leftIcon={Plus} onClick={() => setScopes([...values.hostelScopes, { hostelId: '', blockId: '' }])}>
                    Add hostel
                  </Button>
                </div>
              </FormField>
            )}

            {(role === 'supervisor' || role === 'estate_manager') && (
              <FormField label="Departments" error={errors.departmentIds}>
                <div className="grid gap-2 sm:grid-cols-2">
                  {departments.map((department) => {
                    const checked = values.departmentIds.includes(department.id);
                    return (
                      <label key={department.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                        <input
                          type="checkbox"
                          className="size-4 rounded border-slate-300"
                          checked={checked}
                          onChange={() =>
                            set('departmentIds')(checked ? values.departmentIds.filter((id) => id !== department.id) : [...values.departmentIds, department.id])
                          }
                        />
                        {department.name}
                        {!department.isActive && <span className="text-xs text-slate-400">(inactive)</span>}
                      </label>
                    );
                  })}
                </div>
                {role === 'estate_manager' && (
                  <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      className="size-4 rounded border-slate-300"
                      checked={values.coversAllAreas}
                      onChange={(event) => set('coversAllAreas')(event.target.checked)}
                    />
                    Covers all hostels and departments (only when no department or hostel is chosen)
                  </label>
                )}
              </FormField>
            )}
          </div>
        );
      }}
    </EntityFormModal>
  );
}
