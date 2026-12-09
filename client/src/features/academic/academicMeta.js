/** Academic master-data lists (Academic Management), shared by the admin pages and forms. Order follows the hierarchy. */
export const ENTITY_TABS = [
  { value: 'schools', label: 'Schools', singular: 'school', help: 'Each school has its Dean and (unless a department has its own) its AD.' },
  { value: 'programmes', label: 'Degree Programmes', singular: 'degree programme', help: 'Programmes belong to a school and are offered by one or more of its departments. A student’s programme must be offered by their department.' },
  { value: 'departments', label: 'Departments', singular: 'department', help: 'Every department belongs to one school; the school decides its Dean and (unless the department has its own) its AD.' },
  { value: 'batches', label: 'Batches', singular: 'batch', help: 'Admission-to-graduation cohorts such as 2023-2027.' },
  { value: 'academic-years', label: 'Academic Sessions', singular: 'academic session', help: 'Sessions such as 2026-27. Exactly one is current. A session is not a year of study.' },
  { value: 'classes', label: 'Classes (Sections)', singular: 'class', help: 'A class is a section such as A1: one department’s students of a year of study, optionally of one programme, batch and session. A student placed in a class takes all of these.' },
];

/** Filters each list offers, besides search and status. */
export const ENTITY_FILTERS = {
  departments: ['schoolId'],
  programmes: ['schoolId', 'departmentId'],
  classes: ['schoolId', 'departmentId', 'programmeId', 'batchId', 'academicYearId', 'studentYear'],
};

export const LEVELS = ['UG', 'PG', 'DIPLOMA', 'DOCTORAL', 'OTHER'].map((value) => ({ value, label: value === 'DOCTORAL' ? 'Doctoral' : value === 'DIPLOMA' ? 'Diploma' : value === 'OTHER' ? 'Other' : value }));
export const YEAR_OPTIONS = [1, 2, 3, 4, 5, 6].map((y) => ({ value: String(y), label: `${y}` }));

const idOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

/** The request body of one master-data form. */
export function entityBody(entity, v) {
  const base = { isActive: v.isActive };
  switch (entity) {
    case 'schools':
      return { ...base, name: v.name.trim(), code: v.code.trim().toUpperCase() };
    case 'departments':
      return {
        ...base, name: v.name.trim(), code: v.code.trim().toUpperCase() || null, schoolId: idOrNull(v.schoolId),
        aliases: v.aliases.split(',').map((a) => a.trim()).filter(Boolean),
      };
    case 'programmes':
      return { ...base, schoolId: idOrNull(v.schoolId), departmentIds: v.departmentIds.map(Number), name: v.name.trim(), code: v.code.trim() || null, level: v.level, durationYears: Number(v.durationYears) };
    case 'academic-years':
      return { ...base, label: v.label.trim(), startDate: v.startDate, endDate: v.endDate, isCurrent: Boolean(v.isCurrent) };
    case 'batches':
      return { ...base, startYear: Number(v.startYear), endYear: Number(v.endYear) };
    case 'sections':
      return { ...base, code: v.code.trim().toUpperCase() };
    case 'classes':
      // A class is its section: the code (A1) is required; without a display name the class is named after it.
      return {
        ...base, ...(v.name.trim() && { name: v.name.trim() }), departmentId: idOrNull(v.departmentId), programmeId: idOrNull(v.programmeId), batchId: idOrNull(v.batchId),
        academicYearId: idOrNull(v.academicYearId), studentYear: Number(v.studentYear), section: v.section.trim().toUpperCase(),
      };
    default:
      return base;
  }
}

/**
 * The cascade School → Degree programme → Department → Batch → Year → Class over `academic.options`.
 * `v` holds string ids; each chosen level narrows the next, unset levels don't narrow.
 */
export function cascade(o, v) {
  const schoolOf = (departmentId) => o.departments.find((d) => d.id === departmentId)?.schoolId;
  const programmes = o.programmes.filter((p) => !v.schoolId || String(p.schoolId) === v.schoolId);
  const programme = o.programmes.find((p) => String(p.id) === v.programmeId);
  const departments = o.departments.filter((d) => (!v.schoolId || String(d.schoolId) === v.schoolId)
    && (!programme || programme.departmentIds.includes(d.id)));
  const years = (o.studentYears ?? []).filter((y) => !programme || y.year <= programme.durationYears);
  const classes = o.classes.filter((c) => (!v.schoolId || String(schoolOf(c.departmentId)) === v.schoolId)
    && (!v.departmentId || String(c.departmentId) === v.departmentId)
    && (!v.programmeId || !c.programmeId || String(c.programmeId) === v.programmeId)
    && (!v.batchId || !c.batchId || String(c.batchId) === v.batchId)
    && (!v.studentYear || String(c.studentYear) === v.studentYear));
  return { programmes, departments, years, classes };
}

/** Where a department's or mentor's students are listed: the admin directory, or the portal's own student list. */
export function studentsLink(role, base, params) {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== '' && value != null));
  const path = role === 'admin' ? '/admin/students' : `${base}/students`;
  return query.size ? `${path}?${query}` : path;
}
