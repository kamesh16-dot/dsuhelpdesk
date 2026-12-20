import { Sheet } from 'lucide-react';
import Button from '@/components/ui/Button.jsx';
import PageHeader from '@/components/ui/PageHeader.jsx';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js';
import { useToast } from '@/hooks/useToast.js';
import { downloadSectionsCsv } from '@/utils/csv.js';
import ReportFilterBar from './ReportFilterBar.jsx';
import { useReportsEmbedded } from '../reportsEmbed.js';
import { fmtPeriod } from '../reportUtils.js';
import { ExportPdfButton } from './ReportUI.jsx';

/** "Hostel Performance" + period → "hostel-performance_2026-11-01_2026-11-30.csv". */
function csvName(title, period) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const range = period?.start && period?.end ? `_${String(period.start).slice(0, 10)}_${String(period.end).slice(0, 10)}` : '';
  return `${slug}${range}.csv`;
}

/**
 * Header + filter toolbar shared by every complaint report. `csv` returns the
 * tables of the report as CSV sections (see `tableSection`); with it the page
 * gets an Export CSV button next to Export PDF.
 */
export default function ReportPage({ title, description, reportType, report, period, hide, actions, csv, children }) {
  useDocumentTitle(title);
  const embedded = useReportsEmbedded();
  const toast = useToast();
  const summary = period ? `${description ? `${description} · ` : ''}${fmtPeriod(period)}` : description;

  const exportCsv = () => {
    const sections = csv();
    if (!sections.some((section) => section.rows?.length)) {
      toast.info('Nothing to export for the selected period.');
      return;
    }
    downloadSectionsCsv(csvName(title, period), sections);
    toast.success('CSV downloaded.');
  };

  return (
    <div className="space-y-6">
      {embedded ? (
        summary && <p className="text-sm text-slate-500">{summary}</p>
      ) : (
        <PageHeader eyebrow="Reports" title={title} description={summary} />
      )}
      <ReportFilterBar
        filters={report.filters}
        onApply={report.apply}
        onClear={report.clear}
        onRefresh={report.refresh}
        refreshing={report.loading}
        hide={hide}
        actions={(
          <>
            {actions}
            {csv && <Button variant="secondary" leftIcon={Sheet} onClick={exportCsv} disabled={!report.data}>Export CSV</Button>}
            {reportType && <ExportPdfButton reportType={reportType} filters={report.filters} />}
          </>
        )}
      />
      {children}
    </div>
  );
}
