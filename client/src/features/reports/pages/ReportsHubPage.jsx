import { lazy, Suspense } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import FormField from '@/components/ui/FormField.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import PageLoader from '@/components/ui/PageLoader.jsx';
import Select from '@/components/ui/Select.jsx';
import Tabs from '@/components/ui/Tabs.jsx';
import { ROLE_META } from '@/constants/roles.js';
import { useAuth } from '@/hooks/useAuth.js';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { OUTPASS_START, complaintReportsFor, reportModulesFor } from '../reportCatalog.js';
import { ReportsEmbedContext } from '../reportsEmbed.js';

const OutpassReportsPage = lazy(() => import('@/features/outpass/pages/OutpassReportsPage.jsx'));
const ReportHistoryPage = lazy(() => import('./ReportHistoryPage.jsx'));
const EmailReportSettingsPage = lazy(() => import('./EmailReportSettingsPage.jsx'));

/**
 * The Reports module: one place for complaint and outpass reports.
 * /<portal>/reports/complaints/<type>, /reports/outpass, /reports/history, /reports/settings.
 */
export default function ReportsHubPage() {
  const { module, type } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();
  const base = `${ROLE_META[user.role].home}/reports`;
  const modules = reportModulesFor(user.role);
  const complaintReports = complaintReportsFor(user.role);
  const current = modules.find((m) => m.value === module);
  const report = module === 'complaints' ? complaintReports.find((r) => r.key === type) : null;
  useDocumentTitle(report ? `Reports · ${report.label}` : current ? `Reports · ${current.label}` : 'Reports');

  if (!current) return <Navigate to={modules.length ? `${base}/${modules[0].value}` : ROLE_META[user.role].home} replace />;
  if (module === 'complaints' && !report) return <Navigate to={`${base}/complaints/${complaintReports[0].key}${search}`} replace />;

  const openModule = (next) => navigate(`${base}/${next}`);
  const openReport = (next) => {
    const target = complaintReports.find((r) => r.key === next);
    // The complaint reports share one set of filters; a report with its own starts clean.
    const keep = !report.ownFilters && !target.ownFilters;
    navigate({ pathname: `${base}/complaints/${next}`, search: keep ? search : '' });
  };

  return (
    <>
      <PageHeader
        title="Reports"
        description="Complaint and outpass reports in one place. Pick a report, set the filters, then export what you see."
      />
      {modules.length > 1 && <Tabs className="mb-6" value={module} onChange={openModule} tabs={modules} ariaLabel="Report module" />}

      {module === 'complaints' && (
        <div className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-2">
          <FormField label="Report type" htmlFor="complaint-report-type" className="w-full max-w-sm">
            <Select
              id="complaint-report-type"
              value={report.key}
              onChange={(event) => openReport(event.target.value)}
              options={complaintReports.map((r) => ({ value: r.key, label: r.label }))}
            />
          </FormField>
          <p className="pb-2 text-sm text-slate-500">
            {report.hint} <span className="whitespace-nowrap font-medium text-slate-600">Export: {report.exports}</span>
          </p>
        </div>
      )}

      <ReportsEmbedContext.Provider value={true}>
        <Suspense fallback={<PageLoader />}>
          {module === 'complaints' && <report.Page key={report.key} />}
          {module === 'outpass' && <OutpassReportsPage initial={OUTPASS_START[user.role]} />}
          {module === 'history' && <ReportHistoryPage />}
          {module === 'settings' && <EmailReportSettingsPage />}
        </Suspense>
      </ReportsEmbedContext.Provider>
    </>
  );
}
