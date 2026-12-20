// Sidebar modules: help desk first, then outpass, each a dropdown.
import { MemoryRouter } from 'react-router-dom';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import SidebarContent from '@/layouts/components/SidebarContent.jsx';

const user = { fullName: 'Chief Warden', email: 'admin@example.com' };
const sidebar = (role, path, props = {}) => render(<MemoryRouter initialEntries={[path]}><SidebarContent role={role} user={user} onNavigate={() => {}} onLogout={() => {}} {...props} /></MemoryRouter>);
const toggle = (name) => screen.getByRole('button', { name });

describe('sidebar modules', () => {
  beforeEach(() => localStorage.clear());

  it('shows Help Desk before Outpass, and opens the module of the current page', async () => {
    sidebar('admin', '/admin/outpasses/approved');
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    const buttons = within(nav).getAllByRole('button').map((b) => b.getAttribute('aria-label'));
    expect(buttons).toEqual(['Help Desk', 'Outpass', 'Academic Management']);
    expect(toggle('Outpass').getAttribute('aria-expanded')).toBe('true');
    expect(toggle('Help Desk').getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('link', { name: 'Complaints' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Approved Outpasses' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Students' }), 'shared sections stay outside the modules').toBeTruthy();

    await userEvent.click(toggle('Help Desk'));
    expect(screen.getByRole('link', { name: 'Complaints' })).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('sidebar-open-groups'))).toMatchObject({ helpdesk: true });
  });

  it('shows the Super Admin section and label to the super admin only', () => {
    const { unmount } = sidebar('admin', '/admin', { user: { ...user, isSuperAdmin: true } });
    expect(screen.getByRole('link', { name: 'Super Admin Overview' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'All Users' })).toBeTruthy();
    expect(screen.getAllByText(/Super Admin/).length).toBeGreaterThan(0);
    unmount();
    sidebar('admin', '/admin');
    expect(screen.queryByRole('link', { name: 'Super Admin Overview' })).toBeNull();
  });

  it('opens Help Desk on a first visit to the dashboard', () => {
    sidebar('student', '/student');
    expect(toggle('Help Desk').getAttribute('aria-expanded')).toBe('true');
    expect(toggle('Outpass').getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps a plain list for portals with one module', () => {
    sidebar('supervisor', '/supervisor');
    expect(screen.queryByRole('button', { name: 'Help Desk' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Complaints' })).toBeTruthy();
    sidebar('mentor', '/mentor');
    expect(screen.queryByRole('button', { name: 'Outpass' })).toBeNull();
  });

  it('searches every page of the portal, including folded modules', async () => {
    sidebar('admin', '/admin');
    const search = screen.getByRole('searchbox', { name: 'Search menu' });
    await userEvent.type(search, 'pending hod');
    const results = screen.getByRole('list', { name: 'Search results' });
    expect(within(results).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/admin/outpasses/pending-hod']);
    expect(within(results).getByText('Outpass · Outpass Management')).toBeTruthy();
    await userEvent.clear(search);
    await userEvent.type(search, 'zzz');
    expect(screen.getByText(/No pages match/)).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Help Desk' })).toBeTruthy();
  });

  it('shrinks to icons with every page still reachable', async () => {
    let collapsed = false;
    const { rerender } = sidebar('admin', '/admin/complaints', { onToggleCollapsed: () => { collapsed = true; } });
    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(collapsed).toBe(true);
    rerender(<MemoryRouter initialEntries={['/admin/complaints']}><SidebarContent role="admin" user={user} onLogout={() => {}} collapsed onToggleCollapsed={() => {}} /></MemoryRouter>);
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.getByRole('link', { name: 'Approved Outpasses' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Complaints' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeTruthy();
  });
});
