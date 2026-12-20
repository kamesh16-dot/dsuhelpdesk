-- The "Student Summary Report" type (students) exists in the application (analytics.pdf.js TYPE_TITLES,
-- the Reports module and the scheduler) but 005 only allowed the original seven types, so generating
-- or scheduling it failed with generated_reports_report_type_check.
ALTER TABLE generated_reports DROP CONSTRAINT IF EXISTS generated_reports_report_type_check;
ALTER TABLE generated_reports ADD CONSTRAINT generated_reports_report_type_check
  CHECK (report_type IN ('dashboard', 'complaints', 'hostels', 'maintenance', 'staff', 'feedback', 'students', 'management'));
ALTER TABLE report_schedules DROP CONSTRAINT IF EXISTS report_schedules_report_type_check;
ALTER TABLE report_schedules ADD CONSTRAINT report_schedules_report_type_check
  CHECK (report_type IN ('dashboard', 'complaints', 'hostels', 'maintenance', 'staff', 'feedback', 'students', 'management'));
