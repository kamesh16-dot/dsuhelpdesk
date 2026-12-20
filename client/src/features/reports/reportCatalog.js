import { lazy } from 'react';
import { ROLES } from '@/constants/roles.js';

const COMPLAINT_ROLES = [ROLES.ADMIN, ROLES.WARDEN, ROLES.ESTATE_MANAGER, ROLES.SUPERVISOR];
const OUTPASS_ROLES = [ROLES.ADMIN, ROLES.WARDEN, ROLES.MENTOR, ROLES.HOD, ROLES.AD, ROLES.DEAN];

/**
 * Every complaint report, in the order shown in the "Report type" list.
 * `ownFilters`: the report keeps its own filters in the address bar, so they
 * aren't carried over when switching to or from it.
 */
export const COMPLAINT_REPORTS = [
  { key: 'dashboard', label: 'Analytics dashboard', hint: 'Key figures, trends, status and priority, hostels, categories, staff and satisfaction.', exports: 'PDF · CSV',
    Page: lazy(() => import('./pages/AnalyticsDashboardPage.jsx')) },
  { key: 'register', label: 'Complaint register', hint: 'Every complaint raised in the period, one row each, with search and sorting.', exports: 'PDF · CSV',
    Page: lazy(() => import('./pages/ComplaintReportsPage.jsx')) },
  { key: 'summary', label: 'Summary by location and category', hint: 'Totals by hostel, block, room and category, monthly trend, overdue list.', exports: 'CSV per table', roles: [ROLES.ADMIN], ownFilters: true,
    Page: lazy(() => import('@/features/admin/pages/ReportsPage.jsx')) },
  { key: 'hostels', label: 'Hostel performance', hint: 'Hostel, block, floor and room comparison, with attention flags.', exports: 'PDF · CSV',
    Page: lazy(() => import('./pages/HostelPerformancePage.jsx')) },
  { key: 'maintenance', label: 'Maintenance (category-wise)', hint: 'Requests by category, recurring issues, busiest rooms, open high-priority work.', exports: 'PDF · CSV',
    Page: lazy(() => import('./pages/MaintenanceReportsPage.jsx')) },
  { key: 'staff', label: 'Staff performance', hint: 'Assignments, completion, SLA, ratings and workload per staff member.', exports: 'PDF · CSV',
    Page: lazy(() => import('./pages/StaffPerformancePage.jsx')) },
  { key: 'feedback', label: 'Student feedback', hint: 'Ratings and comments by hostel, staff and category (anonymous).', exports: 'PDF · CSV',
    Page: lazy(() => import('./pages/FeedbackReportsPage.jsx')) },
  { key: 'students', label: 'Student analytics', hint: 'Students, registrations, departments, occupancy and imports.', exports: 'PDF · CSV', roles: [ROLES.ADMIN, ROLES.WARDEN],
    Page: lazy(() => import('./pages/StudentAnalyticsPage.jsx')) },
  { key: 'monthly', label: 'Monthly reports', hint: 'The stored monthly report: generate any range, download, email the recipients.', exports: 'PDF · CSV', roles: [ROLES.ADMIN], ownFilters: true,
    Page: lazy(() => import('@/features/admin/pages/MonthlyReportsPage.jsx')) },
];


/** The outpass report a role opens first. */
export const OUTPASS_START = { [ROLES.ADMIN]: 'monthly', [ROLES.WARDEN]: 'hostel' };

/** The tabs of the Reports module a role can open. */
export function reportModulesFor(role) {
  return [
    COMPLAINT_ROLES.includes(role) && { value: 'complaints', label: 'Complaints' },
    OUTPASS_ROLES.includes(role) && { value: 'outpass', label: 'Outpass' },
    COMPLAINT_ROLES.includes(role) && { value: 'history', label: 'Report history' },
    role === ROLES.ADMIN && { value: 'settings', label: 'Email schedules' },
  ].filter(Boolean);
}

export const complaintReportsFor = (role) => COMPLAINT_REPORTS.filter((report) => !report.roles || report.roles.includes(role));
