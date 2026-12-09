import Select from '@/components/ui/Select.jsx';
import { cascade } from './academicMeta.js';

const opt = (items) => items.map((x) => ({ value: String(x.id), label: x.code ? `${x.name} (${x.code})` : x.name }));
// Choosing a level clears the levels below it that it narrows.
const CLEARS = { schoolId: ['programmeId', 'departmentId', 'classId'], programmeId: ['departmentId', 'classId'], departmentId: ['classId'], batchId: ['classId'], studentYear: ['classId'] };

/**
 * Cascading School → Degree programme → Department → Batch → Year of study → Class selects over `academic.options`.
 * `value` holds string ids; `onChange(changes)` receives the changed and cleared keys. `yearKey` names the year field.
 */
export default function AcademicCascade({ options: o, value, onChange, yearKey = 'studentYear', yearPlaceholder = 'All years', show = ['schoolId', 'programmeId', 'departmentId', 'batchId', 'studentYear', 'classId'] }) {
  const v = { ...value, studentYear: value[yearKey] ?? '' };
  const c = cascade(o, v);
  const fields = {
    schoolId: ['School', opt(o.schools), 'All schools'],
    programmeId: ['Degree programme', opt(c.programmes), 'All programmes'],
    departmentId: ['Department', opt(c.departments), 'All departments'],
    batchId: ['Batch', o.batches.map((b) => ({ value: String(b.id), label: b.label })), 'All batches'],
    studentYear: ['Year of study', c.years.map((y) => ({ value: String(y.year), label: y.label })), yearPlaceholder],
    classId: ['Class', c.classes.map((x) => ({ value: String(x.id), label: x.mentor ? `${x.name} · ${x.mentor.name}` : x.name })), 'All classes'],
  };
  return show.map((key) => {
    const [label, items, placeholder] = fields[key];
    const name = key === 'studentYear' ? yearKey : key;
    return (
      <Select key={key} aria-label={label} value={v[key] ?? ''} placeholder={placeholder} options={items}
        onChange={(e) => onChange({ [name]: e.target.value, ...Object.fromEntries((CLEARS[key] ?? []).map((k) => [k, ''])) })} />
    );
  });
}
