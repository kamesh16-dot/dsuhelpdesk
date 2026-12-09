// Academic master data forms and the role-scoped hierarchy page.
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AcademicHierarchyPage from '@/features/academic/AcademicHierarchyPage.jsx';
import AcademicListPage from '@/features/academic/AcademicListPage.jsx';
import AcademicStructurePage from '@/features/academic/AcademicStructurePage.jsx';
import ClassDetailPage from '@/features/academic/ClassDetailPage.jsx';
import PromotionPage from '@/features/academic/PromotionPage.jsx';
import StudentAllocationPage from '@/features/academic/StudentAllocationPage.jsx';
import ManagementUserFormModal from '@/features/admin/components/ManagementUserFormModal.jsx';
import StudentFormModal from '@/features/admin/components/StudentFormModal.jsx';
import { cascade, entityBody, studentsLink } from '@/features/academic/academicMeta.js';
import { hostelRoomText, roomLabel } from '@/features/admin/students/studentMeta.js';

const mocks = vi.hoisted(() => {
  const hierarchy = vi.fn();
  const options = {
    schools: [{ id: 1, name: 'School of Engineering' }, { id: 2, name: 'School of Law' }],
    departments: [{ id: 3, name: 'Computer Science', schoolId: 1 }, { id: 5, name: 'Information Technology', schoolId: 1 }],
    programmes: [{ id: 7, name: 'B.Tech', schoolId: 1, level: 'UG', durationYears: 4, departmentIds: [3, 5] }, { id: 8, name: 'M.Tech', schoolId: 1, level: 'PG', durationYears: 2, departmentIds: [5] }],
    academicYears: [{ id: 11, label: '2027-28', isCurrent: false }, { id: 10, label: '2026-27', isCurrent: true }], batches: [{ id: 2, label: '2025-2029' }], sections: ['A'],
    classes: [{ id: 20, name: 'CSE 2A', departmentId: 3, programmeId: 7, batchId: 2, academicYearId: 10, studentYear: 2, section: 'A', mentor: { id: 9, name: 'Mentor A' } }, { id: 21, name: 'IT 1A', departmentId: 5, programmeId: 8, batchId: null, academicYearId: null, studentYear: 1, section: null, mentor: null }],
    studentYears: [1, 2, 3, 4, 5, 6].map((year) => ({ year, label: `Year ${year}` })),
  };
  return {
    hierarchy, portal: { hierarchy },
    adminApi: {
      academic: {
        options: vi.fn(async () => options), list: vi.fn(async () => ({ items: [], meta: { total: 0 } })), create: vi.fn(async () => ({})),
        allocate: vi.fn(async () => ({ changed: 1 })), runs: vi.fn(async () => []),
        previewPromotion: vi.fn(async () => ({ session: { id: 11, label: '2027-28' }, summary: { promote: 1, graduate: 1, skip: 1 }, rows: [
          { kind: 'account', id: 1, name: 'Asha', registerNumber: 'R1', department: 'Computer Science', fromYear: 2, fromClass: 'CSE 2A', action: 'promote', toYear: 3, toClass: null, note: null },
          { kind: 'roster', id: 2, name: 'Bala', registerNumber: 'R2', department: 'Computer Science', fromYear: 2, action: 'graduate', note: 'Final year' },
          { kind: 'account', id: 3, name: 'Chitra', registerNumber: 'R3', department: 'Computer Science', fromYear: 6, action: 'skip', note: 'Already in year 6' },
        ] })),
        promote: vi.fn(async () => ({ summary: { promote: 1, graduate: 0 } })),
        createClassRange: vi.fn(async () => ({ created: [{ id: 30, name: 'AIDS A1' }], skipped: [], sectionsCreated: [] })),
        classDetail: vi.fn(async () => ({
          id: 20, name: 'CSE 2A', isActive: true, studentYear: 2, section: 'A', school: { id: 1, name: 'School of Engineering' }, department: { id: 3, name: 'Computer Science' },
          programme: { id: 7, name: 'B.Tech' }, batch: { id: 2, label: '2025-2029' }, session: { id: 10, label: '2026-27' }, mentor: { assignmentId: 5, id: 9, name: 'Mentor A', employeeCode: 'MEN-001', inherited: false }, counts: { students: 2 },
        })),
        setClassMentor: vi.fn(async () => ({})), removeClassMentor: vi.fn(async () => ({})),
      },
      academicDepartments: { list: vi.fn(async () => []) },
      students: {
        list: vi.fn(async () => ({ items: [
          { key: 'account-1', kind: 'account', id: 1, fullName: 'Asha', registerNumber: 'R1', department: 'Computer Science', academicYear: 2, class: null, mentor: null,
            room: { id: 5, roomNumber: '204', floor: { id: 2, number: 2 }, block: { id: 1, name: 'A' }, hostel: { id: 1, name: 'Nethravathi Girls Hostel', code: 'NGH' } } },
          { key: 'roster-4', kind: 'roster', id: 4, fullName: 'Devi', registerNumber: 'R4', department: 'Computer Science', academicYear: 2, class: null, mentor: null },
        ], meta: { total: 2 } })),
        formOptions: vi.fn(async () => ({ ...options, hostels: [], departments: [{ id: 3, name: 'Computer Science', schoolId: 1, isActive: true }, { id: 4, name: 'Corporate Law', schoolId: 2, isActive: true }] })), roomOptions: vi.fn(async () => []) },
      users: { list: vi.fn(async () => ({ items: [{ id: 9, fullName: 'Mentor A', employeeCode: 'MEN-001', academicDepartment: { id: 3 } }, { id: 12, fullName: 'Mentor B', employeeCode: 'MEN-002', academicDepartment: { id: 3 } }, { id: 13, fullName: 'IT Mentor', academicDepartment: { id: 5 } }], meta: { total: 3 } })), nextEmployeeCode: vi.fn(async (role) => ({ employeeCode: role === 'mentor' ? 'MEN-004' : 'WRD-002' })) },
    },
    schools: { list: vi.fn(async () => ({ schools: [] })) },
  };
});
vi.mock('@/api/admin.api.js', () => ({ adminApi: mocks.adminApi }));
vi.mock('@/hooks/useToast.js', () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn() }) }));
vi.mock('@/hooks/useAuth.js', () => ({ useAuth: () => ({ user: { id: 1, role: 'hod', fullName: 'Test User' } }) }));
vi.mock('@/api/outpass.api.js', async (original) => {
  const actual = await original();
  return { ...actual, outpassApiFor: () => mocks.portal, outpassAdminApi: { ...actual.outpassAdminApi, schools: { ...actual.outpassAdminApi.schools, list: mocks.schools.list } } };
});

describe('entityBody', () => {
  it('sends ids as numbers and trims text', () => {
    expect(entityBody('programmes', { isActive: true, schoolId: '1', departmentIds: ['3', '5'], name: ' B.Tech ', code: ' ', level: 'UG', durationYears: '4' }))
      .toEqual({ isActive: true, schoolId: 1, departmentIds: [3, 5], name: 'B.Tech', code: null, level: 'UG', durationYears: 4 });
    expect(entityBody('sections', { isActive: true, code: ' g ' })).toEqual({ isActive: true, code: 'G' });
    expect(entityBody('classes', { isActive: false, name: 'CSE 2A', departmentId: '4', programmeId: '', batchId: '2', academicYearId: '10', studentYear: '2', section: 'a1 ' }))
      .toEqual({ isActive: false, name: 'CSE 2A', departmentId: 4, programmeId: null, batchId: 2, academicYearId: 10, studentYear: 2, section: 'A1' });
    expect(entityBody('classes', { isActive: true, name: ' ', departmentId: '4', programmeId: '', batchId: '', academicYearId: '', studentYear: '1', section: 'B2' }))
      .not.toHaveProperty('name');
    expect(entityBody('departments', { isActive: true, name: ' Law ', code: 'law', schoolId: '2', aliases: 'LLB, , Legal ' }))
      .toEqual({ isActive: true, name: 'Law', code: 'LAW', schoolId: 2, aliases: ['LLB', 'Legal'] });
  });
});

describe('academic cascade', () => {
  it('narrows programmes by school, departments by programme, years by duration and classes by the chosen levels', async () => {
    const o = await mocks.adminApi.academic.options();
    const c = cascade(o, { schoolId: '1', programmeId: '8', departmentId: '', batchId: '', studentYear: '' });
    expect(c.programmes.map((p) => p.name)).toEqual(['B.Tech', 'M.Tech']);
    expect(c.departments.map((d) => d.name)).toEqual(['Information Technology']);
    expect(c.years.map((y) => y.year)).toEqual([1, 2]);
    expect(c.classes.map((x) => x.name)).toEqual(['IT 1A']);
    expect(cascade(o, { schoolId: '2' }).programmes).toEqual([]);
  });
});

describe('academic hierarchy', () => {
  it('links the admin to the directory and other roles to their own student list', () => {
    expect(studentsLink('admin', '/admin', { departmentId: 3 })).toBe('/admin/students?departmentId=3');
    expect(studentsLink('hod', '/hod', { departmentId: 3, mentorId: 9 })).toBe('/hod/students?departmentId=3&mentorId=9');
  });

  it('shows what the server returned, with missing approvers flagged', async () => {
    mocks.hierarchy.mockResolvedValue({
      role: 'hod',
      schools: [{
        id: 1, name: 'School of Engineering', dean: { id: 5, name: 'Dean One' },
        departments: [{ id: 3, name: 'Computer Science', code: 'CSE', isActive: true, hod: { id: 6, name: 'HOD CSE' }, ad: null, students: 12, withoutMentor: 2, mentors: [{ id: 9, name: 'Mentor A', students: 10 }] }],
      }],
    });
    render(<MemoryRouter><AcademicHierarchyPage /></MemoryRouter>);
    expect(await screen.findByText('School of Engineering')).toBeTruthy();
    expect(screen.getByText('Computer Science').closest('a').getAttribute('href')).toBe('/hod/students?departmentId=3');
    expect(screen.getByText('Mentor A · 10').closest('a').getAttribute('href')).toBe('/hod/students?departmentId=3&mentorId=9');
    expect(screen.getByText('2 without mentor')).toBeTruthy();
    expect(screen.getByText('Not assigned')).toBeTruthy();
  });
});

const at = (path, pattern, element) => render(<MemoryRouter initialEntries={[path]}><Routes><Route path={pattern} element={element} /><Route path="*" element={<p>redirected</p>} /></Routes></MemoryRouter>);

describe('academic management lists', () => {
  it('lists a page with its filters and adds a programme offered by the departments ticked', async () => {
    const user = userEvent.setup();
    at('/admin/academic/programmes?schoolId=1', '/admin/academic/:entity', <AcademicListPage />);
    await waitFor(() => expect(mocks.adminApi.academic.list).toHaveBeenCalledWith('programmes', expect.objectContaining({ schoolId: '1', page: 1, pageSize: 25 }), expect.anything()));
    await user.click(await screen.findByRole('button', { name: 'Add degree programme' }));
    const dialog = await screen.findByRole('dialog', { name: /add degree programme/i });
    expect(dialog.textContent).toContain('Choose a school first.');
    await user.selectOptions(within(dialog).getByLabelText(/^School/), '1');
    await user.type(within(dialog).getByLabelText(/^Name/), 'B.Sc');
    await user.click(within(dialog).getByRole('checkbox', { name: 'Information Technology' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.adminApi.academic.create).toHaveBeenCalledWith('programmes', expect.objectContaining({ schoolId: 1, departmentIds: [5], name: 'B.Sc' })));
  });

  it('adds a class by its section code alone', async () => {
    const user = userEvent.setup();
    at('/admin/academic/classes', '/admin/academic/:entity', <AcademicListPage />);
    expect(screen.queryByRole('tab', { name: 'Sections' })).toBeNull();
    await user.click(await screen.findByRole('button', { name: 'Add class' }));
    const dialog = await screen.findByRole('dialog', { name: /add class/i });
    await user.type(within(dialog).getByLabelText(/^Class \(section\)/), 'a1');
    await user.selectOptions(within(dialog).getByLabelText(/^Department/), '3');
    await user.selectOptions(within(dialog).getByLabelText(/^Year of study/), '1');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(mocks.adminApi.academic.create).toHaveBeenCalledWith('classes', expect.objectContaining({ section: 'A1', departmentId: 3, studentYear: 1 })));
    expect(mocks.adminApi.academic.create.mock.calls.at(-1)[1]).not.toHaveProperty('name');
  });

  it('redirects the old academic-structure address', () => {
    render(<MemoryRouter initialEntries={['/admin/academic-structure?tab=classes']}><Routes>
      <Route path="/admin/academic-structure" element={<AcademicStructurePage />} /><Route path="/admin/academic/:entity" element={<p>classes list</p>} />
    </Routes></MemoryRouter>);
    expect(screen.getByText('classes list')).toBeTruthy();
  });
});

describe('student allocation', () => {
  it('moves the selected students into a class after confirmation', async () => {
    const user = userEvent.setup();
    at('/admin/academic/students', '/admin/academic/students', <StudentAllocationPage />);
    await user.click((await screen.findAllByRole('checkbox', { name: 'Select Asha' }))[0]);
    await user.click(screen.getAllByRole('checkbox', { name: 'Select Devi' })[0]);
    await user.selectOptions(await screen.findByLabelText('New class'), '20');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(mocks.adminApi.academic.allocate).not.toHaveBeenCalled();
    await user.click(await screen.findByRole('button', { name: 'Move' }));
    await waitFor(() => expect(mocks.adminApi.academic.allocate).toHaveBeenCalledWith({ students: [{ kind: 'account', id: 1 }, { kind: 'roster', id: 4 }], classId: 20 }));
  });
});

describe('promotion', () => {
  it('previews, leaves skipped students out, and applies only after confirmation', async () => {
    const user = userEvent.setup();
    at('/admin/academic/promotion', '/admin/academic/promotion', <PromotionPage />);
    await user.selectOptions(await screen.findByLabelText('Current year of study'), '2');
    await user.selectOptions(screen.getByLabelText('New academic session'), '11');
    await user.click(screen.getByRole('button', { name: 'Preview' }));
    expect(mocks.adminApi.academic.previewPromotion).toHaveBeenCalledWith({ fromYear: 2, toSessionId: 11 });
    expect((await screen.findAllByRole('checkbox', { name: 'Select Chitra' }))[0].disabled).toBe(true);
    await user.click(screen.getAllByRole('checkbox', { name: 'Select Bala' })[0]);
    await user.click(screen.getByRole('button', { name: 'Apply to 1 student(s)' }));
    expect(mocks.adminApi.academic.promote).not.toHaveBeenCalled();
    await user.click(await screen.findByRole('button', { name: 'Apply promotion' }));
    await waitFor(() => expect(mocks.adminApi.academic.promote).toHaveBeenCalledWith({ fromYear: 2, toSessionId: 11, students: [{ kind: 'account', id: 1 }] }));
  });
});

describe('faculty account form', () => {
  it('has no role field on a role page, and sends that role', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});
    render(<ManagementUserFormModal open defaultRole="mentor" fixedRole onClose={() => {}} onSubmit={onSubmit} />);
    expect(screen.getByRole('dialog', { name: 'Add Mentor' })).toBeTruthy();
    expect(screen.queryByLabelText(/^Role/)).toBeNull();
    const code = screen.getByLabelText(/^Employee ID/);
    await waitFor(() => expect(code.value).toBe('MEN-004'));
    await user.clear(code);
    await user.type(code, 'MEN-NEW');
    await user.type(screen.getByLabelText(/^Full name/), 'New Mentor');
    await user.type(screen.getByLabelText(/^Email/), 'new.mentor@example.com');
    await screen.findByRole('option', { name: 'School of Law' });
    await user.selectOptions(screen.getByLabelText(/^School/), '2');
    expect(screen.queryByRole('option', { name: 'Computer Science' }), 'Law has no departments').toBeNull();
    await user.selectOptions(screen.getByLabelText(/^School/), '1');
    await user.selectOptions(screen.getByLabelText(/^Home department/), '3');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ role: 'mentor', employeeCode: 'MEN-NEW', schoolId: 1, academicDepartmentId: 3 });
  });

  it('still lets the general Management Users page choose a role, and regenerates the ID for it', async () => {
    const user = userEvent.setup();
    render(<ManagementUserFormModal open defaultRole="warden" onClose={() => {}} onSubmit={vi.fn()} />);
    const code = screen.getByLabelText(/^Employee ID/);
    await waitFor(() => expect(code.value).toBe('WRD-002'));
    await user.selectOptions(screen.getByLabelText(/^Role/), 'mentor');
    await waitFor(() => expect(code.value).toBe('MEN-004'));
  });
});

describe('student form', () => {
  it('picks the school from the department, and a school narrows the departments', async () => {
    const user = userEvent.setup();
    render(<StudentFormModal open mode="create" onClose={() => {}} />);
    await screen.findByRole('option', { name: 'Corporate Law' });
    await user.selectOptions(screen.getByLabelText(/^Department/), 'Computer Science');
    expect(screen.getByLabelText(/^School/).value).toBe('1');
    await user.selectOptions(screen.getByLabelText(/^School/), '2');
    expect(screen.getByLabelText(/^Department/).value).toBe('', 'a department of another school is cleared');
    expect(screen.queryByRole('option', { name: 'Computer Science' })).toBeNull();
    expect(screen.getByRole('option', { name: 'Corporate Law' })).toBeTruthy();
  });
});

describe('class page', () => {
  it('changes and removes the class mentor, offering only mentors of the department', async () => {
    const user = userEvent.setup();
    at('/admin/academic/classes/20', '/admin/academic/classes/:id', <ClassDetailPage />);
    expect(await screen.findByText('Class details')).toBeTruthy();
    const picker = await screen.findByLabelText('Mentor');
    await screen.findByRole('option', { name: 'Mentor B (MEN-002)' });
    expect(screen.queryByRole('option', { name: 'IT Mentor' })).toBeNull();
    await user.selectOptions(picker, '12');
    await user.click(screen.getByRole('button', { name: 'Change mentor' }));
    await waitFor(() => expect(mocks.adminApi.academic.setClassMentor).toHaveBeenCalledWith(20, 12));
    await user.click(screen.getByRole('button', { name: 'Remove mentor' }));
    expect(mocks.adminApi.academic.removeClassMentor).not.toHaveBeenCalled();
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Remove mentor' }));
    await waitFor(() => expect(mocks.adminApi.academic.removeClassMentor).toHaveBeenCalledWith(20));
  });

  it('lists the class students and takes one out of the class after confirmation', async () => {
    const user = userEvent.setup();
    at('/admin/academic/classes/20', '/admin/academic/classes/:id', <ClassDetailPage />);
    await waitFor(() => expect(mocks.adminApi.students.list).toHaveBeenCalledWith(expect.objectContaining({ classId: '20', registration: 'all' }), expect.anything()));
    await user.click((await screen.findAllByRole('button', { name: 'Remove Devi from the class' }))[0]);
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Remove from class' }));
    await waitFor(() => expect(mocks.adminApi.academic.allocate).toHaveBeenCalledWith({ students: [{ kind: 'roster', id: 4 }], removeFromClass: true }));
  });
});

describe('class range', () => {
  it('previews classes A1–A3 and sends the range', async () => {
    const user = userEvent.setup();
    at('/admin/academic/classes', '/admin/academic/:entity', <AcademicListPage />);
    await user.click(await screen.findByRole('button', { name: 'Add classes A1–A7…' }));
    const dialog = await screen.findByRole('dialog', { name: /add classes in a range/i });
    await user.selectOptions(within(dialog).getByLabelText(/^Department/), '3');
    await user.selectOptions(within(dialog).getByLabelText(/^Year of study/), '1');
    await user.clear(within(dialog).getByLabelText(/^To/));
    await user.type(within(dialog).getByLabelText(/^To/), '3');
    await user.type(within(dialog).getByLabelText(/^Name prefix/), 'AIDS');
    expect(dialog.textContent).toContain('AIDS A1, AIDS A2, AIDS A3');
    await user.click(within(dialog).getByRole('button', { name: 'Create classes' }));
    await waitFor(() => expect(mocks.adminApi.academic.createClassRange).toHaveBeenCalledWith(expect.objectContaining({
      departmentId: 3, studentYear: 1, prefix: 'A', from: 1, to: 3, namePrefix: 'AIDS',
    })));
  });
});

describe('hostel room on student data', () => {
  it('shows hostel, floor and room, and flags students without a room on the class page', async () => {
    const room = { roomNumber: 'G04', floor: { number: 0 }, block: { name: 'B' }, hostel: { name: 'Kaveri Boys Hostel', code: 'KBH' } };
    expect(hostelRoomText(room)).toBe('Kaveri Boys Hostel · Ground floor · Room G04');
    expect(roomLabel(room)).toBe('KBH · B · Ground floor · G04');
    expect(hostelRoomText(null)).toBeNull();
    at('/admin/academic/classes/20', '/admin/academic/classes/:id', <ClassDetailPage />);
    expect((await screen.findAllByText('Nethravathi Girls Hostel · Floor 2 · Room 204')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('No room — can’t apply for outpass').length).toBeGreaterThan(0);
  });
});

describe('Academic Hierarchy removed from every portal', () => {
  it('sends old hierarchy addresses to the portal dashboard', async () => {
    const routes = await import('@/routes/outpassRoutes.jsx');
    for (const [role, list] of [['mentor', routes.mentorRoutes], ['hod', routes.hodRoutes], ['ad', routes.adRoutes], ['dean', routes.deanRoutes]]) {
      const route = list.find((r) => r.path === 'hierarchy');
      const { unmount } = render(<MemoryRouter initialEntries={[`/${role}/hierarchy`]}><Routes>
        <Route path={`/${role}`} element={<p>{role} dashboard</p>} /><Route path={`/${role}/hierarchy`} element={route.element} />
      </Routes></MemoryRouter>);
      expect(await screen.findByText(`${role} dashboard`)).toBeTruthy();
      unmount();
    }
    const admin = routes.adminOutpassRoutes.filter((r) => ['academic/hierarchy', 'academic-hierarchy'].includes(r.path));
    expect(admin.map((r) => r.element.props.to)).toEqual(['/admin/academic', '/admin/academic']);
  });
});
