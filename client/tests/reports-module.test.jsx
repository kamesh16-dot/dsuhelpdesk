// The single Reports module: tabs and report types per role, old addresses, CSV export.
import { matchRoutes, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NAVIGATION } from '@/config/navigation.js';
import { complaintReportsFor, reportModulesFor } from '@/features/reports/reportCatalog.js';
import ReportsHubPage from '@/features/reports/pages/ReportsHubPage.jsx';
import { router } from '@/routes/router.jsx';
import { sectionsToCsv, tableSection } from '@/utils/csv.js';

const mocks = vi.hoisted(() => ({ role: 'admin' }));
vi.mock('@/hooks/useAuth.js', () => ({ useAuth: () => ({ user: { id: 1, role: mocks.role, fullName: 'Test User' } }) }));
vi.mock('@/hooks/useToast.js', () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }) }));
// Each report page is replaced by a stub naming itself; the real pages have their own tests.
vi.mock('@/features/reports/reportCatalog.js', async (importOriginal) => {
  const actual = await importOriginal();
  const stub = (key) => function Stub() {
    return <p>report:{key}</p>;
  };
  return { ...actual, COMPLAINT_REPORTS: actual.COMPLAINT_REPORTS.map((r) => ({ ...r, Page: stub(r.key) })), complaintReportsFor: (role) => actual.complaintReportsFor(role).map((r) => ({ ...r, Page: stub(r.key) })) };
});
vi.mock('@/features/outpass/pages/OutpassReportsPage.jsx', () => ({ default: () => <p>report:outpass</p> }));
vi.mock('@/features/reports/pages/ReportHistoryPage.jsx', () => ({ default: () => <p>report:history</p> }));
vi.mock('@/features/reports/pages/EmailReportSettingsPage.jsx', () => ({ default: () => <p>report:settings</p> }));

function Where() {
  const { pathname, search } = useLocation();
  return <output data-testid="where">{`${pathname}${search}`}</output>;
}
function renderHub(role, path) {
  mocks.role = role;
  const home = `/${role === 'estate_manager' ? 'estate' : role}`;
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        {['reports', 'reports/:module', 'reports/:module/:type'].map((p) => <Route key={p} path={`${home}/${p}`} element={<><ReportsHubPage /><Where /></>} />)}
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('who sees what', () => {
  it('gives each role only its own tabs', () => {
    const tabs = (role) => reportModulesFor(role).map((m) => m.value);
    expect(tabs('admin')).toEqual(['complaints', 'outpass', 'history', 'settings']);
    expect(tabs('warden')).toEqual(['complaints', 'outpass', 'history']);
    expect(tabs('estate_manager')).toEqual(['complaints', 'history']);
    expect(tabs('supervisor')).toEqual(['complaints', 'history']);
    expect(tabs('mentor')).toEqual(['outpass']);
    expect(tabs('dean')).toEqual(['outpass']);
  });

  it('lists every complaint report type in one place', () => {
    const types = (role) => complaintReportsFor(role).map((r) => r.key);
    expect(types('admin')).toEqual(['dashboard', 'register', 'summary', 'hostels', 'maintenance', 'staff', 'feedback', 'students', 'monthly']);
    expect(types('warden')).toEqual(['dashboard', 'register', 'hostels', 'maintenance', 'staff', 'feedback', 'students']);
    expect(types('supervisor')).toEqual(['dashboard', 'register', 'hostels', 'maintenance', 'staff', 'feedback']);
    for (const report of complaintReportsFor('admin')) expect(report.exports, report.key).toMatch(/CSV|PDF/);
  });

  it('has one Reports item in each sidebar, and it opens a page', () => {
    for (const role of ['admin', 'warden', 'estate_manager', 'supervisor', 'mentor', 'hod', 'ad', 'dean']) {
      const items = NAVIGATION[role].flatMap((section) => section.items);
      const reports = items.filter((item) => /report/i.test(item.label));
      expect(reports.map((item) => item.label), role).toEqual(['Reports']);
      expect(matchRoutes(router.routes, reports[0].to)?.at(-1).route.path, role).toBe('reports');
    }
  });

  it('sends old report addresses to the module', () => {
    for (const path of ['/admin/analytics', '/admin/analytics/hostels', '/admin/monthly-reports', '/admin/outpass-reports', '/warden/analytics/students', '/mentor/outpass-reports']) {
      const match = matchRoutes(router.routes, path);
      expect(match?.at(-1).route.path, path).not.toBe('*');
    }
  });
});

describe('the Reports page', () => {
  it('opens the first tab and the first complaint report', async () => {
    renderHub('admin', '/admin/reports');
    expect(await screen.findByText('report:dashboard')).toBeTruthy();
    expect(screen.getByTestId('where').textContent).toBe('/admin/reports/complaints/dashboard');
    for (const tab of ['Complaints', 'Outpass', 'Report history', 'Email schedules']) expect(screen.getByRole('tab', { name: tab })).toBeTruthy();
  });

  it('switches report type and keeps the shared filters', async () => {
    renderHub('warden', '/warden/reports/complaints/hostels?preset=this_month&hostelId=2');
    expect(await screen.findByText('report:hostels')).toBeTruthy();
    await userEvent.selectOptions(screen.getByLabelText('Report type'), 'maintenance');
    expect(await screen.findByText('report:maintenance')).toBeTruthy();
    expect(screen.getByTestId('where').textContent).toBe('/warden/reports/complaints/maintenance?preset=this_month&hostelId=2');
  });

  it('switches to the outpass reports', async () => {
    renderHub('warden', '/warden/reports/complaints/dashboard');
    await userEvent.click(await screen.findByRole('tab', { name: 'Outpass' }));
    expect(await screen.findByText('report:outpass')).toBeTruthy();
  });

  it('never opens a report the role may not see', async () => {
    const first = renderHub('supervisor', '/supervisor/reports/complaints/monthly');
    expect(await screen.findByText('report:dashboard')).toBeTruthy();
    first.unmount();
    renderHub('mentor', '/mentor/reports/complaints/dashboard');
    expect(await screen.findByText('report:outpass')).toBeTruthy();
    expect(screen.queryByRole('tab')).toBeNull();
  });
});

describe('CSV export of a report', () => {
  it('writes each table as a titled section and skips empty ones', () => {
    const columns = [{ key: 'name', label: 'Hostel' }, { key: 'total', label: 'Total' }, { key: 'attention', label: 'Needs attention', csv: (r) => r.attention.join('; ') }];
    const text = sectionsToCsv([
      tableSection('Hostel-wise statistics', columns, [{ name: 'North', total: 4, attention: ['3 overdue'] }, { name: '=Evil', total: 0, attention: [] }]),
      tableSection('Recurring issues', [{ key: 'location', label: 'Location' }], []),
      { title: 'Totals', columns: [{ header: 'Measure', value: (r) => r[0] }, { header: 'Value', value: (r) => r[1] }], rows: [['Total', 4]] },
    ]);
    expect(text.split('\r\n')).toEqual([
      'Hostel-wise statistics', 'Hostel,Total,Needs attention', 'North,4,3 overdue', "'=Evil,0,",
      '',
      'Totals', 'Measure,Value', 'Total,4',
    ]);
  });
});
