import PageHeader from '@/components/ui/PageHeader.jsx';
import { useReportsEmbedded } from '../reportsEmbed.js';

/**
 * A report page's header. On its own it is the usual page header. Inside the
 * Reports module only the actions (export buttons and so on) are kept, so the
 * page doesn't repeat the module's title.
 */
export default function ReportHeader({ actions, ...props }) {
  if (!useReportsEmbedded()) return <PageHeader actions={actions} {...props} />;
  return actions ? <div className="mb-4 flex flex-wrap items-center justify-end gap-2">{actions}</div> : null;
}
