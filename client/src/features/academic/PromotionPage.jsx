import { useState } from 'react';
import { ArrowUpCircle, History } from 'lucide-react';
import { adminApi } from '@/api/admin.api.js';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import ConfirmDialog from '@/components/ui/ConfirmDialog.jsx';
import DataTable from '@/components/ui/DataTable.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import Select from '@/components/ui/Select.jsx';
import { useAsync } from '@/hooks/useAsync.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { useToast } from '@/hooks/useToast.js';
import { getErrorMessage } from '@/utils/errors.js';
import { formatDateTime } from '@/utils/format.js';
import AcademicCascade from './AcademicCascade.jsx';

const TONE = { promote: 'green', graduate: 'blue', skip: 'gray' };
const LABEL = { promote: 'Promote', graduate: 'Graduate', skip: 'Skip' };
const keyOf = (r) => `${r.kind}-${r.id}`;
const ids = (c) => Object.fromEntries(Object.entries(c).filter(([, v]) => v !== '').map(([k, v]) => [k, Number(v)]));

/**
 * Admin › Academic Management › Promotion. Nothing changes until the admin previews, keeps the students to move and confirms;
 * the server recomputes the plan and refuses if it no longer matches.
 */
export default function PromotionPage() {
  useDocumentTitle('Promotion');
  const toast = useToast();
  const options = useAsync((signal) => adminApi.academic.options({ signal }), []);
  const runs = useAsync((signal) => adminApi.academic.runs({ signal }), []);
  const [criteria, setCriteria] = useState({ fromYear: '', toSessionId: '', schoolId: '', programmeId: '', departmentId: '', batchId: '', classId: '' });
  const [preview, setPreview] = useState(null);
  const [selected, setSelected] = useState(() => new Set());
  const [busy, setBusy] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const o = options.data;

  const change = (changes) => { setCriteria((c) => ({ ...c, ...changes })); setPreview(null); };
  const load = async () => {
    setBusy('preview');
    try {
      const result = await adminApi.academic.previewPromotion(ids(criteria));
      setPreview(result);
      setSelected(new Set(result.rows.filter((r) => r.action !== 'skip').map(keyOf)));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };
  const apply = async () => {
    setBusy('run');
    try {
      const chosen = preview.rows.filter((r) => selected.has(keyOf(r)));
      const result = await adminApi.academic.promote({ ...ids(criteria), students: chosen.map((r) => ({ kind: r.kind, id: r.id })) });
      const s = result?.summary;
      toast.success(s ? `Promoted ${s.promote}, graduated ${s.graduate}.` : 'Promotion applied.');
      setConfirming(false);
      setPreview(null);
      runs.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setConfirming(false);
    } finally {
      setBusy(null);
    }
  };

  const rows = preview?.rows ?? [];
  const actionable = rows.filter((r) => r.action !== 'skip');
  const chosen = rows.filter((r) => selected.has(keyOf(r)));
  const toggle = (r) => setSelected((s) => { const next = new Set(s); if (next.has(keyOf(r))) next.delete(keyOf(r)); else next.add(keyOf(r)); return next; });
  const all = actionable.length > 0 && actionable.every((r) => selected.has(keyOf(r)));
  const columns = [
    { key: 'select', header: <input type="checkbox" aria-label="Select all" checked={all} onChange={() => setSelected(all ? new Set() : new Set(actionable.map(keyOf)))} />,
      render: (r) => <input type="checkbox" aria-label={`Select ${r.name}`} disabled={r.action === 'skip'} checked={selected.has(keyOf(r))} onChange={() => toggle(r)} /> },
    { key: 'name', header: 'Student', primary: true, render: (r) => <div><p className="font-semibold text-slate-900">{r.name}</p><p className="font-mono text-xs text-slate-500">{r.registerNumber ?? '—'} · {r.department ?? '—'}</p></div> },
    { key: 'from', header: 'Now', render: (r) => [`Year ${r.fromYear}`, r.fromClass].filter(Boolean).join(' · ') },
    { key: 'action', header: 'Action', render: (r) => <Badge tone={TONE[r.action]}>{LABEL[r.action]}</Badge> },
    { key: 'to', header: 'Next', render: (r) => (r.action === 'promote' ? [`Year ${r.toYear}`, r.toClass].filter(Boolean).join(' · ') : r.action === 'graduate' ? 'Graduated' : '—') },
    { key: 'note', header: 'Note', render: (r) => <span className="text-sm text-slate-600">{r.note ?? ''}</span> },
  ];
  const session = o?.academicYears.find((y) => String(y.id) === criteria.toSessionId)?.label;

  return (
    <>
      <PageHeader title="Promotion" description="Move a year of study up one year into the new session, graduate final-year students, and record every change in their academic history." />
      <Card className="mb-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {o && (
            <>
              <Select aria-label="Current year of study" value={criteria.fromYear} onChange={(e) => change({ fromYear: e.target.value, classId: '' })} placeholder="Current year"
                options={o.studentYears.map((y) => ({ value: String(y.year), label: y.label }))} />
              <Select aria-label="New academic session" value={criteria.toSessionId} onChange={(e) => change({ toSessionId: e.target.value })} placeholder="New session"
                options={o.academicYears.map((y) => ({ value: String(y.id), label: y.isCurrent ? `${y.label} (current)` : y.label }))} />
              <AcademicCascade options={o} value={criteria} yearKey="fromYear" show={['schoolId', 'programmeId', 'departmentId', 'batchId', 'classId']} onChange={change} />
            </>
          )}
          <Button leftIcon={ArrowUpCircle} disabled={!criteria.fromYear || !criteria.toSessionId} loading={busy === 'preview'} onClick={load}>Preview</Button>
        </div>
      </Card>
      {preview && (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-700">
              Into {preview.session.label}: <strong>{preview.summary.promote}</strong> to promote, <strong>{preview.summary.graduate}</strong> to graduate, <strong>{preview.summary.skip}</strong> skipped. {chosen.length} selected.
            </p>
            <Button disabled={!chosen.length} onClick={() => setConfirming(true)}>Apply to {chosen.length} student(s)</Button>
          </div>
          <Card className="mb-6 overflow-hidden">
            <DataTable columns={columns} data={rows} empty={{ icon: ArrowUpCircle, title: 'No active students match' }} />
          </Card>
        </>
      )}
      <h2 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">Recent promotions and allocations</h2>
      <Card className="overflow-hidden">
        <DataTable data={runs.data} loading={runs.loading && !runs.data} error={runs.error} onRetry={runs.reload} empty={{ icon: History, title: 'Nothing yet' }} columns={[
          { key: 'at', header: 'When', primary: true, render: (r) => formatDateTime(r.at) },
          { key: 'kind', header: 'Kind', render: (r) => <Badge tone={r.kind === 'promotion' ? 'blue' : 'gray'}>{r.kind === 'promotion' ? 'Promotion' : 'Allocation'}</Badge> },
          { key: 'session', header: 'Session', render: (r) => r.session ?? '—' },
          { key: 'result', header: 'Changed', render: (r) => `${r.changed} changed · ${r.graduated} graduated · ${r.skipped} skipped` },
          { key: 'by', header: 'By', render: (r) => r.by ?? '—' },
        ]} />
      </Card>
      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} loading={busy === 'run'} confirmLabel="Apply promotion"
        title={`Apply to ${chosen.length} student(s)?`}
        message={`${chosen.filter((r) => r.action === 'promote').length} move up a year into ${session ?? 'the new session'}; ${chosen.filter((r) => r.action === 'graduate').length} graduate (unregistered roster entries are archived). This is recorded in each student’s history and cannot be undone automatically.`}
        onConfirm={apply} />
    </>
  );
}
